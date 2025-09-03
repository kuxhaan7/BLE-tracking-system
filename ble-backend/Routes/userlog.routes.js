const express = require("express");
const router = express.Router();

const UserlogController = require("../Controllers/userlog.controller");
const Validator = require("../Middleware/validator.middleware");
const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");

const multer = require("multer");
const app = express();
const bodyParser = require("body-parser");
app.use(bodyParser.urlencoded({ extended: true }));
const storage = multer.memoryStorage();

var upload = multer({ storage: storage });

router
  .get("/", UserlogController.read)
  .post("/list", UserlogController.list_user_logs)
  .post("/", upload.single("file"), UserlogController.createExcel)
  .post("/userlogs", Validator("userlogValidator"), UserlogController.create)

  // authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
  .put(
    "/deactive/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    UserlogController.update
  )
  .put(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    UserlogController.update
  )
  .delete(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    UserlogController.remove
  )
  .get("/excel", UserlogController.ExcelDownload);

module.exports = router;
