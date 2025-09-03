const express = require("express");
const router = express.Router();

const BletagController = require("../Controllers/bletag.controller");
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
    BletagController.read
  )
  .get("/getTagPositions", BletagController.getTagPositions)
  .get("/getSingleTag", BletagController.getSingleTag)
  .get("/clearStaleData", BletagController.clearStaleData)
  .get("/checkUserAwayFromLocation", BletagController.checkUserAwayFromLocation)

  .post("/", upload.single("file"), BletagController.createExcel)
  .post(
    "/bletag",

    Validator("bletagValidator"),
    BletagController.create
  )
  // authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
  .put(
    "/deactive/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    BletagController.update
  )
  .put(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    BletagController.update
  )
  .delete(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    BletagController.remove
  )
  .get("/excel", BletagController.ExcelDownload);

module.exports = router;
