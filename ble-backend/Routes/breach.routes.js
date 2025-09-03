const express = require("express");
const router = express.Router();

const BreachController = require("../Controllers/breach.controller");
const Validator = require("../Middleware/validator.middleware");
const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");

const multer = require("multer");
const app = express();
const bodyParser = require("body-parser");
app.use(bodyParser.urlencoded({ extended: true }));
const storage = multer.memoryStorage();

var upload = multer({ storage: storage });

router
  .get("/", BreachController.read)
  .post("/list", BreachController.list_user_breach)
  .get("/checkBreachCron", BreachController.checkBreachCron)
  .get("/checkEmailBreachCron", BreachController.checkEmailBreachCron)
  .get("/recentBreaches", BreachController.recentBreaches)
  .post("/", upload.single("file"), BreachController.createExcel)
  .post("/breachs", Validator("breachValidator"), BreachController.create)

  // authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
  .put(
    "/deactive/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    BreachController.update
  )
  .put(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    BreachController.update
  )
  .delete(
    "/:id",
    authJwt,
    authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
    BreachController.remove
  )
  .get("/excel", BreachController.ExcelDownload);

module.exports = router;
