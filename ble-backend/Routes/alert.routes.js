const express = require("express");
const router = express.Router();

const AlertController = require("../Controllers/alert.controller");
const Validator = require("../Middleware/validator.middleware");
const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");

const multer = require("multer");
const app = express();
const bodyParser = require("body-parser");
app.use(bodyParser.urlencoded({ extended: true }));
const storage = multer.memoryStorage();

var upload = multer({ storage: storage });

router
  .get("/", AlertController.read)
  .get("/alertcategory", AlertController.readcategory)
  .get("/alertrecepient", AlertController.readrecepient)
  .post("/", upload.single("file"), AlertController.createExcel)
  .post("/alerts", Validator("alertValidator"), AlertController.create)
  .post(
    "/alertcategory",
    Validator("alertcategoryValidator"),
    AlertController.createcategory
  )
  .post(
    "/alertrecepient",
    Validator("alertrecepientValidator"),
    AlertController.createrecepient
  )

  // authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
  .put(
    "/deactive/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    AlertController.update
  )
  .put(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    AlertController.update
  )
  .put(
    "/alertcategory/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    AlertController.updatealertcategory
  )
  .put(
    "/alertrecepient/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    AlertController.updatealertrecepient
  )
  .delete(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    AlertController.remove
  )
  .get("/excel", AlertController.ExcelDownload);

module.exports = router;
