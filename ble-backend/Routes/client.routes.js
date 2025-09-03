const express = require("express");
const router = express.Router();

const ClientController = require("../Controllers/client.controller");
const Validator = require("../Middleware/validator.middleware");
const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");


const multer = require('multer');
const app = express();
const bodyParser = require('body-parser')
app.use(bodyParser.urlencoded({ extended: true }));
const storage = multer.memoryStorage();

var upload = multer({ storage: storage });

router
    .get("/", ClientController.read)
    .post("/", upload.single('file'), ClientController.createExcel)
    .post("/clients", Validator('clientValidator'), ClientController.create)
    // authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
    .put("/deactive/:id", authJwt, authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]), ClientController.update)
    .put("/:id", authJwt, authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]), ClientController.update)
    .delete("/:id", authJwt, authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]), ClientController.remove)
    .get('/excel', ClientController.ExcelDownload);

module.exports = router;
