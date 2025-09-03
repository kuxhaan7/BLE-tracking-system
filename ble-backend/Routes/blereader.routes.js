const express = require("express");
const router = express.Router();

const BlereaderController = require("../Controllers/blereader.controller");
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
    BlereaderController.read
  )
  .get("/getRouters", BlereaderController.getRouters)
  .post("/", upload.single("file"), BlereaderController.createExcel)
  .post(
    "/blereader",
    Validator("blereaderValidator"),
    BlereaderController.create
  )
  .post("/postTagLocation", BlereaderController.postTagLocation)
  .get("/getAssignedBleTags", BlereaderController.getAssignedBleTags)
  .get("/findTagPosition", BlereaderController.findTagPosition)
  .get("/pythoncalculate", BlereaderController.pythoncalculate)
  .get("/checkOnlineStatusCron", BlereaderController.checkOnlineStatusCron)
  // authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
  .put(
    "/deactive/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    BlereaderController.update
  )
  .put(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    BlereaderController.update
  )
  .delete(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    BlereaderController.remove
  )
  .get("/excel", BlereaderController.ExcelDownload);

module.exports = router;
