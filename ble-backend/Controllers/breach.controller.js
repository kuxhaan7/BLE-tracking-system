const DB = require("../Helpers/crud.helper");
const Attendance = require("../Database/Models/attendance.model");
const Userlog = require("../Database/Models/userlog.model");
const Breach = require("../Database/Models/breach.model");
const Blereader = require("../Database/Models/blereader.model");
const Alertcategory = require("../Database/Models/alertcategory.model");
const Alertrecepient = require("../Database/Models/alertrecepient.model");
const User = require("../Database/Models/user.model");
const Role = require("../Database/Models/role.model");
const XLSX = require("xlsx");
const Response = require("../Helpers/response.helper");
const { IST } = require("../Helpers/dateTime.helper");
const { generateCustomError } = require("../Helpers/error.helper");

const csv = require("csvtojson");
const { DataSync } = require("aws-sdk");
const { data } = require("../Helpers/logger");
const e = require("express");
const admin = require("firebase-admin");
const serviceAccount = require("../holisolble-firebase.json");
const { type } = require("../Validators/login.validator");
const { sendBreachMail } = require("../Helpers/transport.helper");
const { ObjectId } = require("mongodb");

const { APP_NAME } = process.env;
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});
/**
 *
 * @param {express request instance} req
 * @param {express response instance} res
 * @param {to access next middleware} next
 * @returns { Response instance with lane data / error }
 */
async function createExcel(req, res, next) {
  try {
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    let from_loc;
    let to_loc;
    let datalane;
    for (let i = 1; i < data.length; i++) {
      from_loc = JSON.parse(data[i][2]);
      to_loc = JSON.parse(data[i][3]);
      //create lane
      datalane = DB.create(Lane, {
        from: data[i][0],
        to: data[i][1],
        from_location: {
          type: "Point",
          coordinates: [from_loc[0], from_loc[1]],
        },
        to_location: {
          type: "Point",
          coordinates: [to_loc[0], to_loc[1]],
        },
        // created_by: req.body.userid,
        created_at: IST(),
        updated_at: IST(),
      });
    }
    //array conversion if not an array
    if (!datalane instanceof Array) datalane = [{ ...datalane }];

    Response.success(res, {
      data: datalane[0],
      message: "client created successfully !",
    });
  } catch (error) {
    next(error);
  }
}
/**
 *
 * @param {express request instance} req
 * @param {express response instance} res
 * @param {to access next middleware} next
 * @returns { Response instance with client data / error }
 */
async function create(req, res, next) {
  try {
    // console.log(req.body);

    await DB.isUnique(Client, { name: req.body.name }, "Client");
    let data = await DB.create(Client, {
      name: req.body.name,
      locations: req.body.locations,
      isActive: true,
      created_at: IST(),
      updated_at: IST(),
    });
    Response.success(res, {
      data: data[0],
      message: "Client created successfully",
    });
  } catch (error) {
    next(error);
  }
}

/**
 *
 * @param {express request instance} req
 * @param {express response instance} res
 * @param {to access next middleware} next
 * @returns { Response instance with user data / error }
 */
const read = async (req, res, next) => {
  try {
    //console.log(req.query.client);

    let query = {};
    let sort = { _id: -1 };
    let pagination = {};

    //? request filters
    if (req.query?.id) query._id = req.query?.id;

    if (req.query?.date) {
      query.date = req.query?.date;
    } else {
      // current date
      let date = new Date();
      date.setHours(0, 0, 0, 0);
      date = formatDate(date);
      query.date = { $gte: date };
    }

    // if (req.query?.zone) query.zone = { $in: req.query?.zone.split(",") };
    if (req.query?.location)
      query.location = { $in: req.query?.location.split(",").map((id) => ObjectId(id)) };

    if (req.query?.users)
      query.user_id = {
				$in: req.query?.users.split(",").map((id) => ObjectId(id)),
			};

    if (req.query.sort && req.query.orderBy)
      sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

    if (!req.query?.all) query.isActive = true;

    //? pagination
    if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);

    if (req?.query?.page)
      pagination.skip =
        parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

    const count = await DB.getCount(Breach, query);

    console.log('query ', query);

    let data = await DB.population(
      Breach,
      {
        queryString: query,
        sort,
        popString: "location user_id reader",
        queryExclude: {
          created_at: 0,
          updated_at: 0,
          __v: 0,
        },
        popExclude: {
          created_at: 0,
          updated_at: 0,
          __v: 0,
        },
      },
      pagination
    );

    Response.success(res, {
      data: { data },
      count,
      message: "data sent !",
    });
  } catch (error) {
    next(error);
  }
};

/**
 *
 * @param {express request instance} req
 * @param {express response instance} res
 * @param {to access next middleware} next
 * @returns { Response instance with user data / error }
 */
const list_user_breach = async (req, res, next) => {
  try {
    //console.log(req.query.client);

    let query = {};
    let sort = { _id: -1 };
    let pagination = {};

    //? request filters
    if (req.body?.id) query._id = req.body?.id;
    if (req.body?.user_id) query.user_id = req.body?.user_id;

    if (req.body?.date) {
      // console.log("date", req.body?.date);
      let date = new Date(req.body?.date).toISOString().split("T")[0];
      // console.log("date Updated ", date);
      query.date = date;
    } else {
      // get first day of current month
      let date = new Date();

      date.setHours(0, 0, 0, 0);
      date = formatDate(date);
      query.date = date;
      //query.date to be greater than or equal to first day of current month
      query.date = { $gte: date };
      // console.log("query.date", query.date);
    }

    const count = await DB.getCount(Breach, query);

    let data = await DB.population(
      Breach,
      {
        queryString: query,
        sort,
        popString: "reader",
        queryExclude: {
          created_at: 0,
          updated_at: 0,
          __v: 0,
        },
        popExclude: {
          created_at: 0,
          updated_at: 0,
          __v: 0,
        },
      },
      pagination
    );

    Response.success(res, {
      data: { data },
      count,
      message: "data sent !",
    });
  } catch (error) {
    next(error);
  }
};

/**
 *
 * @param {express request instance} req
 * @param {express response instance} res
 * @param {to access next middleware} next
 * @returns { Response instance with sucess / error }
 */
const update = async (req, res, next) => {
  try {
    // console.log(req.body);
    if (!req.params.id)
      generateCustomError("Invalid data !", "BAD_REQUEST", 400, "clientError");

    let data = {};
    if (req.body.name) data.name = req.body.name;
    if (req.body.locations) data.locations = req.body.locations;

    // console.log(req.body.isActive);
    if ("isActive" in req.body) data.isActive = req.body.isActive;

    data.updated_at = IST();

    await DB.update(Client, { query: { _id: req.params.id }, data });
    return Response.success(res, {
      data: { updated: true },
      message: "Client updated !",
    });
  } catch (error) {
    next(error);
  }
};

/**
 *
 * @param {express request instance} req
 * @param {express response instance} res
 * @param {to access next middleware} next
 * @returns { Response instance with sucess / error }
 */
const remove = async (req, res, next) => {
  try {
    if (!req.params.id)
      generateCustomError("Invalid data !", "BAD_REQUEST", 400, "clientError");
    await DB.remove(Client, { _id: req.params.id, is_deleted: true });
    return Response.success(res, {
      data: {},
      message: "Client removed !",
    });
  } catch (error) {
    next(error);
  }
};

async function ExcelDownload(req, res) {
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet([
    ["from", "to", "from_location", "to_location"],
    ["", "", "[Enter Lang,Enter Lat]", "[Enter Lang,Enter Lat]"],
  ]);
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  res.setHeader("Content-Disposition", "attachment; filename=yourfile.xlsx");
  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.send(buffer);
}

async function checkBreachCron(req, res, next) {
  try {
    // console.log(req.body);

    let sort = { _id: -1 };
    let pagination = {};
    console.log("breach date ", new Date(IST("date")));
    // let query = { isActive: true, notified: false };
    let userlogs = await DB.read(Userlog, {
      isActive: true,
      notified: false,
      is_restricted: true,
      duration: { $gte: 10, $lte: 120 },
      // for todays date only
      // created_at: { $gte: new Date(IST("dateonly")) },
      created_at: { $gte: new Date(IST("date")) },
    });

    // console.log(userlogs);

    /// type of breach -- Access Resticted Breach -- 1
    // User Prohibited Breach -- 2

    // check user for reader and location

    if (userlogs.length > 0) {
      for (let i = 0; i < userlogs.length; i++) {
        let users = await DB.readOne(User, {
          _id: userlogs[i].user_id,
          restricted_access: { $in: [userlogs[i].reader] },
        });
        // console.log("users", users);
        if (users) {
          var type_of_breach = "Prohibited Access Breach";
        } else {
          var type_of_breach = "Restricted Access Breach";
        }

        let alertcategory = await DB.readOne(Alertcategory, {
          _id: userlogs[i].alertcategory,
        });

        if (!alertcategory) {
          var description = "User is not permitted to access this area";
        } else {
          var description =
            "User is spending more time in " + alertcategory.name;
        }

        let breach = await DB.create(Breach, {
          user_log_id: userlogs[i].id,
          user_id: userlogs[i].user_id,
          location: userlogs[i].location,
          reader: userlogs[i].reader,
          date: formatDate(userlogs[i].created_at),
          time: formatTime(userlogs[i].created_at),
          duration: userlogs[i].duration,
          status: "active",
          isActive: true,
          created_by: "cron",
          notification_count: 1,
          sms_count: 0,
          email_count: 0,
          type_of_breach: type_of_breach,
          description: description,
          created_at: IST(),
          updated_at: IST(),
        });

        // update this userlogs[i] with notified = true where _id = userlogs[i]._id

        const messaging = admin.messaging();
        // get device token for user
        let user = await DB.readOne(User, {
          _id: userlogs[i].user_id,
        });
        // console.log("user", user);
        // get role id of manager from role collection
        mgrRole = await DB.readOne(Role, {
          role: "MANAGER",
        });
        // get all managers with locations of user
        let manager = await DB.read(User, {
          role: mgrRole.id,
          active: true,
          locations: { $all: [userlogs[i].location] },
        });
        // query to find all managers with locations of user location

        let tokens = [];
        for (let i = 0; i < manager.length; i++) {
          if (manager[i].device_token) {
            tokens.push(manager[i].device_token);
          }
        }
        if (!user.device_token) {
          console.log("Skipping record no FCM token ", userlogs[i].user_id);
          continue;
        }
        tokens.push(user.device_token);

        tokens.forEach((token) => {
          notification = {
            data: {
              title: type_of_breach,
              message:
                description + " please go back to your designated location.",
              type: "1", //1 means breach
              user_id: userlogs[i].user_id.toString(),
            },
            token: token,
          };
          messaging
            .send(notification)
            .then((response) => {
              // console.log("Successfully sent message:", response);
            })
            .catch((error) => {
              console.log("Error sending message:", error);
            });
        });

        let data = await DB.update(Userlog, {
          query: { _id: userlogs[i].id },
          data: { notified: true },
        });
      }
    }
    Response.success(res, {
      data: data,
      message: "breach created successfully !",
    });
  } catch (error) {
    console.log('errororor breach ');
    console.log(error);
    next(error);
  }
}

async function checkEmailBreachCron(req, res, next) {
  try {
    // console.log(req.body);

    let sort = { _id: -1 };
    let pagination = {};
    console.log("dataeeee", new Date(IST("date")));
    // let query = { isActive: true, notified: false };
    let userlogs = await DB.read(Userlog, {
      isActive: true,
      email_notified: false,
      is_restricted: true,
      duration: { $gte: 30 },
      // for todays date only
      // created_at: { $gte: new Date(IST("dateonly")) },
      created_at: { $gte: new Date(IST("date")) },
    });

    console.log(userlogs);
    console.log("was user logs !");

    /// type of breach -- Access Resticted Breach -- 1
    // User Prohibited Breach -- 2

    // check user for reader and location

    if (userlogs.length > 0) {
      for (let i = 0; i < userlogs.length; i++) {
        // find alert recepient for this user email id and send email
        let alertrecepient = await DB.read(Alertrecepient, {
          email_notification: "YES",
        });
        if (alertrecepient.length > 0) {
          // send email to alert recepient
          let breach = await DB.population(Breach, {
            queryString: { user_log_id: userlogs[i].id },
            sort,
            popString: "reader user_id location",
            queryExclude: {
              created_at: 0,
              updated_at: 0,
              __v: 0,
            },
            popExclude: {
              created_at: 0,
              updated_at: 0,
              __v: 0,
            },
          });
          if (!breach[0]?.user_id?.name) {
            console.log(
              "skipping this record \n",
              breach,
							"\n total records ",
							userlogs.length,
							"\n current id ",
              userlogs[i].id,
              
            );
            continue;
          }
          let data = {
            user: breach[0].user_id.name,
            employee_code: breach[0].user_id.employee_code,
            location: breach[0].location.name,
            reader: breach[0].reader.name,
            date: breach[0].date,
            time: breach[0].time,
            duration: userlogs[i].duration,
            type_of_breach: breach[0].type_of_breach,
            description: breach[0].description,
            subject:
              "Breach Detected  by " +
              breach[0].user_id.name +
              " at " +
              breach[0].location.name,
          };

          // console.log("data", data);
          let alertemails = alertrecepient.map((item) => item.email);
          alertemails.push(breach[0].user_id.email);
          mgrRole = await DB.readOne(Role, {
            role: "MANAGER",
          });
          // get all managers with locations of user
          let manager = await DB.read(User, {
            role: mgrRole.id,
            active: true,
            locations: { $all: [userlogs[i].location] },
          });
          // query to find all managers with locations of user location

          for (let i = 0; i < manager.length; i++) {
            if (manager[i].email) {
              alertemails.push(manager[i].email);
            }
          }

          console.log("alertemails", alertemails);
          await sendBreachMail(alertemails, data);
        }

        let breach = await DB.update(Breach, {
          query: { user_log_id: userlogs[i].id },
          data: {
            email_count: 1,
          },
        });

        let data = await DB.update(Userlog, {
          query: { _id: userlogs[i].id },
          data: { email_notified: true },
        });
      }
    }
    Response.success(res, {
      data: data,
      message: "breach created successfully !",
    });
  } catch (error) {
    console.log('error in email cron');
    console.log(error);
    next(error);
  }
}

function padTo2Digits(num) {
  return num.toString().padStart(2, "0");
}

function formatDate(date) {
  return [
    date.getFullYear(),
    padTo2Digits(date.getMonth() + 1),
    padTo2Digits(date.getDate()),
  ].join("-");
}

//format time H:i
function formatTime(date) {
  return [padTo2Digits(date.getHours()), padTo2Digits(date.getMinutes())].join(
    ":"
  );
}

/**
 *
 * @param {express request instance} req
 * @param {express response instance} res
 * @param {to access next middleware} next
 * @returns { Response instance with user data / error }
 */
const recentBreaches = async (req, res, next) => {
  try {
    //console.log(req.query.client);

    let query = {};
    let sort = { _id: -1 };
    let pagination = {};

    //? request filters
    if (req.query?.id) query._id = req.query?.id;
    if (req.query?.user_id) query.user_id = req.query?.user_id;

    if (req.query?.date) {
      query.date = req.query?.date;
    } else {
      // current date
      let date = new Date();
      date.setHours(0, 0, 0, 0);
      date = formatDate(date);
      query.date = { $gte: date };
    }

    if (req.query?.zone) query.zone = { $in: req.query?.zone.split(",") };
    if (req.query?.location)
      query.location = { $in: req.query?.location.split(",") };

    if (req.query.sort && req.query.orderBy)
      sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

    if (!req.query?.all) query.isActive = true;

    //? pagination
    if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);

    if (req?.query?.page)
      pagination.skip =
        parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

    const count = await DB.getCount(Breach, query);

    let data = await DB.population(
      Breach,
      {
        queryString: query,
        sort,
        popString: "location user_id reader user_log_id",
        queryExclude: {
          created_at: 0,
          updated_at: 0,
          __v: 0,
        },

        popExclude: {
          created_at: 0,
          updated_at: 0,
          __v: 0,
        },
      },
      pagination
    );

    //console.log("data", data);

    var breachData = [];
    var i = 0;
    let alertcategory = await DB.read(Alertcategory, {});
    // console.log("alertcategory", alertcategory);
    data.forEach((d) => {
      console.log("recent breach data", d.user_log_id.alertcategory.toString());
      let ac = alertcategory.filter(
        (item) => item.id.toString() === d.user_log_id.alertcategory.toString()
      );
      // console.log("ac", ac);

      breachData[i] =
        d.user_id.name +
        " breached in " +
        d.location.name +
        " at " +
        d.time +
        " for " +
        d.user_log_id.duration +
        " minutes in " +
        ac[0].name;
      i++;
    });

    Response.success(res, {
      data: { breachData },
      count,
      message: "data sent !",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  create,
  read,
  update,
  list_user_breach,
  remove,
  createExcel,
  ExcelDownload,
  checkBreachCron,
  checkEmailBreachCron,
  recentBreaches,
};
