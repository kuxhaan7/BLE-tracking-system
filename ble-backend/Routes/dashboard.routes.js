const express = require("express");
const router = express.Router();

const dashboardController = require("../Controllers/dashboard.controller");
const { authJwt, authorize } = require("../Middleware/apiAuth.middleware");

const multer = require("multer");
const app = express();
const bodyParser = require("body-parser");
// const Blereader = require("../Database/Models/blereader.model");
app.use(bodyParser.urlencoded({ extended: true }));
const storage = multer.memoryStorage();

var upload;
router
	.get(
		"/Attendance",
		authJwt,
		authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
		dashboardController.readAttendance,
	)
	.get(
		"/BleReader",
		authJwt,
		authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
		dashboardController.readBleReader,
	)
	.get(
		"/Bletag",
		authJwt,
		authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
		dashboardController.readBletag,
	)
	.get(
		"/Users",
		authJwt,
		authorize(["SUPER_ADMIN", "ADMIN", "MANAGER", "DEVELOPER"]),
		dashboardController.Users,
	)
	.get(
		"/Location",
		authJwt,
		authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
		dashboardController.readLocation,
	)

	.get(
		"/BusinessDashboard",
		authJwt,
		authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
		dashboardController.BusinessDashboard,
	)

	.get(
		"/calculateWorkingHours",
		authJwt,
		authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
		dashboardController.calculateWorkingHours,
	)

	.get(
		"/getPast7DaysData",
		authJwt,
		authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
		dashboardController.getPast7DaysData,
	)
	.get(
		"/userDailyLogs",
		authJwt,
		authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
		dashboardController.UserDailyLogs,
	)
	.get(
		"/wastedTime",
		authJwt,
		authorize(["SUPER_ADMIN", "MANAGER", "ADMIN", "DEVELOPER"]),
		dashboardController.CalculatedWastedTime,
	);

module.exports = router;
