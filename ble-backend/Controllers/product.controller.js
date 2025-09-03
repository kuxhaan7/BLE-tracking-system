const DB = require("../Helpers/crud.helper");
const User = require("../Database/Models/user.model");
const Bletag = require("../Database/Models/bletag.model");
const Product = require("../Database/Models/product.model");

const XLSX = require("xlsx");
const Response = require("../Helpers/response.helper");
const { IST } = require("../Helpers/dateTime.helper");
const { generateCustomError } = require("../Helpers/error.helper");

const csv = require("csvtojson");
const { request } = require("express");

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
      message: "Product created successfully !",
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
 * @returns { Response instance with Product data / error }
 */
async function create(req, res, next) {
  try {
    // console.log(req.body);
    await DB.isUnique(Product, { sku: req.body.sku }, "Product");
    // await DB.isUnique(Product, { name: req.body.name }, "Product");
    // 659b8d06464c96cfb04e99cd
    // check if bletag exists in same location and is in available status
    let bletag = await DB.readOne(Bletag, {
      name: req.body.bletag,
      location: req.body.location,
      status: "AVAILABLE",
    });

    // console.log(bletag);
    if (!bletag)
      Response.validationError(res, {
        data: [],
        message: "Validation Failures, Please try again.",
      });

    //create product

    let data = await DB.create(Product, {
      name: req.body.name,
      location: req.body.location,
      sku: req.body.sku,
      bletag: bletag.id,
      status: "AVAILABLE",
      isActive: true,
      created_at: IST(),
      updated_at: IST(),
    });

    //update bletag status to assigned and tag category to product
    await DB.update(Bletag, {
      query: { _id: bletag.id },
      data: {
        status: "ASSIGNED",
        product_id: data.id,
        tag_category: "product",
      },
    });

    Response.success(res, {
      data: data,
      message: "Product created successfully",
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
    if (req.query?.bletag)
      query.bletag = { $in: req.bletag?.location.split(",") };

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
      Product,
      {
        queryString: query,
        sort,
        popString: "location bletag",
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
    // console.log("product ", req.query);
    if (!req.params.id)
      generateCustomError("Invalid data !", "BAD_REQUEST", 400, "clientError");

    let data = {};
    if (req.body.name) data.name = req.body.name;
    if (req.body.location) data.location = req.body.location;
    if (req.body.sku) data.sku = req.body.sku;

    // console.log(req.body.isActive);
    if ("isActive" in req.body) data.isActive = req.body.isActive;
    if ("isActive" in req.query) data.isActive = req.query.isActive;

    if (data.isActive == "false" || data.isActive == false) {
      // console.log("product sold");
      // get bletag id
      let product = await DB.readOne(Product, { _id: req.params.id });
      //update bletag status to available and tag category to product
      await DB.update(Bletag, {
        query: { _id: product.bletag },
        data: {
          status: "AVAILABLE",
          product_id: null,
          tag_category: "open",
        },
      });
      data.status = "SOLD";
      data.bletag = null;
    }

    if (req.body.status) data.status = req.body.status;

    data.updated_at = IST();

    await DB.update(Product, { query: { _id: req.params.id }, data });
    return Response.success(res, {
      data: { updated: true },
      message: "Product updated !",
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
    await DB.remove(Product, { _id: req.params.id, is_deleted: true });
    return Response.success(res, {
      data: [],
      message: "Product removed !",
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

const list_products = async (req, res, next) => {
  try {
    // console.log(req.body);

    let query = {};
    let sort = { _id: -1 };
    let pagination = {};

    //? request filters
    if (req.body?.id) query._id = req.body?.id;

    if (req.body?.location) query.location = req.body?.location;
    if (req.body?.status) query.status = req.body?.status;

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

    // if month is passed in body then get attendance for that month in format yyyy-mm-dd

    query.isActive = true;

    //query.date to be greater than or equal to first day of current month

    // console.log("query", query);
    const count = await DB.getCount(Product, query);

    let data = await DB.population(
      Product,
      {
        queryString: query,
        sort,
        popString: "location bletag",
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

module.exports = {
  create,
  read,
  update,
  remove,
  createExcel,
  ExcelDownload,
  list_products,
};
