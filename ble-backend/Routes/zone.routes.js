const express = require("express");
const router = express.Router();

const ZoneController = require("../Controllers/zone.controller");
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
    ZoneController.read
  )
  .post("/", upload.single("file"), ZoneController.createExcel)
  .post("/zone", Validator("zoneValidator"), ZoneController.create)
  // authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
  .put(
    "/deactive/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    ZoneController.update
  )
  .put(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    ZoneController.update
  )
  .delete(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    ZoneController.remove
  )
  .get("/excel", ZoneController.ExcelDownload);

module.exports = router;
