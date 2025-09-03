const express = require("express");
const router = express.Router();

const HubController = require("../Controllers/hub.controller");
const Validator = require("../Middleware/validator.middleware");
// const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");

router
    .get("/",  HubController.read)
    .post("/",Validator('hubValidator'), HubController.create)
    .put("/:id",Validator('hubupdateValidator'),HubController.update);

module.exports = router;
