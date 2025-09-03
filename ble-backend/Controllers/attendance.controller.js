const DB = require("../Helpers/crud.helper");
const Attendance = require("../Database/Models/attendance.model");
const User = require("../Database/Models/user.model");
const Userlog = require("../Database/Models/userlog.model");
const Role = require("../Database/Models/role.model");
const XLSX = require("xlsx");
const Response = require("../Helpers/response.helper");
const { IST } = require("../Helpers/dateTime.helper");
const { generateCustomError } = require("../Helpers/error.helper");

const { data } = require("../Helpers/logger");
const Bletag = require("../Database/Models/bletag.model");
const { ObjectId } = require("mongodb");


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
    let firstDayOfMonth;
    let lastDayOfMonth;

    let query = {};
    let sort = { _id: -1 };
    let pagination = {};

    //? request filters
    if (req.query?.id) query._id = req.query?.id;

    if (req.query?.user_id)
      query.user_id = { $in: req.query?.user_id.split(",") };

    
    if (req.query?.startDate || req.query?.endDate) {
      query.created_at = {
        $gte: new Date(
          `${req.query?.startDate || req.query?.endDate} 00:00:00`,
        ),
        $lte: new Date(
          `${req.query?.endDate || req.query?.startDate} 23:59:59`,
        ),
      }
    } else {
      // current date
      let date = new Date();
      date.setHours(0, 0, 0, 0);
      firstDayOfMonth = formatDate(
        new Date(date.getFullYear(), date.getMonth(), 1)
      );
      lastDayOfMonth = formatDate(
        new Date(date.getFullYear(), date.getMonth() + 1, 0)
      );

      query.date = {
        $gte: firstDayOfMonth,
        $lte: lastDayOfMonth,
      };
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

    req.query.location = ObjectId(req.query.locationId);

    const count = await DB.getCount(Attendance, query);

    let data = await DB.population(
      Attendance,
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
      count,
      message: "data sent !",
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const list_user_attendance = async (req, res, next) => {
  try {

    let query = {};
    let sort = { _id: -1 };
    let pagination = {};

    //? request filters
    if (req.body?.id) query._id = req.body?.id;

    if (req.body?.user_id) query.user_id = req.body?.user_id;

    if (req.body?.date) {
      let date = new Date(req.body?.date).toISOString().split("T")[0];
      query.date = date;
    } else {
      // get first day of current month
      let date = new Date();

      date.setHours(0, 0, 0, 0);
      date = formatDate(date);
      query.date = date;
      //query.date to be greater than or equal to first day of current month
      query.date = { $gte: date };
    }

    // if month is passed in body then get attendance for that month in format yyyy-mm-dd

    if (req.body?.month) {
      let date = new Date(req.body?.month);
      date.setDate(1);
      date.setHours(0, 0, 0, 0);

      date = formatDate(date);
      // query to get attendance for that month dates between 1  to last date of that month

      let lastDate = new Date(date);
      lastDate.setMonth(lastDate.getMonth() + 1);
      lastDate.setDate(0);
      lastDate.setHours(0, 0, 0, 0);
      lastDate = formatDate(lastDate);
      query.date = { $gte: date, $lte: lastDate };

    }

    //query.date to be greater than or equal to first day of current month

    const count = await DB.getCount(Attendance, query);

    let data = await DB.read(Attendance, query);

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
    if (!req.params.id)
      generateCustomError("Invalid data !", "BAD_REQUEST", 400, "clientError");

    let data = {};
    if (req.body.name) data.name = req.body.name;
    if (req.body.locations) data.locations = req.body.locations;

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

async function ExcelDownload(req, res, next) {
  try {
		let firstDayOfMonth;
		let lastDayOfMonth;

		let query = {};
		let sort = { _id: -1 };

		//? request filters
		if (req.query?.id) query._id = req.query?.id;

		if (req.query?.user_id)
			query.user_id = { $in: req.query?.user_id.split(",").map((id) => ObjectId(id)) };

		if (req.query?.startDate || req.query?.endDate) {
      query.created_at = {
        $gte: new Date(
          `${req.query?.startDate || req.query?.endDate} 00:00:00`,
        ),
        $lte: new Date(
          `${req.query?.endDate || req.query?.startDate} 23:59:59`,
        ),
      }
    } else {
      // current date
      let date = new Date();
      date.setHours(0, 0, 0, 0);
      firstDayOfMonth = formatDate(
        new Date(date.getFullYear(), date.getMonth(), 1)
      );
      lastDayOfMonth = formatDate(
        new Date(date.getFullYear(), date.getMonth() + 1, 0)
      );

      query.date = {
        $gte: firstDayOfMonth,
        $lte: lastDayOfMonth,
      };
    }

		// if (req.query?.zone) query.zone = { $in: req.query?.zone.split(",") };
		if (req.query?.location)
			query.location = {
				$in: req.query?.location.split(",").map((id) => ObjectId(id)),
			};

		if (req.query.sort && req.query.orderBy)
			sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

		req.query.location = ObjectId(req.query.locationId);
    let pipeline = [
			{
				$match: query,
			},
			{
				$lookup: {
					from: "locations",
					localField: "location",
					foreignField: "_id",
					as: "location",
				},
			},
			{
				$unwind: {
					path: "$location",
					includeArrayIndex: "string",
					preserveNullAndEmptyArrays: true,
				},
			},
			{
				$lookup: {
					from: "users",
					localField: "user_id",
					foreignField: "_id",
					as: "user",
				},
			},
			{
				$unwind: {
					path: "$user",
					includeArrayIndex: "string",
					preserveNullAndEmptyArrays: true,
				},
			},
			{
				$project: {
					_id: "$id",
					"Employee Name": "$user.name",
					Location: "$location.name",
					"Tag ID": "$tag_name",
					Date: "$date",
					Status: "$status",
					"Mark In Time": "$mark_in_time",
					"Mark Out Time": "$mark_out_time",
					"Last Activity Time": "$last_activity_time",
					"Total Work Hours": "$working_hours",
					"Wasted Minutes": {
						$let: {
							vars: {
								parts: { $split: ["$wasted_hours", ":"] },
							},
							in: {
								$add: [
									{
										$multiply: [
											{ $toInt: { $arrayElemAt: ["$$parts", 0] } },
											60,
										],
									},
									{ $toInt: { $arrayElemAt: ["$$parts", 1] } },
								],
							},
						},
					},
					"Productive Minutes": {
						$let: {
							vars: {
								parts: { $split: ["$productive_hours", ":"] },
							},
							in: {
								$add: [
									{
										$multiply: [
											{ $toInt: { $arrayElemAt: ["$$parts", 0] } },
											60,
										],
									},
									{ $toInt: { $arrayElemAt: ["$$parts", 1] } },
								],
							},
						},
					},
					"Overtime Minutes": {
						$let: {
							vars: {
								parts: { $split: ["$overtime_hours", ":"] },
							},
							in: {
								$add: [
									{
										$multiply: [
											{ $toInt: { $arrayElemAt: ["$$parts", 0] } },
											60,
										],
									},
									{ $toInt: { $arrayElemAt: ["$$parts", 1] } },
								],
							},
						},
					},
					"Tag Returned": "$tag_returned",
				},
			},
		];

    let data = await DB.aggregation(Attendance, pipeline);

		let headers = [
			"Employee Name",
			"Location",
			"Tag ID",
			"Date",
			"Status",
			"Mark In Time",
			"Mark Out Time",
			"Last Activity Time",
			"Total Work Hours",
			"Wasted Minutes",
			"Productive Minutes",
			"Overtime Minutes",
			"Tag Returned",
		];

		// Create workbook and worksheet
		const workbook = XLSX.utils.book_new();
		const worksheet = XLSX.utils.json_to_sheet(data, { header: headers });

		XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

		const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

		res.setHeader(
			"Content-Disposition",
			"attachment; filename=attendence_report.xlsx",
		);
		res.setHeader(
			"Content-Type",
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
		);
		res.send(buffer);
	} catch (error) {
    next(error);
  }
}

async function createBlankAttendanceRecordCron1(req, res, next) {
  try {
    console.log(req.body);

    let today = new Date();

    today.setHours(0, 0, 0, 0);

    today = formatDate(new Date());

    let yesterday = new Date();
    //get one day before date
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    yesterday = formatDate(yesterday);

    //get previous day attendance record to check if tag is returned or not
    let previousDayAttendanceRecord = await DB.read(
      Attendance,
      {
        date: yesterday,
        tag_returned: false,
      },
      { _id: 1 }
    );

    // loop through previous day attendance record and create blank attendance record for each user
    for (let i = 0; i < previousDayAttendanceRecord.length; i++) {
      let user = await DB.readOne(User, {
        _id: previousDayAttendanceRecord[i].user_id,
        isActive: true,
      });
      if (user != null) {
        let createdData = await DB.create(Attendance, {
          user_id: user.id,
          location: previousDayAttendanceRecord[i].location,
          date: today,
          tag_returned: previousDayAttendanceRecord.length > 0 ? false : true,
          tag_name:
            previousDayAttendanceRecord.length > 0
              ? previousDayAttendanceRecord[i].tag_name
              : null,
          tag_mac_address:
            previousDayAttendanceRecord.length > 0
              ? previousDayAttendanceRecord[i].tag_mac_address
              : null,
          // for current time
          mark_in: false,
          mark_out: true,
          status: "ABSENT",
          isActive: true,
          created_at: IST(),
          updated_at: IST(),
        });

        // also update working hours in previous day attendance record based on last activity time
        if (previousDayAttendanceRecord[i].mark_in_time) {
          let last_activity_time =
            previousDayAttendanceRecord[i].last_activity_time;
          let mark_in_time = previousDayAttendanceRecord[i].mark_in_time;
          let last_activity_time_array = last_activity_time.split(":");
          let mark_in_time_array = mark_in_time.split(":");
          let last_activity_time_in_minutes =
            parseInt(last_activity_time_array[0]) * 60 +
            parseInt(last_activity_time_array[1]);
          let mark_in_time_in_minutes =
            parseInt(mark_in_time_array[0]) * 60 +
            parseInt(mark_in_time_array[1]);
          let working_hours =
            last_activity_time_in_minutes - mark_in_time_in_minutes;
          let working_hours_in_hours = Math.floor(working_hours / 60);
          let working_hours_in_minutes = working_hours % 60;
          let working_hours_string = `${pad(working_hours_in_hours)}:${pad(
            working_hours_in_minutes
          )}`;
          // convert 5:22 to 5.22
          working_hours_in_hours =
            working_hours_in_hours +
            working_hours_in_minutes / 100 +
            working_hours_in_minutes / 10000;
          // status Absent, Half Day, Present based on working hours
          let status = "ABSENT";
          if (working_hours_in_hours < 2) {
            status = "ABSENT";
          } else if (working_hours_in_hours < 6) {
            status = "HALF_DAY";
          } else if (working_hours_in_hours >= 6) {
            status = "PRESENT";
          }

          let overtime_hours_string = "00:00";
          if (working_hours_in_hours > 9) {
            // 8 hours in minutes
            let hours_in_minutes = 9 * 60;
            let overtime_minutes = working_hours - hours_in_minutes;
            let overtime_hours_in_hours = Math.floor(overtime_minutes / 60);
            let overtime_hours_in_minutes = overtime_minutes % 60;
            overtime_hours_string = `${pad(overtime_hours_in_hours)}:${pad(
              overtime_hours_in_minutes
            )}`;
          }

          let userlogs = await DB.read(Userlog, {
            user_id: user.id,
            date: yesterday,
            is_restricted: true,
            duration: { $gte: 10, $lte: 120 },
          });
          // sum of duration of all user logs
          let wasted_duration = 0;
          for (let i = 0; i < userlogs.length; i++) {
            wasted_duration = wasted_duration + userlogs[i].duration;
          }

          let productive_hours = working_hours - wasted_duration;

          let productive_hours_in_hours = Math.floor(productive_hours / 60);
          let productive_hours_in_minutes = working_hours % 60;
          // producttive hours shoul come in two digits
          let productive_hours_string = `${pad(
            productive_hours_in_hours
          )}:${pad(productive_hours_in_minutes)}`;

          let wasted_hours_in_hours = Math.floor(wasted_duration / 60);
          let wasted_hours_in_minutes = wasted_duration % 60;
          let wasted_hours_string = `${pad(wasted_hours_in_hours)}:${pad(
            wasted_hours_in_minutes
          )}`;

          if (overtime_hours_in_hours > 5) {
            status = "ABSENT";
            working_hours_string = "00:00";
            wasted_hours_string = "00:00";
            productive_hours_string = "00:00";
            overtime_hours_string = "00:00";
          }

          let updatedData = await DB.update(Attendance, {
            query: { _id: previousDayAttendanceRecord[i].id },
            data: {
              logout_time: last_activity_time,
              mark_out_time: last_activity_time,
              wasted_hours: wasted_hours_string,
              productive_hours: productive_hours_string,
              overtime_hours: overtime_hours_string,
              status: status,
              working_hours: working_hours_string,
              updated_at: IST(),
            },
          });
        }
      }
    }

    Response.success(res, {
      data: data,
      message: "Attendance records created successfully",
    });
  } catch (error) {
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

async function markPunchIn(req, res, next) {
  try {
    let today = new Date();
    today.setHours(0, 0, 0, 0);
    today = formatDate(new Date());
    let tagname = null;
    let tagmac = null;
    let time = formatTime(new Date());
  
    let data = await DB.readOne(Attendance, {
      user_id: req.body.user_id,
      date: today,
      isActive: true,
    });

    if (data != null) {
      if (data.tag_returned == false) {
        tagname = data.tag_name;
        tagmac = data.tag_mac_address;

        if (req.body.tag_name != tagname) {
          return Response.error(res, {
            data: {},
            message: "Tag not matched !",
          });
        }
      } else {
        let bletag = await DB.readOne(Bletag, {
          name: req.body.tag_name,
          isActive: true,
        });
        if (JSON.stringify(bletag) != "{}") {
          if (bletag.status == "ASSIGNED") {
            return Response.error(res, {
              data: {},
              message: "Tag already assigned !",
            });
          }
          tagname = bletag.name;
          tagmac = bletag.mac;

          //update user id in bletag
          let updatedData = await DB.update(Bletag, {
            query: { _id: bletag.id },
            data: {
              user_id: req.body.user_id,
              status: "ASSIGNED",
              updated_at: IST(),
              tag_category: "attendance",
            },
          });
        } else {
          return Response.error(res, {
            data: {},
            message: "Tag not found in the system !",
          });
        }
      }

      console.log(
        "data.maekin time",
        data.mark_in_time ? data.mark_in_time : time
      );
      let updatedData = await DB.update(Attendance, {
        query: { _id: data.id },
        data: {
          status: "PRESENT",
          user_id: req.body.user_id,
          login_time: time,
          tag_returned: false,
          tag_name: tagname,
          tag_mac_address: tagmac,
          mark_in: true,
          mark_out: false,
          mark_in_time: data.mark_in_time ? data.mark_in_time : time,
          last_activity_time: time,
          mark_out_time: "",
          logout_time: "",
          overtime_hours: "",
          working_hours: "",
          wasted_hours: "",
          productive_hours: "",
          updated_at: IST(),
        },
      });
      return Response.success(res, {
        data: {},
        message: "Attendance updated !",
      });
    } else {
      let bletag = await DB.readOne(Bletag, {
        name: req.body.tag_name,
        isActive: true,
      });

      if (bletag != null) {
        if (bletag.status == "ASSIGNED") {
          if (req.body.user_id !== bletag.user_id.toString()) {
            return Response.error(res, {
              data: {},
              message: "Tag already assigned !",
            });
          }
        }
        tagname = bletag.name;
        tagmac = bletag.mac;

        //update user id in bletag
        let updatedData = await DB.update(Bletag, {
          query: { _id: bletag.id },
          data: {
            user_id: req.body.user_id,
            status: "ASSIGNED",
            tag_category: "attendance",
            updated_at: IST(),
          },
        });
      } else {
        return Response.error(res, {
          data: {},
          message: "Tag not found in the system !",
        });
      }

      let userData = await DB.readOne(User, {
        id: req.body.user_id,
        isActive: true,
        //status: "UNASSIGNED",
      });

      if (JSON.stringify(userData) === "{}" || userData === null) {
        return Response.error(res, {
          data: {},
          message: "User not found in the system !",
        });
      }

      let createdData = await DB.create(Attendance, {
        user_id: req.body.user_id,
        date: today,
        location: bletag.location,
        status: "PRESENT",
        mark_in: true,
        mark_in_time: time,
        login_time: time,
        tag_returned: false,
        tag_name: tagname,
        tag_mac_address: tagmac,
        isActive: true,
        mark_out: false,
        created_at: IST(),
        updated_at: IST(),
      });
      return Response.success(res, {
        data: createdData,
        message: "Attendance created !",
      });
    }
  } catch (error) {
    next(error);
  }
}

async function markPunchOut(req, res, next) {
  try {
    let today = new Date();
    today.setHours(0, 0, 0, 0);
    today = formatDate(new Date());
    let tagname = null;
    let tagmac = null;
    let time = formatTime(new Date());
   
    let data = await DB.readOne(Attendance, {
      user_id: req.body.user_id,
      date: today,
      isActive: true,
    });

    tagname = data.tag_name;
    tagmac = data.tag_mac_address;

    if (req.body.tag_name != tagname) {
      return Response.error(res, {
        data: {},
        message: "Tag not matched !",
      });
    }
    let bletag = await DB.readOne(Bletag, {
      name: req.body.tag_name,
      isActive: true,
    });

    let updatedbleData = await DB.update(Bletag, {
      query: { _id: bletag.id },
      data: {
        user_id: null,
        status: "AVAILABLE",
        tag_category: "open",
        updated_at: IST(),
      },
    });
    // calculate working hours
    let mark_in_time = data.mark_in_time;
    let mark_out_time = time;
    let mark_in_time_array = mark_in_time.split(":");
    let mark_out_time_array = mark_out_time.split(":");
    let mark_in_time_in_minutes =
      parseInt(mark_in_time_array[0]) * 60 + parseInt(mark_in_time_array[1]);
    let mark_out_time_in_minutes =
      parseInt(mark_out_time_array[0]) * 60 + parseInt(mark_out_time_array[1]);

    let working_hours = mark_out_time_in_minutes - mark_in_time_in_minutes;
    let working_hours_in_hours = Math.floor(working_hours / 60);
    let working_hours_in_minutes = working_hours % 60;
    let working_hours_string = `${pad(working_hours_in_hours)}:${pad(
      working_hours_in_minutes
    )}`;
  
    let status = "ABSENT";
    if (working_hours_in_hours < 2) {
      status = "ABSENT";
    } else if (working_hours_in_hours < 6) {
      status = "HALF_DAY";
    } else if (working_hours_in_hours >= 6) {
      status = "PRESENT";
    }

    // working hours is more than 8 then calculate overtime hours
    let overtime_hours_string = "00:00";
    if (working_hours_in_hours > 9) {
      // 8 hours in minutes
      let hours_in_minutes = 9 * 60;
      let overtime_minutes = working_hours - hours_in_minutes;
      let overtime_hours_in_hours = Math.floor(overtime_minutes / 60);
      let overtime_hours_in_minutes = overtime_minutes % 60;
      overtime_hours_string = `${pad(overtime_hours_in_hours)}:${pad(
        overtime_hours_in_minutes
      )}`;
    }

    let userlogs = await DB.read(Userlog, {
      user_id: req.body.user_id,
      date: today,
      is_restricted: true,
      duration: { $gte: 10, $lte: 120 },
    });

    // sum of duration of all user logs
    let wasted_duration = 0;
    for (let i = 0; i < userlogs.length; i++) {
      wasted_duration = wasted_duration + userlogs[i].duration;
    }

    let productive_hours = working_hours - wasted_duration;

    let productive_hours_in_hours = Math.floor(productive_hours / 60);
    let productive_hours_in_minutes = working_hours % 60;
    let productive_hours_string = `${pad(productive_hours_in_hours)}:${pad(
      productive_hours_in_minutes
    )}`;

    let wasted_hours_in_hours = Math.floor(wasted_duration / 60);
    let wasted_hours_in_minutes = wasted_duration % 60;
    let wasted_hours_string = `${pad(wasted_hours_in_hours)}:${pad(
      wasted_hours_in_minutes
    )}`;


    let updatedData = await DB.update(Attendance, {
      query: { _id: data.id },
      data: {
        tag_returned: true,
        status: status,
        mark_out: true,
        mark_out_time: time,
        last_activity_time: time,
        working_hours: working_hours_string,
        wasted_hours: wasted_hours_string,
        productive_hours: productive_hours_string,
        overtime_hours: overtime_hours_string,
        logout_time: time,
        updated_at: IST(),
      },
    });
    return Response.success(res, {
      data: {},
      message: "Punch Out done !",
    });
  } catch (error) {
    next(error);
  }
}

async function checkAttendance(req, res, next) {
  try {
    let today = new Date();
    today.setHours(0, 0, 0, 0);
    today = formatDate(new Date());
    let tagname = null;
    let tagmac = null;
    let time = formatTime(new Date());
    let data = await DB.readOne(Attendance, {
      user_id: req.body.user_id,
      date: today,
      isActive: true,
    });


    if (data == null) {
      return Response.error(res, {
        data: {},
        message: "Attendance not found !",
      });
    } else {
      return Response.success(res, {
        data: data,
        message: "Attendance found !",
      });
    }
  } catch (error) {
    console.log(error);
    next(error);
  }
}

async function calculateWastedHours(req, res, next) {
  try {
    // get user logs based on user id and date
    let user_id = req.body.user_id;
    let date = req.body.date;
    let userlogs = await DB.read(Userlog, {
      user_id: user_id,
      date: date,
      is_restricted: true,
      duration: { $gte: 10, $lte: 120 },
    });
    // sum of duration of all user logs
    let total_duration = 0;
    for (let i = 0; i < userlogs.length; i++) {
      total_duration = total_duration + userlogs[i].duration;
    }

    Response.success(res, {
      data: { total_duration: total_duration },
      message: "data sent !",
    });
  } catch (error) {
    next(error);
  }
}

function pad(d) {
  let negative = "";
  if (d < 0) {
    d = d * -1;
    negative = "-";
  }

  if (d < 10) {
    return negative + "0" + d.toString();
  }
  return negative + d.toString();
}

const monthlyAttendance = async (req, res, next) => {
  try {
    let query = {};
    let sort = { _id: -1 };
    let pagination = {};
    let lastday;
    //? request filters
    if (req.query?.id) query._id = req.query?.id;

    if (req.query?.user_id)
      query.user_id = { $in: req.query?.user_id.split(",").map((id) => ObjectId(id)) };

    if (req.query?.date) {
			query.date = req.query?.date;

			// get attendance for that month dates between 1  to last date of that month
			let date = new Date(req.query?.date);
			date.setDate(1);

			let currentDate = new Date();

			date = formatDate(date);
			// get last date of january
			let lastDate = new Date(date);
			lastDate.setMonth(lastDate.getMonth() + 1);
			lastDate.setDate(0);
			lastDate.setHours(0, 0, 0, 0);
      if (
				new Date(req.query?.date).getMonth() === currentDate.getMonth() &&
				new Date(req.query?.date).getFullYear() === currentDate.getFullYear()
			) {
				lastDate = currentDate; // Set the last date to the current date
			}
      
			lastDate = formatDate(lastDate);
			query.date = { $gte: date, $lte: lastDate };
			lastday = lastDate.split("-")[2];

		} else {
      // current date
      let date = new Date();
      date.setHours(0, 0, 0, 0);
      date = formatDate(date);
      query.date = { $gte: date };


      // last date of current month
      let lastDate = new Date(date);
      lastDate.setMonth(lastDate.getMonth() + 1);
      lastDate.setDate(0);
      lastDate.setHours(0, 0, 0, 0);
      lastDate = formatDate(lastDate);
      query.date = { $gte: date, $lte: lastDate };
      lastday = lastDate.split("-")[2];
    }
    // if (req.query?.zone) query.zone = { $in: req.query?.zone.split(",") };
    if (req.query?.location)
      query.location = { $in: req.query?.location.split(",").map((id) => ObjectId(id)) };

    if (req.query.sort && req.query.orderBy)
      sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

    if (!req.query?.all) query.isActive = true;

    //? pagination
    if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);

    if (req?.query?.page)
      pagination.skip =
        parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

    const count = await DB.getCount(Attendance, query);
    console.log('queryy ', query);
    let data = await DB.aggregation(Attendance, [
      { $match: query },

      {
        $group: {
          _id: "$user_id",
          attendance: { $push: { date: "$date", status: "$status" } },
          total_present: {
            $sum: { $cond: [{ $eq: ["$status", "PRESENT"] }, 1, 0] },
          },
          total_half_day: {
            $sum: { $cond: [{ $eq: ["$status", "HALF_DAY"] }, 1, 0] },
          },
          total_absent: {
            $sum: { $cond: [{ $eq: ["$status", "ABSENT"] }, 1, 0] },
          },
        },
      },
      {
        $addFields: {
          attendance: {
            $function: {
              body: function (attendance, lastday) {
                let lastDate = lastday;
                let found = false;
                let newAttendence = [];
                for (let i = 1; i <= lastDate; i++) {
                  for (let j = 0; j < attendance.length; j++) {
                    found = false;
                    if (parseInt(attendance[j].date.split("-")[2]) === i) {
                      newAttendence.push(attendance[j].status);
                      found = true;
                      break;
                    }
                  }
                  if (!found) newAttendence.push("ABSENT");
                }

                return newAttendence;
              },
              args: ["$attendance", lastday],
              lang: "js",
            },
          },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      },
    ]);

    // console.log("data1", data);
    Response.success(res, {
      data: { data },
      count,
      message: "data sent !",
    });
  } catch (error) {
    console.log('error in attt ', error);
    next(error);
  }
};

async function createBlankAttendanceRecordCron(req, res, next) {
  try {

    let today = new Date();

    today.setHours(0, 0, 0, 0);

    today = formatDate(new Date());

    let yesterday = new Date();
    //get one day before date
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    yesterday = formatDate(yesterday);

    // get employee role id from role collection
    let role = await DB.readOne(Role, { role: "EMPLOYEE" });
 
    // get all active users with EMPLOYEE role id

    let users = await DB.read(User, {
      isActive: true,
      role: role.id,
    });
    //get previous day attendance record to check if tag is returned or not

    for (let j = 0; j < users.length; j++) {
      let previousDayAttendanceRecord = await DB.readOne(Attendance, {
        user_id: users[j].id,
        date: yesterday,
        // tag_returned: false,
      });


      // console.log("user", users[j]);

      let createdData = await DB.create(Attendance, {
        user_id: users[j].id,
        location: previousDayAttendanceRecord?.id
          ? previousDayAttendanceRecord.location
          : users[j].locations[0],
        date: today,
        tag_returned: previousDayAttendanceRecord?.id
          ? previousDayAttendanceRecord.tag_returned
          : true,
        tag_name: previousDayAttendanceRecord?.id
          ? previousDayAttendanceRecord.tag_name
          : null,
        tag_mac_address: previousDayAttendanceRecord?.id
          ? previousDayAttendanceRecord.tag_mac_address
          : null,
        // for current time
        mark_in: false,
        mark_out: true,
        status: "ABSENT",
        isActive: true,
        created_at: IST(),
        updated_at: IST(),
      });

      // also update working hours in previous day attendance record based on last activity time
      if (previousDayAttendanceRecord?.id) {
        if (
          previousDayAttendanceRecord.mark_in_time &&
          previousDayAttendanceRecord.last_activity_time
        ) {
          let last_activity_time =
            previousDayAttendanceRecord.last_activity_time;
          let mark_in_time = previousDayAttendanceRecord.mark_in_time;
          let last_activity_time_array = last_activity_time.split(":");
          let mark_in_time_array = mark_in_time.split(":");
          let last_activity_time_in_minutes =
            parseInt(last_activity_time_array[0]) * 60 +
            parseInt(last_activity_time_array[1]);
          let mark_in_time_in_minutes =
            parseInt(mark_in_time_array[0]) * 60 +
            parseInt(mark_in_time_array[1]);
          let working_hours =
            last_activity_time_in_minutes - mark_in_time_in_minutes;
          let working_hours_in_hours = Math.floor(working_hours / 60);
          let working_hours_in_minutes = working_hours % 60;
          let working_hours_string = `${pad(working_hours_in_hours)}:${pad(
            working_hours_in_minutes
          )}`;
          // convert 5:22 to 5.22
          working_hours_in_hours =
            working_hours_in_hours +
            working_hours_in_minutes / 100 +
            working_hours_in_minutes / 10000;

          // status Absent, Half Day, Present based on working hours
          let status = "ABSENT";
          if (working_hours_in_hours < 2) {
            status = "ABSENT";
          } else if (working_hours_in_hours < 6) {
            status = "HALF_DAY";
          } else if (working_hours_in_hours >= 6) {
            status = "PRESENT";
          }

          let overtime_hours_string = "00:00";
          let overtime_hours_in_hours = 0;
          if (working_hours_in_hours > 9) {
            // 8 hours in minutes
            let hours_in_minutes = 9 * 60;
            let overtime_minutes = working_hours - hours_in_minutes;
            overtime_hours_in_hours = Math.floor(overtime_minutes / 60);
            let overtime_hours_in_minutes = overtime_minutes % 60;
            overtime_hours_string = `${pad(overtime_hours_in_hours)}:${pad(
              overtime_hours_in_minutes
            )}`;
          }

          let userlogs = await DB.read(Userlog, {
            user_id: users[j].id,
            date: yesterday,
            is_restricted: true,
            duration: { $gte: 10, $lte: 120 },
          });
          // sum of duration of all user logs
          let wasted_duration = 0;
          for (let i = 0; i < userlogs.length; i++) {
            wasted_duration = wasted_duration + userlogs[i].duration;
          }

          let productive_hours = working_hours - wasted_duration;

          let productive_hours_in_hours = Math.floor(productive_hours / 60);
          let productive_hours_in_minutes = working_hours % 60;
          // producttive hours shoul come in two digits
          let productive_hours_string = `${pad(
            productive_hours_in_hours
          )}:${pad(productive_hours_in_minutes)}`;

          let wasted_hours_in_hours = Math.floor(wasted_duration / 60);
          let wasted_hours_in_minutes = wasted_duration % 60;
          let wasted_hours_string = `${pad(wasted_hours_in_hours)}:${pad(
            wasted_hours_in_minutes
          )}`;

          if (overtime_hours_in_hours >= 5) {
            status = "ABSENT";
            working_hours_string = "00:00";
            wasted_hours_string = "00:00";
            productive_hours_string = "00:00";
            overtime_hours_string = "00:00";
          }

          let updatedData = await DB.update(Attendance, {
            query: { _id: previousDayAttendanceRecord.id },
            data: {
              logout_time: last_activity_time,
              mark_out_time: last_activity_time,
              wasted_hours: wasted_hours_string,
              productive_hours: productive_hours_string,
              overtime_hours: overtime_hours_string,
              status: status,
              working_hours: working_hours_string,
              updated_at: IST(),
            },
          });
        } else {
          let updatedData = await DB.update(Attendance, {
            query: { _id: previousDayAttendanceRecord.id },
            data: {
              logout_time: "00:00",
              mark_out_time: "00:00",
              wasted_hours: "00:00",
              productive_hours: "00:00",
              overtime_hours: "00:00",
              status: "ABSENT",
              working_hours: "00:00",
              updated_at: IST(),
            },
          });
        }
      }
    }

    Response.success(res, {
      data: data,
      message: "Attendance records created successfully",
    });
  } catch (error) {
    next(error);
  }
}

const monthlyAttendanceExcel = async (req, res, next) => {
	try {
		let query = {};
		let sort = { _id: -1 };
		let pagination = {};
		let lastday;
		//? request filters
		if (req.query?.id) query._id = req.query?.id;

		if (req.query?.user_id)
			query.user_id = {
				$in: req.query?.user_id.split(",").map((id) => ObjectId(id)),
			};

		if (req.query?.date) {
			query.date = req.query?.date;

			// get attendance for that month dates between 1  to last date of that month
			let date = new Date(req.query?.date);
			date.setDate(1);

			let currentDate = new Date();

			date = formatDate(date);
			// get last date of january
			let lastDate = new Date(date);
			lastDate.setMonth(lastDate.getMonth() + 1);
			lastDate.setDate(0);
			lastDate.setHours(0, 0, 0, 0);
			if (
				new Date(req.query?.date).getMonth() === currentDate.getMonth() &&
				new Date(req.query?.date).getFullYear() === currentDate.getFullYear()
			) {
				lastDate = currentDate; // Set the last date to the current date
			}

			lastDate = formatDate(lastDate);
			query.date = { $gte: date, $lte: lastDate };
			lastday = lastDate.split("-")[2];
		} else {
			// current date
			let date = new Date();
			date.setHours(0, 0, 0, 0);
			date = formatDate(date);
			query.date = { $gte: date };

			// last date of current month
			let lastDate = new Date(date);
			lastDate.setMonth(lastDate.getMonth() + 1);
			lastDate.setDate(0);
			lastDate.setHours(0, 0, 0, 0);
			lastDate = formatDate(lastDate);
			query.date = { $gte: date, $lte: lastDate };
			lastday = lastDate.split("-")[2];
		}
		// if (req.query?.zone) query.zone = { $in: req.query?.zone.split(",") };
		if (req.query?.location)
			query.location = {
				$in: req.query?.location.split(",").map((id) => ObjectId(id)),
			};

		if (req.query.sort && req.query.orderBy)
			sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

		if (!req.query?.all) query.isActive = true;

		//? pagination
		if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);

		if (req?.query?.page)
			pagination.skip =
				parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

		let data = await DB.aggregation(Attendance, [
			{ $match: query },

			{
				$group: {
					_id: "$user_id",
					attendance: { $push: { date: "$date", status: "$status" } },
					total_present: {
						$sum: { $cond: [{ $eq: ["$status", "PRESENT"] }, 1, 0] },
					},
					total_half_day: {
						$sum: { $cond: [{ $eq: ["$status", "HALF_DAY"] }, 1, 0] },
					},
					total_absent: {
						$sum: { $cond: [{ $eq: ["$status", "ABSENT"] }, 1, 0] },
					},
				},
			},
			{
				$addFields: {
					attendance: {
						$function: {
							body: function (attendance, lastday) {
								let lastDate = lastday;
								let found = false;
								let newAttendence = [];
								for (let i = 1; i <= lastDate; i++) {
									for (let j = 0; j < attendance.length; j++) {
										found = false;
										if (parseInt(attendance[j].date.split("-")[2]) === i) {
											newAttendence.push(attendance[j].status);
											found = true;
											break;
										}
									}
									if (!found) newAttendence.push("ABSENT");
								}

								return newAttendence;
							},
							args: ["$attendance", lastday],
							lang: "js",
						},
					},
				},
			},
			{
				$lookup: {
					from: "users",
					localField: "_id",
					foreignField: "_id",
					as: "user",
				},
			},
			{
				$unwind: {
					path: "$user",
					preserveNullAndEmptyArrays: true,
				},
			},
		]);


		let start = parseInt(query.date.$gte.split("-")[2]);
		let end = parseInt(query.date.$lte.split("-")[2]);

		const currentMonthYear = `${query.date.$lte.split("-")[1]}-${
			query.date.$lte.split("-")[0]
		}`;
		const headers = ["Name"];
		
		for (start; start <= end; start++) {
			headers.push(`${start}-${currentMonthYear}`);
    }
    
    const excelData = data.map((item) => [item.user.name, ...item.attendance]);


		// Create workbook and worksheet
		const workbook = XLSX.utils.book_new();
		const worksheet = XLSX.utils.aoa_to_sheet([headers, ...excelData]);

		XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

		const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

		res.setHeader(
			"Content-Disposition",
			"attachment; filename=attendence_report.xlsx",
		);
		res.setHeader(
			"Content-Type",
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
		);
		res.send(buffer);

	} catch (error) {
		console.log("error in attt  excdc", error);
		next(error);
	}
};

module.exports = {
  create,
  read,
  list_user_attendance,
  update,
  remove,
  createExcel,
  ExcelDownload,
  monthlyAttendanceExcel,
  createBlankAttendanceRecordCron,
  markPunchIn,
  markPunchOut,
  checkAttendance,
  calculateWastedHours,
  monthlyAttendance,
};

// let data = await DB.aggregation(Attendance, [
//   { $match: query },
//   {
//     $group: {
//       _id: "$user_id",
//       total_present: {
//         $sum: { $cond: [{ $eq: ["$status", "PRESENT"] }, 1, 0] },
//       },
//       total_half_day: {
//         $sum: { $cond: [{ $eq: ["$status", "HALF_DAY"] }, 1, 0] },
//       },
//       total_absent: {
//         $sum: { $cond: [{ $eq: ["$status", "ABSENT"] }, 1, 0] },
//       },
//       total_working_hours: { $sum: "$working_hours" },
//       total_wasted_hours: { $sum: "$wasted_hours" },
//       total_productive_hours: { $sum: "$productive_hours" },
//       total_overtime_hours: { $sum: "$overtime_hours" },
//       total_working_days: { $sum: 1 },
//       total_days: { $sum: 1 },
//     },
//   },
//   {
//     $lookup: {
//       from: "users",
//       localField: "_id",
//       foreignField: "_id",
//       as: "user",
//     },
//   },
//   {
//     $unwind: "$user",
//   },
//   {
//     $project: {
//       _id: 1,
//       total_present: 1,
//       total_half_day: 1,
//       total_absent: 1,
//       total_working_hours: 1,
//       total_wasted_hours: 1,
//       total_productive_hours: 1,
//       total_overtime_hours: 1,
//       total_working_days: 1,
//       total_days: 1,
//       name: "$user.name",
//       email: "$user.email",
//       phone: "$user.phone",
//       designation: "$user.designation",
//       department: "$user.department",
//       zone: "$user.zone",
//       location: "$user.location",
//       role: "$user.role",
//     },
//   },
// ]);
