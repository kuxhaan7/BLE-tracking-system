const DB = require("../Helpers/crud.helper");
const Attendance = require("../Database/Models/attendance.model");
const User = require("../Database/Models/user.model");
const Blereader = require("../Database/Models/blereader.model");
const Location = require("../Database/Models/location.model");
const Bletag = require("../Database/Models/bletag.model");
const Response = require("../Helpers/response.helper");
const Userlog = require("../Database/Models/userlog.model");
const { ObjectId } = require("mongodb");
const { default: mongoose } = require("mongoose");

function padTo2Digits(num) {
	return num.toString().padStart(2, "0");
}
function formatDate(date) {
	return [
		date.getFullYear(),
		padTo2Digits(date.getMonth() + 1),
		padTo2Digits(date.getDate()),
	].join("-");
}

const calculateTotalAndAverageHours = (attendanceData) => {
	// Ensure attendanceData is an array
	if (!Array.isArray(attendanceData)) {
		// Handle the case where attendanceData is not an array
		return {
			totalUsers: 0,
			totalPresentUsers: 0,
			totalAbsentUsers: 0,
			totalHoursSpent: 0,
			averageHoursSpent: 0,
		};
	}

	let totalUsers = Users;
	let totalPresentUsers = 0;
	let totalAbsentUsers = 0;
	let totalHoursSpent = 0;

	attendanceData.forEach((attendance) => {
		totalUsers++;
		if (attendance.present) {
			totalPresentUsers++;
			// Assuming you have a field named 'hoursSpent' in your attendance model
			totalHoursSpent += attendance.hoursSpent || 0;
		} else {
			totalAbsentUsers++;
		}
	});
	const averageHoursSpent =
		totalPresentUsers > 0 ? totalHoursSpent / totalPresentUsers : 0;

	return {
		totalUsers,
		totalPresentUsers,
		totalAbsentUsers,
		totalHoursSpent,
		averageHoursSpent,
	};
};

const BusinessDashboard = async (req, res, next) => {
	let query = {};
	const count = await DB.getCount(Attendance, query);

	try {
		// Get the current date
		const currentDate = new Date();
		currentDate.setHours(0, 0, 0, 0);

		// Calculate the start date (10 days ago)
		const startDate = new Date(currentDate);
		startDate.setDate(startDate.getDate() - 10);

		// Get the attendance data based on your query parameters
		const attendanceQuery = {
			date: {
				$gte: startDate,
				$lte: currentDate,
			},
			// Add any additional filters if needed
		};

		const {
			totalUsers,
			totalPresentUsers,
			totalAbsentUsers,
			totalHoursSpent,
			averageHoursSpent,
		} = calculateTotalAndAverageHours(Attendance, count);

		Response.success(res, {
			data: {
				totalUsers,
				totalPresentUsers,
				totalAbsentUsers,
				totalHoursSpent,
				averageHoursSpent,
			},
			message: "Business dashboard data sent!",
		});
	} catch (error) {
		next(error);
	}
};

const customFormatDate = (date) => {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
};

const getPast7DaysData = async (req, res, next) => {
	try {
		let currentDate = new Date();
		if (req?.query?.date) currentDate = new Date(`${req.query.date} 00:00:00`);
		
		let sevenDaysAgo = new Date(currentDate);
		if (req?.query?.toDate)
			sevenDaysAgo = new Date(`${req.query.toDate} 23:59:59`);
		else sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6); // Adjusted to 8 to get data from 7 days ago

		const formattedCurrentDate =
			currentDate > sevenDaysAgo
				? customFormatDate(currentDate)
				: customFormatDate(sevenDaysAgo);
		const formattedSevenDaysAgo =
			sevenDaysAgo < currentDate
				? customFormatDate(sevenDaysAgo)
				: customFormatDate(currentDate);

		let pipe = [
			{
				$match: {
					date: {
						$gte: formattedSevenDaysAgo, // Convert to string
						$lte: formattedCurrentDate,
					},
				},
			},
			{
				$sort: { created_at: -1 },
			},
			{
				$group: {
					_id: "$date",
					date: { $first: "$date" },
					totalUser: {
						$sum: 1,
					},
					presentCount: {
						$sum: {
							$cond: { if: { $eq: ["$status", "PRESENT"] }, then: 1, else: 0 },
						},
					},
					absentCount: {
						$sum: {
							$cond: { if: { $eq: ["$status", "ABSENT"] }, then: 1, else: 0 },
						},
					},
					halfDayCount: {
						$sum: {
							$cond: { if: { $eq: ["$status", "HALF_DAY"] }, then: 1, else: 0 },
						},
					},
					productiveHours: {
						$sum: {
							$cond: {
								if: {
									$or: [
										{ $eq: ["$status", "PRESENT"] },
										{ $eq: ["$status", "HALF_DAY"] },
									],
								},
								then: {
									$add: [
										{
											$multiply: [
												{
													$toInt: {
														$cond: [
															{ $ne: ["$productive_hours", ""] }, // Check for non-empty string
															{
																$arrayElemAt: [
																	{ $split: ["$productive_hours", ":"] },
																	0,
																],
															},
															0, // Default value if empty string
														],
													},
												},
												60,
											],
										},
										{
											$toInt: {
												$cond: [
													{ $ne: ["$productive_hours", ""] }, // Check for non-empty string
													{
														$arrayElemAt: [
															{ $split: ["$productive_hours", ":"] },
															1,
														],
													},
													0, // Default value if empty string
												],
											},
										},
									],
								},
								else: 0,
							},
						},
					},
					wastedHours: {
						$sum: {
							$cond: {
								if: {
									$or: [
										{ $eq: ["$status", "PRESENT"] },
										{ $eq: ["$status", "HALF_DAY"] },
									],
								},
								then: {
									$add: [
										{
											$multiply: [
												{
													$toInt: {
														$cond: [
															{ $ne: ["$wasted_hours", ""] }, // Check for non-empty string
															{
																$arrayElemAt: [
																	{ $split: ["$wasted_hours", ":"] },
																	0,
																],
															},
															0, // Default value if empty string
														],
													},
												},
												60,
											],
										},
										{
											$toInt: {
												$cond: [
													{ $ne: ["$wasted_hours", ""] }, // Check for non-empty string
													{
														$arrayElemAt: [
															{ $split: ["$wasted_hours", ":"] },
															1,
														],
													},
													0, // Default value if empty string
												],
											},
										},
									],
								},
								else: 0,
							},
						},
					},
					overtimeHours: {
						$sum: {
							$cond: {
								if: {
									$or: [
										{ $eq: ["$status", "PRESENT"] },
										{ $eq: ["$status", "HALF_DAY"] },
									],
								},
								then: {
									$add: [
										{
											$multiply: [
												{
													$toInt: {
														$cond: [
															{ $ne: ["$overtime_hours", ""] }, // Check for non-empty string
															{
																$arrayElemAt: [
																	{ $split: ["$overtime_hours", ":"] },
																	0,
																],
															},
															0, // Default value if empty string
														],
													},
												},
												60,
											],
										},
										{
											$toInt: {
												$cond: [
													{ $ne: ["$overtime_hours", ""] }, // Check for non-empty string
													{
														$arrayElemAt: [
															{ $split: ["$overtime_hours", ":"] },
															1,
														],
													},
													0, // Default value if empty string
												],
											},
										},
									],
								},
								else: 0,
							},
						},
					},
					workingHours: {
						$sum: {
							$cond: {
								if: {
									$or: [
										{ $eq: ["$status", "PRESENT"] },
										{ $eq: ["$status", "HALF_DAY"] },
									],
								},
								then: {
									$add: [
										{
											$multiply: [
												{
													$toInt: {
														$cond: [
															{ $ne: ["$working_hours", ""] }, // Check for non-empty string
															{
																$arrayElemAt: [
																	{ $split: ["$working_hours", ":"] },
																	0,
																],
															},
															0, // Default value if empty string
														],
													},
												},
												60,
											],
										},
										{
											$toInt: {
												$cond: [
													{ $ne: ["$working_hours", ""] }, // Check for non-empty string
													{
														$arrayElemAt: [
															{ $split: ["$working_hours", ":"] },
															1,
														],
													},
													0, // Default value if empty string
												],
											},
										},
									],
								},
								else: 0,
							},
						},
					},
				},
			},
		];

		let data = await DB.aggregation(Attendance, pipe);

		Response.success(res, {
			data: data,
			message: "Data sent!",
		});
	} catch (error) {
		console.log("error", error);
		throw error;
	}
};

const readAttendance = async (req, res, next) => {
	try {
		console.log("query r ", req.query);

		let query = { $or: [{ status: "PRESENT" }, { status: "HALF_DAY" }] };
		if (req.query?.date) {
			query.date = req.query?.date;
		} else {
			// current date
			let date = new Date();
			date.setHours(0, 0, 0, 0);
			date = formatDate(date);
			query.date = { $gte: date };
		}

		//query.location = ObjectId(req.query.locationId);
		console.log("query-kushan", query);
		const count = await DB.getCount(Attendance, query);

		console.log("attendance ", count);

		Response.success(res, {
			data: {},
			count,
			message: "data sent!",
		});
	} catch (error) {
		next(error);
	}
};

// ble reader

const readBleReader = async (req, res, next) => {
	try {
		let query = {};
		let sort = { _id: -1 };
		let pagination = {};

		//? request filters
		if (req.query?.id) query._id = req.query?.id;

		if (req.query?.location) query.location = req.query?.location;

		if (req.query.sort && req.query.orderBy)
			sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

		if (!req.query?.all) query.isActive = true;

		//? pagination
		if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);

		if (req?.query?.page)
			pagination.skip =
				parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

		if (req.auth.role.name == "MANAGER") {
			// get user location array
			let user = await DB.readOne(User, { _id: req.auth.user_id });
			query.location = { $in: user.locations };
			// get only records with Employee role
		}

		let data = await DB.population(
			Blereader,
			{
				queryString: query,
				sort,
				popString: "location alertcategory",
				queryExclude: {
					created_at: 0,
					updated_at: 0,
					__v: 0,
				},
				popExclude: {
					created_at: 0,
					updated_at: 0,
					__v: 0,
				},
			},
			pagination,
		);

		Response.success(res, {
			data: { data },
			message: "data sent!",
			count: await DB.getCount(Blereader, query),
		});
	} catch (error) {
		next(error);
	}
};

const readLocation = async (req, res, next) => {
	try {
		let query = {};
		let sort = { _id: -1 };
		let pagination = {};

		//? request filters
		if (req.query?.id) query._id = { $in: req.query?.id.split(",") };

		if (req.query?.zone) query.zone = { $in: req.query?.zone.split(",") };

		if (req.query.sort && req.query.orderBy)
			sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

		if (!req.query?.all) query.isActive = true;

		//? pagination
		if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);

		if (req?.query?.page)
			pagination.skip =
				parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

		if (req.auth.role.name == "MANAGER") {
			// get user location array
			let user = await DB.readOne(User, { _id: req.auth.user_id });
			query._id = { $in: user.locations };
			// get only records with Employee role
		}

		let data = await DB.population(
			Location,
			{
				queryString: req.query,
				sort,
				popString: "zone",
				queryExclude: {
					created_at: 0,
					updated_at: 0,
					__v: 0,
				},
				popExclude: {
					created_at: 0,
					updated_at: 0,
					__v: 0,
				},
			},
			pagination,
		);

		Response.success(res, {
			data: { data },
			message: "data sent!",
		});
	} catch (error) {
		next(error);
	}
};

const readBletag = async (req, res, next) => {
	try {
		//console.log(req.query.location);

		let query = {};
		let sort = { _id: -1 };
		let pagination = {};

		//? request filters
		if (req.query?.id) query._id = { $in: req.query?.id.split(",") };

		if (req.query?.location)
			query.location = { $in: req.query?.location.split(",") };

		if (req.query.sort && req.query.orderBy)
			sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

		if (!req.query?.all) query.isActive = true;

		//? pagination
		if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);

		if (req?.query?.page)
			pagination.skip =
				parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

		if (req.auth.role.name == "MANAGER") {
			//get user location array
			let user = await DB.readOne(User, { _id: req.auth.user_id });
			req.query.location = { $in: user.locations };
			// get oply records with Employee role
		}

		let data = await DB.population(
			Bletag,
			{
				queryString: req.query,
				sort,
				popString: "location user_id",
				queryExclude: {
					created_at: 0,
					updated_at: 0,
					__v: 0,
				},
				popExclude: {
					created_at: 0,
					updated_at: 0,
					__v: 0,
				},
			},
			pagination,
		);

		Response.success(res, {
			data: { data },
			message: "data sent !",
		});
	} catch (error) {
		next(error);
	}
};

async function Users(req, res, next) {
	try {
		let count = await DB.getCount(User, {
			locations: mongoose.Types.ObjectId(req.query?.location),
		});

		return Response.success(res, {
			count,
			data: [],
		});
	} catch (error) {}
}

const calculateWorkingHours = async (req, res, next) => {
	try {
		// Get user logs based on user id and date
		const { user_id, date } = req.body;
		const userlogs = await DB.read(Userlog, {
			user_id,
			date,
			is_restricted: true,
			duration: { $gte: 10, $lte: 120 }, // Assuming duration of 5 minutes or more is considered as working hours
		});

		// Calculate total working hours
		let totalWorkingHours = 0;

		for (const log of userlogs) {
			totalWorkingHours += log.duration;
		}

		// Convert total working hours to a human-readable format (e.g., HH:mm)
		const formattedWorkingHours = convertMinutesToHHMM(totalWorkingHours);

		Response.success(res, {
			data: { total_working_hours: formattedWorkingHours },
			message: "Data sent!",
		});
	} catch (error) {
		next(error);
	}
};

// console.log(calculateWorkingHours);
// Helper function to convert minutes to HH:mm format
function convertMinutesToHHMM(minutes) {
	const hours = Math.floor(minutes / 60);
	const remainingMinutes = minutes % 60;
	return `${String(hours).padStart(2, "0")}:${String(remainingMinutes).padStart(
		2,
		"0",
	)}`;
}

async function UserDailyLogs(req, res, next) {
	try {
		let query = {};
		let sort = { _id: -1 };
		let pagination = {};

		// request filters
		if (req.query?.id) query._id = req.query?.id;
		// if (req.query?.startDate) query.date = req.query?.startDate;
		// if (req.query?.zone) query.zone = { $in: req.query?.zone.split(",") };
		if (req.query?.location)
			query.location = {
				$in: req.query?.location.split(",").map((id) => ObjectId(id)),
			};
		if (req.query?.users)
			query.user_id = {
				$in: req.query?.users.split(",").map((id) => ObjectId(id)),
			};

		// Handle date conversion if needed
		// if (req.query?.startDate && !req.query?.endDate) {
		//   let date = new Date(req.query?.startDate).toISOString().split("T")[0];
		//   query.date = date;
		// } else if (!req.query?.startDate && req.query?.endDate) {
		//   let date = new Date(req.query?.endDate).toISOString().split("T")[0];
		//   query.date = date;
		// } else if (req.query?.startDate && req.query?.endDate) {
		//   query.created_at = {
		// 		$gte: new Date(`${req.query?.startDate} 00:00:00`),
		// 		$lte: new Date(`${req.query?.endDate} 23:59:59`),
		// 	};
		// } else query.date = new Date().toISOString().split("T")[0];
		// console.log('date ', query.date);
		// console.log("date c ", query.created_at);
		if (req.query.sort && req.query.orderBy) {
			sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };
		}

		if (!req.query?.all) query.isActive = true;

		// pagination
		if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);
		if (req?.query?.page) {
			pagination.skip =
				parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;
		}

		const readers = await DB.read(Blereader, { isActive: true });

		// Add pipeline stages to the aggregation pipeline
		let pipe = [
			{
				$match: {
					...query,
					duration: { $gt: 0 },
					duration: { $lte: 900 },
					created_at: {
						$gte: new Date(
							`${req.query?.startDate || req.query?.endDate} 00:00:00`,
						),
						$lte: new Date(
							`${req.query?.endDate || req.query?.startDate} 23:59:59`,
						),
					},
				},
			},
			{
				$project: {
					time: "$time",
					date: "$date",
					duration: "$duration",
					reader: "$reader",
					is_restricted: "$is_restricted",
				},
			},
			{
				$group: {
					_id: "$reader",
					date: { $first: "$date" },
					total_duration: { $sum: "$duration" },
				},
			},
			{
				$sort: { total_duration: -1 },
			},
			{
				$limit: 7,
			},
		];

		// Execute aggregation pipeline
		const data = await DB.aggregation(Userlog, pipe);
		// console.log("//////////", data);
		// console.log('readers ', readers);
		console.log("data ", data);

		const readerCount = readers.length;
		const dataCount = data.length;

		const logsData = [];
		for (let i = 0; i < dataCount; i++) {
			let found = false;
			for (let j = 0; j < readerCount; j++) {
				if (readers[j].id.toString() === data[i].id.toString()) {
					logsData.push({
						...data[i],
						reader_name: readers[j].name,
						reader_number: readers[j].number,
					});
					found = true;
					break;
				}
				continue;
			}
			// if (!found) {
			// 	logsData.push({
			// 		id: readers[j].id,
			// 		date: req.query?.date,
			// 		total_duration: 0,
			// 		reader_name: readers[j].name,
			// 		reader_number: readers[j].number,
			// 	});
			// }
		}

		console.log("logsData ", logsData);

		Response.success(res, {
			data: logsData,
			message: "data sent !",
		});
	} catch (error) {
		console.log("error ", error);
		next(error);
	}
}

async function CalculatedWastedTime(req, res, next) {
	try {
		const query = {};
		console.log('query  CWT', req.query);
		let currentDate = new Date();
		if (req?.query?.date) currentDate = new Date(`${req.query.date} 00:00:00`);

		let sevenDaysAgo = new Date(currentDate);
		if (req?.query?.toDate)
			sevenDaysAgo = new Date(`${req.query.toDate} 23:59:59`);
		else sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6); // Adjusted to 8 to get data from 7 days ago
		if (req.query?.location)
			query.location = {
				$in: req.query?.location.split(",").map((id) => ObjectId(id)),
			};
		if (req.query?.users)
			query.user_id = {
				$in: req.query?.users.split(",").map((id) => ObjectId(id)),
			};

		const formattedCurrentDate =
			currentDate > sevenDaysAgo
				? customFormatDate(currentDate)
				: customFormatDate(sevenDaysAgo);
		const formattedSevenDaysAgo =
			sevenDaysAgo < currentDate
				? customFormatDate(sevenDaysAgo)
				: customFormatDate(currentDate);

		let pipe = [
			{
				$match: {
					date: {
						$gte: formattedSevenDaysAgo, // Convert to string
						$lte: formattedCurrentDate,
					},
					status: "PRESENT",
					...query
				},
			},
			{
				$sort: { created_at: -1 },
			},
			{
				$group: {
					_id: "$date",
					date: { $first: "$date" },
					totalUser: {
						$sum: 1,
					},
					presentCount: {
						$sum: {
							$cond: { if: { $eq: ["$status", "PRESENT"] }, then: 1, else: 0 },
						},
					},
					wastedMinutes: {
						$sum: {
							$cond: {
								if: {
									$or: [
										{ $eq: ["$status", "PRESENT"] },
										{ $eq: ["$status", "HALF_DAY"] },
									],
								},
								then: {
									$add: [
										{
											$multiply: [
												{
													$toInt: {
														$cond: [
															{ $ne: ["$wasted_hours", ""] }, // Check for non-empty string
															{
																$arrayElemAt: [
																	{ $split: ["$wasted_hours", ":"] },
																	0,
																],
															},
															0, // Default value if empty string
														],
													},
												},
												60,
											],
										},
										{
											$toInt: {
												$cond: [
													{ $ne: ["$wasted_hours", ""] }, // Check for non-empty string
													{
														$arrayElemAt: [
															{ $split: ["$wasted_hours", ":"] },
															1,
														],
													},
													0, // Default value if empty string
												],
											},
										},
									],
								},
								else: 0,
							},
						},
					},
				},
			},
		];

		let data = await DB.aggregation(Attendance, pipe);

		Response.success(res, {
			data: data,
			message: "Data sent!",
		});
	} catch (error) {
		console.log('error wt', error);
		next(error);
	}
}

module.exports = {
	calculateWorkingHours,
	getPast7DaysData,
	readAttendance,
	readBleReader,
	readLocation,
	readBletag,
	Users,
	BusinessDashboard,
	UserDailyLogs,
	CalculatedWastedTime,
};
