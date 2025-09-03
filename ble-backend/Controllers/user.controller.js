const User = require("../Database/Models/user.model");
const Role = require("../Database/Models/role.model");
const DB = require("../Helpers/crud.helper");
const Response = require("../Helpers/response.helper");
const { generateCustomError } = require("../Helpers/error.helper");
const AuthHelper = require("../Helpers/auth.helper");
const { lookup } = require("../Helpers/request.helper");

async function getUsers(req, res, next) {
  try {
    let query = {};
    let pagination = {};
    let sort = { is_deleted: -1 };
    if (req?.query?.get && req?.query?.get === "all") query = {};

    if (req?.query?.get && req?.query?.get === "deleted")
      query = { is_deleted: true };

    if (req?.query?.get && req?.query?.get === "active")
      query = { is_deleted: false };

    if (req?.query?.name)
      query.name = { $regex: new RegExp(`.*${req?.query?.name}.*`, "i") };

    if (req?.query?.email)
      query.email = { $regex: new RegExp(`.*${req?.query?.email}.*`, "i") };

    if (req?.query?.phone) query.phone = req?.query?.phone;

    if (req?.query?.start_date)
      query.created_at = { $gte: new Date(req?.query.start_date) };

    if (req?.query?.end_date)
      query.created_at = { $lte: new Date(req?.query.end_date) };

    if (req?.query?.start_date && req?.query?.end_date)
      query.created_at = {
        $and: [
          { $gte: new Date(req?.query.start_date) },
          { $lte: new Date(req?.query.end_date) },
        ],
      };

    if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);

    if (req?.query?.page)
      pagination.skip =
        parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

    if (req?.query?.role_id) query.role = req?.query?.role_id;

    if (req.query.sort && req.query.orderBy)
      sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

    if (req.auth.role.name == "MANAGER") {
      //get user location array
      let user = await DB.readOne(User, { _id: req.auth.user_id });

      query.locations = { $in: user.locations };
      // get oply records with Employee role
      let role = await DB.readOne(Role, {
        role: "EMPLOYEE",
      });

      query.role = role.id;
    }
    if (req?.query?.locations)
      query.locations = { $in: req.query?.locations.split(",") };

    let count = await DB.getCount(User, query);

    // let pipeData = await DB.aggregation(User, [
    //         {
    //             $match: query
    //         },
    //         {
    //             $addFields: {
    //                 id: "$_id"
    //             }
    //         },
    //         {
    //             $project: {
    //                 _id: 0,
    //                 __v: 0,
    //                 password: 0,
    //                 email_validated: 0,
    //                 device_token: 0,
    //                 api_key: 0,
    //                 refresh_token: 0
    //             }
    //         },
    //         {
    //             $lookup: {
    //                 from: "roles",
    //                 localField: "role",
    //                 foreignField: "_id",
    //                 as: "role"
    //             }
    //         },
    //         {
    //             $unwind: "role"
    //         },
    //         {
    //             $addFields: {
    //                 "role.id": "$role._id"
    //             }
    //         },
    //         {
    //             $project: {
    //                 "role._id": 0,
    //                 "role.__v": 0
    //             }
    //         },
    //         {
    //             $lookup: {
    //                 from: "hubs",
    //                 localField: "hub",
    //                 foreignField: "_id",
    //                 as: "hub"
    //             }
    //         },
    //         {
    //             $addFields: {
    //                 "hub.id": "$hub._id"
    //             }
    //         },
    //         {
    //             $project: {
    //                 "hub._id": 0,
    //                 "hub.__v": 0
    //             }
    //         }
    //     ]
    // );

    let data = await DB.population(
      User,
      {
        queryString: query,
        sort,
        popString: "role zone locations clients department restricted_access",
        queryExclude: {
          password: 0,
          refresh_token: 0,
          created_at: 0,
        },
        popExclude: {
          updated_at: 0,
          role_active: 0,
          __v: 0,
          created_at: 0,
        },
      },
      pagination
    );
    // console.log("data res ------ ", data);
    Response.success(res, {
      count,
      data: {
        data,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    // console.log("req.body", req.body);
    if (!req.params.id)
      await generateCustomError(
        "Invalid data !",
        "BAD_REQUEST",
        400,
        "clientError"
      );

    if (req.body?.password) {
      req.body.password = await AuthHelper.generateHash(req.body.password);
    } else if (req.body?.password == "" || req.body?.password == null)
      delete req.body?.password;

    let data = await DB.update(User, {
      query: { _id: req.params.id },
      data: { ...req.body },
    });
    Response.success(res, {
      data: {
        data,
      },
      message: "user updated successfully !",
    });
  } catch (error) {
    console.log('error u u ', error);
    next(error);
  }
}

const holibookUser = async (req, res, next) => {
  try {
    const data = await lookup({
      host: `holibook.holisollogistics.com`,
      endpoint: "/api/userslist",
      method: "POST",
      headers: {
        Authorization:
          "Basic " +
          Buffer.from(
            `${process.env.HOLIBOOK_USERNAME}:${process.env.HOLIBOOK_PASSWORD}`
          ).toString("base64"),
      },
    });

    Response.success(res, {
      data: data.data,
      count: data.data.length,
      message: "data sent !",
    });
  } catch (error) {
    next(error);
  }
};
module.exports = {
  getUsers,
  update,
  holibookUser,
};
