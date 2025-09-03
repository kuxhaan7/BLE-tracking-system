const express = require("express");
const router = express.Router();

const VehicleController = require("../Controllers/vehicle.controller");
const Validator = require("../Middleware/validator.middleware");
const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");

router
  .post("/", Validator("vehicleValidator"), VehicleController.create)
  .get("/", VehicleController.read)
  .put("/:id", VehicleController.update);

module.exports = router;
