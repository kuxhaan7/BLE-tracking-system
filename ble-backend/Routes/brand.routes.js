const express = require("express");
const router = express.Router();

const BrandController = require("../Controllers/brand.controller");
const Validator = require("../Middleware/validator.middleware");
const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");


const multer = require('multer');
const app = express();
const bodyParser = require('body-parser')
app.use(bodyParser.urlencoded({ extended: true }));
const storage = multer.memoryStorage();

var upload = multer({ storage: storage });

router
    .get("/", BrandController.read)
    .post("/", upload.single('file'), BrandController.createExcel)
    .post("/brands", Validator('brandValidator'), BrandController.create)
    // authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
    .put("/deactive/:id", authJwt, authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]), BrandController.update)
    .put("/:id", authJwt, authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]), BrandController.update)
    .delete("/:id", authJwt, authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]), BrandController.remove)
    .get('/excel', BrandController.ExcelDownload);

module.exports = router;
