const Response = require("../Helpers/response.helper");
const { IST } = require("../Helpers/dateTime.helper");

const { generateCustomError } = require("../Helpers/error.helper");
const AuthHelper = require("../Helpers/auth.helper");
const DB = require("../Helpers/crud.helper");

const User = require("../Database/Models/user.model");
const Role = require("../Database/Models/role.model");
const Orders = require("../Database/Models/indent.model");
const Vendor = require("../Database/Models/vendor.model");

const { default: axios } = require("axios");

const {
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET,
  ACCESS_TOKEN_EXPIRY,
  REFRESH_TOKEN_EXPIRY,
  APP_NAME,
} = process.env;

/**
 * @description Add Orders to DB model named orders
 * @params data {Object}
 * @returns Success/Failure of data
 */

async function serverOrder(req, res, next) {
  try {
    var order_status_arr = [
      "ORDER CONFIRMED",
      "SHIPPED",
      "OUT FOR DELIVERY",
      "DELIVERED",
    ];
    //checking if order number already exists in DB
    await DB.isUnique(Orders, { order_no: req.body.order_no });
    //creating order
    let createdOrder = await DB.create(Orders, {
      order_no: req.body.order_no || req.body.order_id,
      order_status: req.body.order_status,
      order_name: req.body.order_name,
    });
    //array conversion
    if (!createdOrder instanceof Array) createdOrder = [{ ...createdOrder }];
    //CHANGING ORDER STATUS
    if (order_status_arr.includes(createdOrder[0].order_status)) {
      let order_status_index = order_status_arr.indexOf(
        createdOrder[0].order_status
      );
      await DB.update(Orders, {
        query: { _id: createdOrder[0]._id },
        data: { order_status: order_status_arr[order_status_index + 1] },
      });
      let updatedOrders = await DB.readOne(Orders, {
        _id: createdOrder[0]._id,
      });
      //sending response to server updated status
      let status = JSON.stringify(
        "Updated Order Status " + updatedOrders.order_status
      );
      axios.post("http://localhost:8000/updateddata", status);
    }
  } catch (error) {
    next(error);
  }
}
/**
 * @description Tries to register the user with provided body
 * @params data {Object}
 * @returns Express res object with the success/failure and data
 */
async function register(req, res, next) {
  try {

    // unique email check
    await DB.isUnique(
      User,
      { email: req.body.email },
      `email ${req.body.email}`
    );
    await DB.isUnique(
      User,
      { phone: req.body.phone },
      `phone number ${req.body.phone}`
    );

    // TODO: make sure to set role as VENDOR if it is not ADMIN
    let role;
    let roleName;
    if (req.body?.role) {
      role = await DB.read(Role, { _id: req.body?.role });
      roleName = role[0].role;
      role = role[0].id;
    } else {
      role = await DB.read(Role, { role: "OPERATION" });
      roleName = role[0].role;
      role = role[0].id;
    }

    // hash password
    const passwordHash = await AuthHelper.generateHash(req.body.password);

    //generating api key for WEB_SERVICE not for normal user
    if (roleName === "WEB_SERVICE") {
      req.body.api_key = await AuthHelper.generateAPI(req.body.username);
    }

    // create user
    let createdUser = await DB.create(User, {
      name: req.body?.name || req.body?.username || null,
      email: req.body?.email || null,
      phone: req.body?.phone || null,
      password: passwordHash,
      device_token: req.body.device_token || null,
      role,
      zone: req.body?.zone || null,
      department: req.body?.department || null,
      locations: req.body?.locations || null,
      restricted_access: req.body?.restricted_access || null,
      employee_code: req.body?.employee_code || null,
      clients: req.body?.clients || null,
      api_key: req.body?.api_key || null,
      created_at: IST(),
      updated_at: IST(),
    });

    //array conversion if not an array
    if (!(createdUser instanceof Array)) createdUser = [{ ...createdUser }];

    // access token
    const accessToken = await AuthHelper.generateToken(
      {
        id: createdUser[0].id,
        role: createdUser[0].role,
        activeStatus: createdUser[0].activeStatus,
      },
      ACCESS_TOKEN_EXPIRY,
      ACCESS_TOKEN_SECRET
    );

    // refresh token
    const refreshToken = await AuthHelper.generateToken(
      {
        id: createdUser[0].id,
        role: createdUser[0].role,
        activeStatus: createdUser[0].activeStatus,
      },
      REFRESH_TOKEN_EXPIRY,
      REFRESH_TOKEN_SECRET
    );

    //setting http-only cookie on frontend
    res.cookie(APP_NAME, JSON.stringify({ refreshToken }), {
      secure: true,
      httpOnly: true,
      expires: IST("date", 30, "days"),
    });
    Response.success(res, {
      data: {
        accessToken: accessToken,
        refreshToken: refreshToken,
        name: createdUser[0].name,
        email: createdUser[0].email || null,
        phone: createdUser[0].phone || null,
        id: createdUser[0].id,
      },
    });

    await DB.update(User, {
      query: { _id: createdUser[0].id },
      data: {
        activeStatus: true,
        refresh_token: refreshToken,
        updated_at: IST("database"),
      },
    });
  } catch (error) {
    next(error);
  }
}

const holisolUserLogin = (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      const user = await DB.population(User, {
        queryString: query,
        popString: "role",
        popExclude: { updated_at: 0, role_active: 0, __v: 0, created_at: 0 },
      });
      resolve(user);
    } catch (error) {
      reject(error);
    }
  });
};

const vendorUserLogin = (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      let newQuery = {};
      if (query?._id) newQuery = query;
      if (query?.email) newQuery.primary_email = query.email;
      if (query?.phone) newQuery.primary_phone = query.phone;

      const user = await DB.population(Vendor, {
        queryString: newQuery,
        popString: "role",
        popExclude: { updated_at: 0, role_active: 0, __v: 0, created_at: 0 },
      });
      resolve(user);
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * @description Tries to login the user with provided body
 * @param req {object} Express req object
 * @param res {object} Express res object
 * @returns Express res object with the success/failure and data
 */
const login = async (req, res, next) => {
  try {
    let query = {};

    if (req.body?.email) query.email = req.body.email;
    else if (req.body?.phone) query.email = req.body.phone;
    else
      await generateCustomError(
        "BAD REQUEST",
        "bad_request",
        400,
        "clientError"
      );

    let user = await holisolUserLogin(query);
    if (!user.length) user = await vendorUserLogin(query);

    if (!user.length)
      await generateCustomError(
        "Please register and try again !",
        "user_not_found",
        401,
        "clientUnautorized"
      );

    if ("is_deleted" in user[0] && user[0]?.is_deleted)
      await generateCustomError(
        "Your account is blocked ! please contact holisol admin",
        "account_blocked",
        401,
        "clientUnautorized"
      );
    if ("finance_validation" in user[0] && !user[0]?.finance_validation)
      await generateCustomError(
        "Your registration request is pending ! please try again after some time",
        "account_blocked",
        403,
        "clientUnautorized"
      );

    await AuthHelper.compareHash(req.body.password, user[0].password);

    if ("password" in user[0]) delete user[0].password;
    if ("is_deleted" in user[0]) delete user[0].is_deleted;
    if ("refresh_token" in user[0]) delete user[0].refresh_token;

    const accessToken = await AuthHelper.generateToken(
      {
        role: user[0].role.id,
        id: user[0].id,
        device_token: req.body?.device_token,
      },
      ACCESS_TOKEN_EXPIRY,
      ACCESS_TOKEN_SECRET
    );

    // eslint-disable-next-line max-len
    const refreshToken = await AuthHelper.generateToken(
      {
        role: user[0].role.id,
        id: user[0].id,
        device_token: req.body?.device_token,
      },
      REFRESH_TOKEN_EXPIRY,
      REFRESH_TOKEN_SECRET
    );

    res.cookie(APP_NAME, JSON.stringify({ refreshToken }), {
      secure: true,
      httpOnly: true,
      expires: IST("date", 7, "days"),
      sameSite: "none",
    });

    Response.success(res, {
      data: {
        user: { ...user[0] },
        accessToken: accessToken,
        refresh_token: refreshToken,
        device_token: req.body.device_token,
        date: IST(),
      },
    });

    await DB.update(User, {
      query: { _id: user[0].id },
      data: {
        device_token: req.body.device_token,
        refresh_token: refreshToken,
        updated_at: IST("database"),
      },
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
const getUser = async (req, res, next) => {
  try {
    const user = await DB.population(User, {
      queryString: { _id: req.auth.user_id },
      popString: "role",
      queryExclude: {
        password: 0,
        is_deleted: 0,
        refresh_token: 0,
        created_at: 0,
      },
      popExclude: {
        updated_at: 0,
        role_active: 0,
        __v: 0,
        created_at: 0,
      },
    });
    if (!user.length)
      await generateCustomError(
        "Please register and try again !",
        "user_not_found",
        401,
        "clientUnautorized"
      );
    if (user[0]?.is_deleted)
      await generateCustomError(
        "Account Blocked !",
        "account_blocked",
        401,
        "clientUnautorized"
      );

    Response.success(res, {
      data: {
        user: user[0],
        date: IST(),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @description Tries to login the user with provided body
 * @param req {object} Express req object
 * @param res {object} Express res object
 * @returns Express res object with the success/failure and generated token
 */
const generateTokens = async (req, res, next) => {
  try {
    let token = JSON.parse(req.cookies[APP_NAME]);
    token = token?.refreshToken;
    if (!token)
      await generateCustomError(
        "BAD REQUEST",
        "bad_request",
        400,
        "clientError"
      );
    const verify = await AuthHelper.verifyToken(token, REFRESH_TOKEN_SECRET);
    const user = await holisolUserLogin({ _id: verify?.id });
    if (!user.length) user = await vendorUserLogin({ _id: verify?.id });

    if (!user.length)
      await generateCustomError(
        "Please register and try again !",
        "user_not_found",
        401,
        "clientUnautorized"
      );

    if ("is_deleted" in user[0] && user[0]?.is_deleted)
      await generateCustomError(
        "Your account is blocked ! please contact holisol admin",
        "account_blocked",
        401,
        "clientUnautorized"
      );
    if ("finance_validation" in user[0] && !user[0]?.finance_validation)
      await generateCustomError(
        "Your registration request is pending ! please try again after some time",
        "account_blocked",
        403,
        "clientUnautorized"
      );

    const accessToken = await AuthHelper.generateToken(
      {
        role: user[0].role.id,
        id: user[0].id,
        device_token: req.body?.device_token,
      },
      ACCESS_TOKEN_EXPIRY,
      ACCESS_TOKEN_SECRET
    );
    return Response.success(res, { data: { accessToken } });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      error.resHeader = "AccessTokenExpired";
      error.resStatus = 401;
    }
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const { user_id } = req.auth;
    await DB.update(User, {
      query: { _id: user_id },
      data: {
        refresh_token: "",
        device_token: "",
        active_status: false,
        updated_at: IST("database"),
      },
    });
    res.clearCookie(APP_NAME);
    return Response.success(res, { message: "user logged out !" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  serverOrder,
  register,
  login,
  logout,
  generateTokens,
  getUser,
};
