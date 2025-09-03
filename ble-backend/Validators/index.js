const loginValidator = require("./login.validator");
const roleValidator = require("./role.validator");
const registerValidator = require("./register.validator");
const laneValidator = require("./lane.validator");
const hubValidator = require("./hub.validator");
const zoneValidator = require("./zone.validator");
const departmentValidator = require("./department.validator");
const vendorValidator = require("./vendor.validator");
const vehicleValidator = require("./vehicle.validator");
const hubupdateValidator = require("./hubupdate.validator");
const laneupdateValidator = require("./laneupdate.validator");
const vendorUpdateValidator = require("./vendorApprove.validator");

const costcenterValidator = require("./costcenter.validator");
const clientValidator = require("./client.validator");
const brandValidator = require("./brand.validator");
const alertValidator = require("./alert.validator");
const processValidator = require("./process.validator");
const locationValidator = require("./location.validator");
const blereaderValidator = require("./blereader.validator");
const bletagValidator = require("./bletag.validator");
const attendanceValidator = require("./attendance.validator");
const userlogValidator = require("./userlog.validator");
const breachValidator = require("./breach.validator");
const alertcategoryValidator = require("./alertcategory.validator");
const alertrecepientValidator = require("./alertrecepient.validator");
const productValidator = require("./product.validator");

module.exports = {
  loginValidator,
  registerValidator,
  roleValidator,
  laneValidator,
  hubValidator,
  zoneValidator,
  departmentValidator,
  costcenterValidator,
  clientValidator,
  brandValidator,
  vendorValidator,
  vehicleValidator,
  hubupdateValidator,
  laneupdateValidator,
  vendorUpdateValidator,
  processValidator,
  locationValidator,
  blereaderValidator,
  bletagValidator,
  attendanceValidator,
  userlogValidator,
  breachValidator,
  alertValidator,
  alertcategoryValidator,
  alertrecepientValidator,
  productValidator,
};
