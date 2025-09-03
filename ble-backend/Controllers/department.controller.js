const DB = require("../Helpers/crud.helper");
const User = require("../Database/Models/user.model");
const Department = require("../Database/Models/department.model");
const XLSX = require("xlsx");
const Response = require("../Helpers/response.helper");
const { IST } = require("../Helpers/dateTime.helper");
const { generateCustomError } = require("../Helpers/error.helper");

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
      message: "department created successfully !",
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
 * @returns { Response instance with department data / error }
 */
async function create(req, res, next) {
  try {
    await DB.isUnique(Department, { name: req.body.name }, "Department");
    let data = await DB.create(Department, {
      name: req.body.name,
      isActive: true,
      created_at: IST(),
      updated_at: IST(),
    });
    Response.success(res, {
      data: data[0],
      message: "Department created successfully",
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
    // console.log("req.auth.role.name", req.auth.role.name);
    let query = {};
    let sort = { _id: -1 };
    let pagination = {};

    //? request filters
    if (req.query?.id) query._id = { $in: req.query?.id.split(",") };

    if (req.query?.country_id) query.country = req.query?.country_id;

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
      query._id = { $in: user.department };
      // get oply records with Employee role
    }

    const data = await DB.read(
      Department,
      query,
      pagination,
      {
        created_at: 0,
        updated_at: 0,
        __v: 0,
      },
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

    // console.log(req.body.isActive);
    if ("isActive" in req.body) data.isActive = req.body.isActive;

    data.updated_at = IST();

    await DB.update(Department, { query: { _id: req.params.id }, data });
    return Response.success(res, {
      data: { updated: true },
      message: "Department updated !",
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
    await DB.remove(Department, { _id: req.params.id, is_deleted: true });
    return Response.success(res, {
      data: [],
      message: "department removed !",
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
module.exports = {
  create,
  read,
  update,
  remove,
  createExcel,
  ExcelDownload,
};
