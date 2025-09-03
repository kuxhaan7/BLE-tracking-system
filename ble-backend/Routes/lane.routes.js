const express = require("express");
const router = express.Router();

const LaneController = require("../Controllers/lane.controller");
const Validator = require("../Middleware/validator.middleware");
const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");


const multer=require('multer');
const app = express();
const bodyParser = require('body-parser')
app.use(bodyParser.urlencoded({extended:true}));
const storage = multer.memoryStorage();

var upload = multer({storage:storage});

router
    .get("/",  LaneController.read)
    .post("/", upload.single('file'),  LaneController.createExcel)
    .post("/lane",Validator('laneValidator'),LaneController.create)
// authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
    .put("/:id",Validator('laneupdateValidator'), authJwt, authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]), LaneController.update)
    .delete("/:id", authJwt, authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]), LaneController.remove)
    .get('/excel',LaneController.ExcelDownload);

module.exports = router;
