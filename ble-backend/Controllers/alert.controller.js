const DB = require("../Helpers/crud.helper");
const Alert = require("../Database/Models/alert.model");
const Alertcategory = require("../Database/Models/alertcategory.model");
const Alertrecepient = require("../Database/Models/alertrecepient.model");
const XLSX = require("xlsx");
const Response = require("../Helpers/response.helper");
const { IST } = require("../Helpers/dateTime.helper");
const { generateCustomError } = require("../Helpers/error.helper");
const { transporter } = require("../Helpers/transport.helper");

const csv = require("csvtojson");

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
      message: "Alert created successfully !",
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

    await DB.isUnique(Alert, { name: req.body.name }, "Alert");
    let data = await DB.create(Alert, {
      name: req.body.name,
      push_notification: req.body.push_notification,
      email_notification: req.body.email_notification,
      sms_notification: req.body.sms_notification,
      alertcategory: req.body.alertcategory,
      isActive: true,
      created_at: IST(),
      updated_at: IST(),
    });
    Response.success(res, {
      data: data[0],
      message: "Alert created successfully",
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
async function createcategory(req, res, next) {
  try {

    await DB.isUnique(Alertcategory, { name: req.body.name }, "Alertcategory");
    let data = await DB.create(Alertcategory, {
      name: req.body.name,

      isActive: true,
      created_at: IST(),
      updated_at: IST(),
    });
    Response.success(res, {
      data: data[0],
      message: "Alert Category created successfully",
    });
  } catch (error) {
    next(error);
  }
}

async function createrecepient(req, res, next) {
  try {

    await DB.isUnique(
      Alertrecepient,
      { email: req.body.email },
      "Alertrecepient"
    );
    let data = await DB.create(Alertrecepient, {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      email_notification: req.body.email_notification,
      sms_notification: req.body.sms_notification,

      isActive: true,
      created_at: IST(),
      updated_at: IST(),
    });
    Response.success(res, {
      data: data[0],
      message: "Alert recepient created successfully",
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

    if (req.query?.client) query.client = { $in: req.query?.client.split(",") };

    if (req.query.sort && req.query.orderBy)
      sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

    if (!req.query?.all) query.isActive = true;

    //? pagination
    if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);

    if (req?.query?.page)
      pagination.skip =
        parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

    let data = await DB.population(
      Alert,
      {
        queryString: query,
        sort,
        popString: "alertcategory",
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
 * @returns { Response instance with user data / error }
 */
const readcategory = async (req, res, next) => {
  try {
    //console.log(req.query.client);

    let query = {};
    let sort = { _id: -1 };
    let pagination = {};

    //? request filters
    if (req.query?.id) query._id = req.query?.id;

    if (req.query?.client) query.client = { $in: req.query?.client.split(",") };

    if (req.query.sort && req.query.orderBy)
      sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

    if (!req.query?.all) query.isActive = true;

    //? pagination
    if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);

    if (req?.query?.page)
      pagination.skip =
        parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

    let data = await DB.read(
      Alertcategory,
      query,

      pagination,
      {},
      sort
    );

    Response.success(res, {
      data: { data },
      message: "data sent !",
    });
  } catch (error) {
    next(error);
  }
};

const readrecepient = async (req, res, next) => {
  try {
    //console.log(req.query.client);

    let query = {};
    let sort = { _id: -1 };
    let pagination = {};

    //? request filters
    if (req.query?.id) query._id = req.query?.id;

    if (req.query?.client) query.client = { $in: req.query?.client.split(",") };

    if (req.query.sort && req.query.orderBy)
      sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

    if (!req.query?.all) query.isActive = true;

    //? pagination
    if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);

    if (req?.query?.page)
      pagination.skip =
        parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

    let data = await DB.read(Alertrecepient, query, pagination, {}, sort);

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

    if (!req.params.id)
      generateCustomError("Invalid data !", "BAD_REQUEST", 400, "clientError");

    let data = {};
    if (req.body.name) data.name = req.body.name;
    if (req.body.push_notification)
      data.push_notification = req.body.push_notification;
    if (req.body.email_notification)
      data.email_notification = req.body.email_notification;
    if (req.body.sms_notification)
      data.sms_notification = req.body.sms_notification;
    if (req.body.alertcategory) data.alertcategory = req.body.alertcategory;

    if ("isActive" in req.body) data.isActive = req.body.isActive;

    data.updated_at = IST();

    await DB.update(Alert, { query: { _id: req.params.id }, data });
    return Response.success(res, {
      data: { updated: true },
      message: "Alert updated !",
    });
  } catch (error) {
    next(error);
  }
};

const updatealertcategory = async (req, res, next) => {
  try {

    if (!req.params.id)
      generateCustomError("Invalid data !", "BAD_REQUEST", 400, "clientError");

    let data = {};
    if (req.body.name) data.name = req.body.name;

    if ("isActive" in req.body) data.isActive = req.body.isActive;

    data.updated_at = IST();

    await DB.update(Alertcategory, { query: { _id: req.params.id }, data });
    return Response.success(res, {
      data: { updated: true },
      message: "Alert Category updated !",
    });
  } catch (error) {
    next(error);
  }
};
const updatealertrecepient = async (req, res, next) => {
  try {
    if (!req.params.id)
      generateCustomError("Invalid data !", "BAD_REQUEST", 400, "clientError");

    let data = {};
    if (req.body.name) data.user_id = req.body.name;
    if (req.body.email) data.email = req.body.email;
    if (req.body.phone) data.phone = req.body.phone;

    if (req.body.email_notification)
      data.email_notification = req.body.email_notification;
    if (req.body.sms_notification)
      data.sms_notification = req.body.sms_notification;

    if ("isActive" in req.body) data.isActive = req.body.isActive;

    data.updated_at = IST();

    await DB.update(Alertrecepient, { query: { _id: req.params.id }, data });
    return Response.success(res, {
      data: { updated: true },
      message: "Alert Recepient updated !",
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
    await DB.remove(Alert, { _id: req.params.id, is_deleted: true });
    return Response.success(res, {
      data: [],
      message: "Alert removed !",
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

const sendMail = (recepient, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      let html = await ejs.renderFile(
        pathModule.join(__dirname, "../Template/email/bid.accepted.ejs"),
        data
      );
      let transport = await transporter.sendMail({
        to: recepient,
        subject: "Breach detected !",
        html,
      });

      resolve(transport);
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  create,
  createcategory,
  createrecepient,
  read,
  update,
  updatealertcategory,
  updatealertrecepient,
  remove,
  createExcel,
  ExcelDownload,
  readcategory,
  readrecepient,
};
