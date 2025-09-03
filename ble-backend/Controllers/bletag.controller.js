const DB = require("../Helpers/crud.helper");
const User = require("../Database/Models/user.model");
const Bletag = require("../Database/Models/bletag.model");
const Blereader = require("../Database/Models/blereader.model");
const XLSX = require("xlsx");
const Response = require("../Helpers/response.helper");
const { IST } = require("../Helpers/dateTime.helper");
const { generateCustomError } = require("../Helpers/error.helper");
const Userlog = require("../Database/Models/userlog.model");
const Alertcategory = require("../Database/Models/alertcategory.model");
const Attendance = require("../Database/Models/attendance.model");
const csv = require("csvtojson");
const { request } = require("express");
const { count } = require("../Database/Models/attendance.model");

const { APP_NAME } = process.env;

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
      message: "Bletag created successfully !",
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
 * @returns { Response instance with Bletag data / error }
 */
async function create(req, res, next) {
  try {
    await DB.isUnique(Bletag, { mac: req.body.mac }, "Bletag");
    await DB.isUnique(Bletag, { name: req.body.name }, "Bletag");

    let data = await DB.create(Bletag, {
      name: req.body.name,
      location: req.body.location,
      mac: req.body.mac,
      status: "AVAILABLE",
      tag_category: "open",
      user_id: null,
      isActive: true,
      created_at: IST(),
      updated_at: IST(),
    });
    Response.success(res, {
      data: data[0],
      message: "Bletag created successfully",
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
    //console.log(req.query.location);

    let query = {};
    let sort = { _id: -1 };
    let pagination = {};

    //? request filters
    if (req.query?.id) query._id = { $in: req.query?.id.split(",") };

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

    if (req.auth.role.name == "MANAGER") {
      //get user location array
      let user = await DB.readOne(User, { _id: req.auth.user_id });
      query.location = { $in: user.locations };
      // get oply records with Employee role
    }

    let data = await DB.population(
      Bletag,
      {
        queryString: query,
        sort,
        popString: "location user_id",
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
    //console.log(req.body);
    if (!req.params.id)
      generateCustomError("Invalid data !", "BAD_REQUEST", 400, "clientError");

    let data = {};
    if (req.body.name) data.name = req.body.name;
    if (req.body.location) data.location = req.body.location;

    // console.log(req.body.isActive);
    if ("isActive" in req.body) data.isActive = req.body.isActive;

    data.updated_at = IST();

    await DB.update(Bletag, { query: { _id: req.params.id }, data });
    return Response.success(res, {
      data: { updated: true },
      message: "Bletag updated !",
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
    await DB.remove(Bletag, { _id: req.params.id, is_deleted: true });
    return Response.success(res, {
      data: [],
      message: "Bletag removed !",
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

async function getTagPositions(req, res, next) {
  try {
    // console.log(req.query.location);

    // let data = await DB.read(Bletag, {
    //   location: req.query.location,
    //   status: "ASSIGNED",
    // });

    let query = {};
    let sort = { _id: -1 };
    let pagination = {};
    query.location = req.query.location;
    query.status = "ASSIGNED";
    let users = await DB.read(
      Attendance,
      {
        location: req.query.location,
        status: "PRESENT",
        date: formatDate(new Date()),
      },
      {},
      { user_id: 1 }
    );
    query.user_id = { $in: users.map((user) => user.user_id) };

    let data = await DB.population(
      Bletag,
      {
        queryString: query,
        sort,
        popString: "location user_id",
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

    //  how to debug this query
    // let data = await DB.read(Bletag, {
    //   query: { location: req.body.location, status: "ASSIGNED" },
    //   queryExclude: {
    //     created_at: 0,
    //     updated_at: 0,
    //     __v: 0,
    //   },
    // });

    Response.success(res, {
      data: data,
      message: "data sent !",
    });
  } catch (error) {
    next(error);
  }
}

async function getSingleTag(req, res, next) {
  try {
    let query = {};
    let sort = { _id: -1 };
    let pagination = {};
    // query.location = req.query?.location;
    if (req.query?.id) query._id = req.query?.id;
    // query.status = "ASSIGNED";
    // console.log(query);
    let data = await DB.population(
      Bletag,
      {
        queryString: query,
        sort,
        popString: "location user_id",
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
      data: data,
      message: "data sent !",
    });
  } catch (error) {
    next(error);
  }
}

async function calculateTagPosition(req, res, next) {
  try {
    let data = await DB.read(
      Bletag,
      {
        query: { location: req.body.location, status: "ASSIGNED" },
        queryExclude: {
          created_at: 0,
          updated_at: 0,
          __v: 0,
        },
      },
      {},
      {
        position: 1,
        location: 1,

        name: 1,

        status: 1,
        isActive: 1,
      }
    );
    Response.success(res, {
      data: data,
      message: "data sent !",
    });
  } catch (error) {
    next(error);
  }
}

const clearStaleData = async (req, res, next) => {
  try {
    // get current epoch time
    var today = new Date();
    today = today.valueOf();
    // find all assigned tags
    let tags = await DB.read(Bletag, {
      // status: "ASSIGNED",
      tag_category: { $in: ["open", "attendance"] },
      isActive: true,
    });
    // loop through all tags
    tags.forEach(async (tag) => {
      // compare current time with reader one time, if difference is more than 5 minutes then set reader one to null
      var reader_one_time = new Date(tag.reader_one_time);

      reader_one_time = reader_one_time.valueOf();

      var diffMs = today - reader_one_time;
      if (diffMs > 300000) {
        tag.reader_one_number = "";
        tag.reader_one_name = "";
        tag.reader_one_rssi = "";
        tag.reader_one_time = "";
        // console.log("reader one cleared", tag.name);
      }

      // compare current time with reader two time, if difference is more than 5 minutes then set reader two to null
      var reader_two_time = new Date(tag.reader_two_time);
      reader_two_time = reader_two_time.valueOf();
      var diffMs = today - reader_two_time;
      if (diffMs > 300000) {
        tag.reader_two_number = "";
        tag.reader_two_name = "";
        tag.reader_two_rssi = "";
        tag.reader_two_time = "";
        // console.log("reader two cleared ", tag.name);
      }

      // compare current time with reader three time, if difference is more than 5 minutes then set reader three to null
      var reader_three_time = new Date(tag.reader_three_time);
      reader_three_time = reader_three_time.valueOf();
      var diffMs = today - reader_three_time;
      if (diffMs > 300000) {
        tag.reader_three_number = "";
        tag.reader_three_name = "";
        tag.reader_three_rssi = "";
        tag.reader_three_time = "";
        // console.log("reader three cleared ", tag.name);
      }

      // compare current time with reader four time, if difference is more than 5 minutes then set reader four to null
      var reader_four_time = new Date(tag.reader_four_time);
      reader_four_time = reader_four_time.valueOf();
      var diffMs = today - reader_four_time;
      if (diffMs > 300000) {
        tag.reader_four_number = "";
        tag.reader_four_name = "";
        tag.reader_four_rssi = "";
        tag.reader_four_time = "";
        // console.log("reader four cleared ", tag.name);
      }

      await DB.update(Bletag, {
        query: { _id: tag.id },
        data: tag,
      });
    });
    Response.success(res, {
      data: {},
      message: "Stale data cleared!",
    });
  } catch (error) {
    next(error);
  }
};

const checkUserAwayFromLocation = async (req, res, next) => {
  try {
    let users = await DB.read(
      Attendance,
      {
        status: "PRESENT",
        date: formatDate(new Date()),
      },
      {},
      { user_id: 1 }
    );

    let tags = await DB.read(Bletag, {
      status: "ASSIGNED",
      isActive: true,
      user_id: { $in: users.map((user) => user.user_id) },
    });
    let alertcategory = await DB.readOne(Alertcategory, {
      name: "AWAY_FROM_LOCATION",
    });
    // loop through all tags
    tags.forEach(async (tag) => {
      // all readers are empty then set last seen reader to null
      if (
        tag.reader_one_number === "" &&
        tag.reader_two_number === "" &&
        tag.reader_three_number === "" &&
        tag.reader_four_number === ""
      ) {
        let reader = await DB.readOne(Blereader, {});

        userlog = await DB.create(Userlog, {
          user_id: tag.user_id,
          location: tag.location,
          reader: reader.id,
          time: formatTime(new Date()),
          date: formatDate(new Date()),
          duration: 10,
          is_restricted: true,
          notified: false,
          email_notified: false,
          sms_notified: false,
          alertcategory: alertcategory.id,
          isActive: true,
          created_at: IST(),
          updated_at: IST(),
        });
      }

      tag.last_seen_reader = "";
      tag.last_seen_reader_number = "";
      tag.last_seen_time = "";
      await DB.update(Bletag, {
        query: { _id: tag.id },
        data: tag,
      });
    });

    Response.success(res, {
      data: {},
      message: "user away from location checked!",
    });
  } catch (error) {
    next(error);
  }
};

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

module.exports = {
  create,
  read,
  update,
  remove,
  createExcel,
  ExcelDownload,
  getTagPositions,
  calculateTagPosition,
  getSingleTag,
  clearStaleData,
  checkUserAwayFromLocation,
};
