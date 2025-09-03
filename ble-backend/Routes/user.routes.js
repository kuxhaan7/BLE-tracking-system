const express = require("express");
const UserController = require("../Controllers/user.controller");
const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");

const router = express.Router();

router
  .get(
    "/",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "MANAGER", "DEVELOPER"]),
    UserController.getUsers
  )
  .get("/holibook", UserController.holibookUser)
  .put(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "MANAGER", "DEVELOPER"]),
    UserController.update
  );

module.exports = router;
