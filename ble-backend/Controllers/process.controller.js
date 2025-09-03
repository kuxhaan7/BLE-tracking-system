const DB = require("../Helpers/crud.helper");
const Process = require("../Database/Models/process.model");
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
      message: "Process created successfully !",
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
    // console.log("proj---- ", req.body);
    // get latest name from db
    let latest = await DB.readOne(Process, {}, "name");
    // console.log("latest", latest);
    //reomve FCV- from name
    latest = latest ? parseInt(latest.name.split("-")[1]) : 0;
    // console.log("latest2", latest);
    // increment name
    let name = latest ? latest + 1 : 1;
    // console.log("name", name);
    // pad name with 0's
    name = name.toString().padStart(4, "0");
    // console.log("name2", name);
    // set name incrementing value like FCV-0001
    name = "FCV-" + name;

    query = {};
    query.client = req.body.client;
    query.costcenter = req.body.costcenter;
    query.brand = req.body.brand;
    query.zone = req.body.zone;
    query.businessType = req.body.businessType;
    query.date = req.body.date;

    let qarr = await DB.read(Process, query);

    // console.log("this isexisting", qarr);
    if (qarr.length === 0) {
      let data = await DB.create(Process, {
        name: name,
        client: req.body.client,
        brand: req.body.brand,
        costcenter: req.body.costcenter,
        zone: req.body.zone,
        businessType: req.body.businessType,

        date: req.body.date,
        projectedInward: req.body.projectedInward,
        projectedOutward: req.body.projectedOutward,
        projectedReturn: req.body.projectedReturn,
        projectedVas: req.body.projectedVas,

        projectedMpInward: req.body.projectedMpInward,
        projectedMpOutward: req.body.projectedMpOutward,
        projectedMpReturn: req.body.projectedMpReturn,
        projectedMpVas: req.body.projectedMpVas,
        projectedMpTotal: req.body.projectedMpTotal,
        createdBy: req.body.createdBy,
        completed: false,
        isActive: true,
        created_at: IST(),
        updated_at: IST(),
      });
      Response.success(res, {
        data: data[0],
        message: "Process created successfully",
      });
    } else {
      Response.error(res, {
        data: "",
        message: "Process Already Exists",
      });
    }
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

    if (req.query?.date) query.date = req.query?.date;

    if (req.query?.client) query.client = { $in: req.query?.client.split(",") };
    if (req.query?.zone) query.zone = { $in: req.query?.zone.split(",") };
    if (req.query?.costcenter)
      query.costcenter = { $in: req.query?.costcenter.split(",") };
    if (req.query?.brand) query.brand = { $in: req.query?.brand.split(",") };

    if (req?.query?.businessType)
      query.businessType = { $in: req.query?.businessType.split(",") };
    if (req.query.sort && req.query.orderBy)
      sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

    if (!req.query?.all) query.isActive = true;
    // console.log("query", req.query?.type);
    // type == process then only show process where completed is false
    if (req.query?.type === "process") query.completed = false;

    //? pagination
    if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);

    if (req?.query?.page)
      pagination.skip =
        parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

    const count = await DB.getCount(Process, query);

    let data = await DB.population(
      Process,
      {
        queryString: query,
        sort,
        popString: "client costcenter zone brand createdBy",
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

    let data = { ...req.body };

    if ("isActive" in req.body) data.isActive = req.body.isActive;

    data.updated_at = IST();

    await DB.update(Process, { query: { _id: req.params.id }, data });
    return Response.success(res, {
      data: { updated: true },
      message: "Process updated !",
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
    await DB.remove(Process, { _id: req.params.id, is_deleted: true });
    return Response.success(res, {
      data: [],
      message: "Process removed !",
    });
  } catch (error) {
    next(error);
  }
};

async function ExcelDownload(req, res) {
  let query = {};

  if (req.query?.id) query._id = req.query?.id;

  if (req.query?.client) query.client = { $in: req.query?.client.split(",") };
  if (req.query?.zone) query.zone = { $in: req.query?.zone.split(",") };
  if (req.query?.costcenter)
    query.costcenter = { $in: req.query?.costcenter.split(",") };
  if (req.query?.brand) query.brand = { $in: req.query?.brand.split(",") };

  if (req?.query?.businessType)
    query.businessType = { $in: req.query?.businessType.split(",") };

  if (!req.query?.all) query.isActive = true;
  // console.log("query", req.query?.type);
  // type == process then only show process where completed is false
  // if (req.query?.type === "process") query.completed = false;

  let data = await DB.population(Process, {
    queryString: query,

    popString: "client costcenter zone brand createdBy",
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
  // convert data to array
  data = data.map((item) => {
    // format item.date to dd/mm/yyyy and return  item
    item.date = new Date(item.date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    return [
      item.name,
      item.zone.name,
      item.costcenter.name,
      item.businessType,
      item.client.name,
      item.brand.name,
      item.date,
      item.projectedInward,
      item.projectedOutward,
      item.projectedReturn,
      item.projectedVas,
      item.projectedMpInward,
      item.projectedMpOutward,
      item.projectedMpReturn,
      item.projectedMpVas,
      item.projectedMpTotal,
      item.receivedInward,
      item.receivedOutward,
      item.receivedReturn,
      item.receivedVas,
      item.processedInward,
      item.processedOutward,
      item.processedReturn,
      item.processedVas,
      item.actualMpInward,
      item.actualMpOutward,
      item.actualMpReturn,
      item.actualMpVas,
      item.actualMpTotal,
      item.summaryInwardReceivedProjection,
      item.summaryInwardProcessedReceived,
      item.summaryOutwardReceivedProjection,
      item.summaryOutwardProcessedReceived,
      item.summaryReturnReceivedProjection,
      item.summaryReturnProcessedReceived,
      item.summaryVasReceivedProjection,
      item.summaryVasProcessedReceived,
      item.summaryMpActualProjected,
      item.createdBy?.name,
    ];
  });

  // console.log(data);
  const workbook = XLSX.utils.book_new();

  const worksheet = XLSX.utils.aoa_to_sheet([
    [
      "Projection Name",
      "Region",
      "Cost Center",
      "Business Type",
      "Client",
      "Brand",
      "Date",
      "Projected Inward",
      "Projected Outward",
      "Projected Return",
      "Projected VAS",
      "Projected MP Inward",
      "Projected MP Outward",
      "Projected MP Return",
      "Projected MP VAS",
      "Projected MP Total",
      "Received Inward",
      "Received Outward",
      "Received Return",
      "Received VAS",
      "Processed Inward",
      "Processed Outward",
      "Processed Return",
      "Processed VAS",
      "Actual MP Inward",
      "Actual MP Outward",
      "Actual MP Return",
      "Actual MP VAS",
      "Actual MP Total",
      "Summary Inward Received Projection",
      "Summary Inward Processed Received",
      "Summary Outward Received Projection",
      "Summary Outward Processed Received",
      "Summary Return Received Projection",
      "Summary Return Processed Received",
      "Summary VAS Received Projection",
      "Summary VAS Processed Received",
      "Summary MP Actual Projected",
      "Created By",
    ],
    ...data,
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
