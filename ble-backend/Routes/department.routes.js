const express = require("express");
const router = express.Router();

const DepartmentController = require("../Controllers/department.controller");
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
    // authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    DepartmentController.read
  )
  .post("/", upload.single("file"), DepartmentController.createExcel)
  .post(
    "/department",
    Validator("departmentValidator"),
    DepartmentController.create
  )
  // authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
  .put(
    "/deactive/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    DepartmentController.update
  )
  .put(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    DepartmentController.update
  )
  .delete(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
    DepartmentController.remove
  )
  .get("/excel", DepartmentController.ExcelDownload);

module.exports = router;
