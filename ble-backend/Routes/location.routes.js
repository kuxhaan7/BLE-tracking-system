const express = require("express");
const router = express.Router();

const LocationController = require("../Controllers/location.controller");
const Validator = require("../Middleware/validator.middleware");
const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");

const multer = require("multer");

const app = express();
const bodyParser = require("body-parser");
app.use(bodyParser.urlencoded({ extended: true }));
const storage = multer.memoryStorage();

var upload = multer({ storage: storage });

router
  .get(
    "/",
    authJwt,
    authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    LocationController.read
  )
  .get("/getlocationMap", LocationController.getlocationMap)
  .post("/", upload.single("file"), LocationController.createExcel)
  .post(
    "/location",
    upload.fields([{ name: "location_map", maxCount: 1 }]),
    Validator("locationValidator"),
    LocationController.create
  )
  // authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
  .put(
    "/deactive/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    LocationController.update
  )
  .put(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    LocationController.update
  )
  .delete(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    LocationController.remove
  )
  .get("/excel", LocationController.ExcelDownload);

module.exports = router;
