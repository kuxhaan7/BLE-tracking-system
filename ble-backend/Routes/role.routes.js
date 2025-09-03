const express = require("express");
const RoleController = require("../Controllers/role.controller");
const Validator = require("../Middleware/validator.middleware");
const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");

const router = express.Router();

router
  .get(
    "/",
    authJwt,
    authorize(["ADMIN", "SUPER_ADMIN", "WEB_SERVICE", "MANAGER", "DEVELOPER"]),
    RoleController.readRoles
  )
  .post(
    "/",
    authJwt,
    authorize(["ADMIN", "DEVELOPER"]),
    Validator("roleValidator"),
    RoleController.createRole
  )
  .delete(
    "/:id",
    authJwt,
    authorize(["ADMIN", "DEVELOPER"]),
    RoleController.removeRole
  );

module.exports = router;
