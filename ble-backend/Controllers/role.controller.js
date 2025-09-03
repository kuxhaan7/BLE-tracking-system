const Role = require("../Database/Models/role.model");
const Response = require("../Helpers/response.helper");
const Logger = require("../Helpers/logger");
const DateTime = require("../Helpers/dateTime.helper");
const DB = require("../Helpers/crud.helper");
const { generateCustomError } = require("../Helpers/error.helper");

const createRole = async (req, res, next) => {
  try {
    //? unique check
    await DB.isUnique(Role, { role: req.body.role });

    const data = {
      role: req.body.role,
      created_at: DateTime.IST("database"),
      updated_at: DateTime.IST("database"),
    };

    //? creating data
    await DB.create(Role, data);
    return Response.success(res, { data });
  } catch (error) {
    next(error);
  }
};

const readRoles = async (req, res, next) => {
  try {
    let query = {},
      roles;
    const acceptedRoles = ["ADMIN", "MANAGER", "SUPER_ADMIN"];
    if (req.auth.role.name === "DEVELOPER") query = {};
    if (req.auth.role.name === "MANAGER") query = { role: "EMPLOYEE" };
    else if (acceptedRoles.includes(req.auth.role.name)) {
      let role = await DB.read(Role, { _id: req.auth.role.id });
      query = { priority: { $gte: role[0].priority } };
    }

    roles = await DB.read(Role, query);

    return Response.success(res, {
      data: { roles },
      count: roles.length,
    });
  } catch (error) {
    next(error);
  }
};

const readRolesById = async (req, res, next) => {
  try {
    let roles = await DB.readOne(Role, { _id: req.params.id });
    return Response.success(res, {
      data: { ...roles },
      count: roles.length,
    });
  } catch (error) {
    next(error);
  }
};

const removeRole = async (req, res, next) => {
  try {
    if (!req.params.id) {
      let err = new Error("Invalid data !");
      err.name = "bad_request";
      throw err;
    }
    await DB.remove(Role, { _id: req.params.id });
    return Response.success(res, {
      data: [],
      message: "role removed !",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRole,
  readRoles,
  readRolesById,
  removeRole,
};
