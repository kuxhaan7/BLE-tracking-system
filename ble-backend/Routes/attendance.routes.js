const express = require("express");
const router = express.Router();

const AttendanceController = require("../Controllers/attendance.controller");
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
		authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
		AttendanceController.read,
	)
	.get(
		"/monthly",
		authJwt,
		authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
		AttendanceController.monthlyAttendance,
	)
	.get(
		"/monthlyExcel",
		authJwt,
		authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
		AttendanceController.monthlyAttendanceExcel,
	)
	.get("/excel", AttendanceController.ExcelDownload)
	.post("/list", AttendanceController.list_user_attendance)
	.post("/calculateWastedHours", AttendanceController.calculateWastedHours)
	.get(
		"/createBlankAttendanceRecordCron",
		AttendanceController.createBlankAttendanceRecordCron,
	)
	.post("/", upload.single("file"), AttendanceController.createExcel)
	.post(
		"/attendances",
		Validator("attendanceValidator"),
		AttendanceController.create,
	)
	.post("/markPunchIn", AttendanceController.markPunchIn)

	.post("/markPunchOut", AttendanceController.markPunchOut)
	.post("/checkAttendance", AttendanceController.checkAttendance)

	// authJwt, authorize(["SUPER_ADMIN", "ADMIN"]),
	.put(
		"/deactive/:id",
		authJwt,
		authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
		AttendanceController.update,
	)
	.put(
		"/:id",
		authJwt,
		authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
		AttendanceController.update,
	)
	.delete(
		"/:id",
		authJwt,
		authorize(["SUPER_ADMIN", "ADMIN", "DEVELOPER"]),
		AttendanceController.remove,
	);

module.exports = router;
