const express = require("express");
const router = express.Router();

const CostcenterController = require("../Controllers/costcenter.controller");
const Validator = require("../Middleware/validator.middleware");
const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");


const multer = require('multer');
const app = express();
const bodyParser = require('body-parser')
app.use(bodyParser.urlencoded({ extended: true }));
const storage = multer.memoryStorage();

var upload = multer({ storage: storage });

router
    .get("/", CostcenterController.read)
    .post("/", upload.single('file'), CostcenterController.createExcel)
    .post("/costcenter", Validator('costcenterValidator'), CostcenterController.create)
    // authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
    .put("/deactive/:id", authJwt, authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]), CostcenterController.update)
    .put("/:id", authJwt, authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]), CostcenterController.update)
    .delete("/:id", authJwt, authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]), CostcenterController.remove)
    .get('/excel', CostcenterController.ExcelDownload);

module.exports = router;
