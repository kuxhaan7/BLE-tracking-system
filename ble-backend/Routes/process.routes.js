const express = require("express");
const router = express.Router();

const ProcessController = require("../Controllers/process.controller");
const Validator = require("../Middleware/validator.middleware");
const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");

const multer = require("multer");
const app = express();
const bodyParser = require("body-parser");
app.use(bodyParser.urlencoded({ extended: true }));
const storage = multer.memoryStorage();

var upload = multer({ storage: storage });

router
  .get("/", ProcessController.read)
  .post("/", upload.single("file"), ProcessController.createExcel)
  .post("/process", Validator("processValidator"), ProcessController.create)
  // authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
  .put(
    "/deactive/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER", "LOB_HEAD", "MANAGER"]),
    ProcessController.update
  )
  .put(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER", "LOB_HEAD", "MANAGER"]),
    ProcessController.update
  )
  .delete(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER", "LOB_HEAD", "MANAGER"]),
    ProcessController.remove
  )
  .get("/excel", ProcessController.ExcelDownload);

module.exports = router;
