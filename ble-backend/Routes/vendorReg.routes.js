const express = require("express");
const multer = require("multer");
const VendorController = require("../Controllers/vendor.controller");
// const upload = require("../Middleware/awsmulter.middleware");
const {
  authJwt,
  authorize,
  authApi,
} = require("../Middleware/apiAuth.middleware");
const Validator = require("../Middleware/validator.middleware");

const upload = multer();
const router = express.Router();

router
  .get(
    "/",
    authJwt,
    authorize(["ADMIN", "FINANCE", "LEGAL", "DEVELOPER"]),
    VendorController.read
  )
  .get(
    "/:id",
    authJwt,
    authorize(["ADMIN", "FINANCE", "LEGAL", "DEVELOPER"]),
    VendorController.getSingleVendor
  )
  .post(
    "/",
    upload.fields([
      { name: "pan", maxCount: 1 },
      { name: "gst_certificate", maxCount: 1 },
      { name: "incorporation_certificate", maxCount: 1 },
      { name: "msme_certificate", maxCount: 1 },
      { name: "cancelled_cheque", maxCount: 1 },
    ]),
    Validator("vendorValidator"),
    VendorController.create
  )
  .post("/hb-vendor", upload.single("file"), VendorController.hbVednorUpload)
  .put("/:id", VendorController.update)
  .patch(
    "/:vendor_id",
    authApi,
    Validator("vendorUpdateValidator"),
    VendorController.approve
  );

//! remove route, after the flow changes to HB approval
router.patch(
  "/approve/:id",
  authJwt,
  authorize(["ADMIN", "LEGAL", "FINANCE", "DEVELOPER"]),
  VendorController.approveLocal
);

module.exports = router;
