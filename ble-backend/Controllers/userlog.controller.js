const DB = require("../Helpers/crud.helper");
const Userlog = require("../Database/Models/userlog.model");
const User = require("../Database/Models/user.model");
const Role = require("../Database/Models/role.model");
const XLSX = require("xlsx");
const Response = require("../Helpers/response.helper");
const { IST } = require("../Helpers/dateTime.helper");
const { generateCustomError } = require("../Helpers/error.helper");

const csv = require("csvtojson");
const { DataSync } = require("aws-sdk");
const { data } = require("../Helpers/logger");
const Bletag = require("../Database/Models/bletag.model");
const { tag } = require("../Validators/login.validator");
const e = require("express");
const { date } = require("joi");
const { ObjectId } = require("mongodb");
// const mongoose = require("mongoose");

const { APP_NAME } = process.env;

/**
 *
 * @param {express request instance} req
 * @param {express response instance} res
 * @param {to access next middleware} next
 * @returns { Response instance with lane data / error }
 */
async function createExcel(req, res, next) {
	try {
		const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
		const worksheet = workbook.Sheets[workbook.SheetNames[0]];
		const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
		let from_loc;
		let to_loc;
		let datalane;
		for (let i = 1; i < data.length; i++) {
			from_loc = JSON.parse(data[i][2]);
			to_loc = JSON.parse(data[i][3]);
			//create lane
			datalane = DB.create(Lane, {
				from: data[i][0],
				to: data[i][1],
				from_location: {
					type: "Point",
					coordinates: [from_loc[0], from_loc[1]],
				},
				to_location: {
					type: "Point",
					coordinates: [to_loc[0], to_loc[1]],
				},
				// created_by: req.body.userid,
				created_at: IST(),
				updated_at: IST(),
			});
		}
		//array conversion if not an array
		if (!datalane instanceof Array) datalane = [{ ...datalane }];

		Response.success(res, {
			data: datalane[0],
			message: "client created successfully !",
		});
	} catch (error) {
		next(error);
	}
}
/**
 *
 * @param {express request instance} req
 * @param {express response instance} res
 * @param {to access next middleware} next
 * @returns { Response instance with client data / error }
 */
async function create(req, res, next) {
	try {
		// console.log(req.body);

		await DB.isUnique(Client, { name: req.body.name }, "Client");
		let data = await DB.create(Client, {
			name: req.body.name,
			locations: req.body.locations,
			isActive: true,
			created_at: IST(),
			updated_at: IST(),
		});
		Response.success(res, {
			data: data[0],
			message: "Client created successfully",
		});
	} catch (error) {
		next(error);
	}
}

/**
 *
 * @param {express request instance} req
 * @param {express response instance} res
 * @param {to access next middleware} next
 * @returns { Response instance with user data / error }
 */
const read = async (req, res, next) => {
	try {
		let query = {};
		let sort = { _id: -1 };
		let pagination = {};

		// request filters
		if (req.query?.id) query._id = req.query?.id;
		if (req.query?.date) query.date = req.query?.date;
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
		if (req.query?.date && req.query?.toDate) {
			query.date = {
				$gte: new Date(req.query?.date).toISOString().split("T")[0],
				$lte: new Date(req.query.toDate).toISOString().split("T")[0],
			};
		}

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

		const count = await DB.getCount(Userlog, query);

		// Add pipeline stages to the aggregation pipeline
		let pipe = [
			{
				$match: query,
			},
			{
				$lookup: {
					from: "locations",
					localField: "location",
					foreignField: "_id",
					as: "location",
				},
			},
			{
				$unwind: {
					path: "$location",
					preserveNullAndEmptyArrays: true,
				},
			},
			{
				$lookup: {
					from: "blereaders",
					localField: "reader",
					foreignField: "_id",
					as: "reader",
				},
			},
			{
				$unwind: {
					path: "$reader",
					preserveNullAndEmptyArrays: true,
				},
			},
			{
				$lookup: {
					from: "alertcategories",
					localField: "alertcategory",
					foreignField: "_id",
					as: "alertcategories",
				},
			},
			{
				$unwind: {
					path: "$alertcategories",
					preserveNullAndEmptyArrays: true,
				},
			},
			{
				$lookup: {
					from: "bletags",
					localField: "user_id",
					foreignField: "user_id",
					as: "bletags",
				},
			},
			{
				$unwind: {
					path: "$bletags",
					preserveNullAndEmptyArrays: true,
				},
			},
			{
				$lookup: {
					from: "users",
					localField: "user_id",
					foreignField: "_id",
					as: "user",
				},
			},
			{
				$unwind: {
					path: "$user",
					preserveNullAndEmptyArrays: true,
				},
			},
			{
				$project: {
					user_name: "$user.name",
					location: "$location.name",
					bleTag: "$bletags.name",
					reader: "$reader.name",
					alertCategory: "$alertcategories.name",
					time: "$time",
					date: "$date",
					duration: "$duration",
					is_restricted: "$is_restricted",
					notified: "$notified",
				},
			},
			{
				$skip: pagination.skip || 10,
			},
			{
				$limit: pagination.limit || 10,
			},
		];

		// Execute aggregation pipeline
		let data = await DB.aggregation(Userlog, pipe);
		// console.log("//////////", data);

		Response.success(res, {
			data: { data },
			count,
			message: "data sent !",
		});
	} catch (error) {
		next(error);
	}
};

const list_user_logs = async (req, res, next) => {
	try {
		//console.log(req.query.client);

		let query = {};
		let sort = { _id: -1 };
		let pagination = {};

		//? request filters
		if (req.body?.id) query._id = req.query?.id;

		if (req.body?.user_id) query.user_id = req.body?.user_id;

		if (req.body?.date) {
			//   console.log("date", req.body?.date);
			let date = new Date(req.body?.date).toISOString().split("T")[0];
			//   console.log("date Updated ", date);
			query.date = date;
		} else {
			// get first day of current month
			let date = new Date();

			date.setHours(0, 0, 0, 0);
			date = formatDate(date);
			//query.date to be greater than or equal to first day of current month
			query.date = { $gte: date };
			//   console.log("query.date", query.date);
		}

		const count = await DB.getCount(Userlog, query);

		let data = await DB.population(
			Userlog,
			{
				queryString: query,
				sort,
				popString: "reader",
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
			count,
			message: "data sent !",
		});
	} catch (error) {
		next(error);
	}
};
/**
 *
 * @param {express request instance} req
 * @param {express response instance} res
 * @param {to access next middleware} next
 * @returns { Response instance with sucess / error }
 */
const update = async (req, res, next) => {
	try {
		// console.log(req.body);
		if (!req.params.id)
			generateCustomError("Invalid data !", "BAD_REQUEST", 400, "clientError");

		let data = {};
		if (req.body.name) data.name = req.body.name;
		if (req.body.locations) data.locations = req.body.locations;

		// console.log(req.body.isActive);
		if ("isActive" in req.body) data.isActive = req.body.isActive;

		data.updated_at = IST();

		await DB.update(Client, { query: { _id: req.params.id }, data });
		return Response.success(res, {
			data: { updated: true },
			message: "Client updated !",
		});
	} catch (error) {
		next(error);
	}
};

/**
 *
 * @param {express request instance} req
 * @param {express response instance} res
 * @param {to access next middleware} next
 * @returns { Response instance with sucess / error }
 */
const remove = async (req, res, next) => {
	try {
		if (!req.params.id)
			generateCustomError("Invalid data !", "BAD_REQUEST", 400, "clientError");
		await DB.remove(Client, { _id: req.params.id, is_deleted: true });
		return Response.success(res, {
			data: {},
			message: "Client removed !",
		});
	} catch (error) {
		next(error);
	}
};

async function ExcelDownload(req, res, next) {
	try {
		let query = {};
		let sort = { _id: -1 };
		let pagination = {};
		query.duration = { $gt: 0 };
		// request filters
		if (req.query?.id) query._id = req.query?.id;
		if (req.query?.date) query.date = req.query?.date;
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
		if (req.query?.date && req.query?.toDate) {
			query.date = {
				$gte: new Date(req.query?.date).toISOString().split("T")[0],
				$lte: new Date(req.query.toDate).toISOString().split("T")[0],
			};
		}

		if (req.query.sort && req.query.orderBy) {
			sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };
		}

		if (!req.query?.all) query.isActive = true;

		// pagination
		// if (req?.query?.offset)
		// 	pagination.limit = parseInt(req?.query?.offset, 10);
		// if (req?.query?.page) {
		// 	pagination.skip =
		// 		parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) ||
		// 		0;
		// }

		// Add pipeline stages to the aggregation pipeline
		let pipe = [
			{
				$match: query,
			},
			{
				$lookup: {
					from: "locations",
					localField: "location",
					foreignField: "_id",
					as: "location",
				},
			},
			{
				$unwind: {
					path: "$location",
					preserveNullAndEmptyArrays: true,
				},
			},
			{
				$lookup: {
					from: "blereaders",
					localField: "reader",
					foreignField: "_id",
					as: "reader",
				},
			},
			{
				$unwind: {
					path: "$reader",
					preserveNullAndEmptyArrays: true,
				},
			},
			{
				$lookup: {
					from: "alertcategories",
					localField: "alertcategory",
					foreignField: "_id",
					as: "alertcategories",
				},
			},
			{
				$unwind: {
					path: "$alertcategories",
					preserveNullAndEmptyArrays: true,
				},
			},
			{
				$lookup: {
					from: "bletags",
					localField: "user_id",
					foreignField: "user_id",
					as: "bletags",
				},
			},
			{
				$unwind: {
					path: "$bletags",
					preserveNullAndEmptyArrays: true,
				},
			},
			{
				$lookup: {
					from: "users",
					localField: "user_id",
					foreignField: "_id",
					as: "user",
				},
			},
			{
				$unwind: {
					path: "$user",
					preserveNullAndEmptyArrays: true,
				},
			},
			{
				$project: {
					user_name: "$user.name",
					location: "$location.name",
					bleTag: "$bletags.name",
					reader: "$reader.name",
					alertCategory: "$alertcategories.name",
					time: "$time",
					date: "$date",
					duration: "$duration",
					is_restricted: "$is_restricted",
					notified: "$notified",
				},
			},
		];

		// Execute aggregation pipeline
		let data = await DB.aggregation(Userlog, pipe);

		let headers = [
			"Employee Name",
			"Location",
			"Tag ID",
			"Reader",
			"Alert Category",
			"Time",
			"Date",
			"Duration",
			"Access Restricted",
			"Notified",
		];
		// Map data keys to match headers
		data = data.map((att) => ({
			"Employee Name": att.user_name || "",
			Location: att?.location || "",
			"Tag ID": att?.bleTag || "",
			Reader: att.reader || "",
			"Alert Category": att.alertCategory || "",
			Time: att.time || "",
			Date: att.date || "",
			Duration: att.duration || "",
			"Access Restricted": att.is_restricted || "",
			Notified: att.notified || "",
		}));

		// Create workbook and worksheet
		const workbook = XLSX.utils.book_new();
		const worksheet = XLSX.utils.json_to_sheet(data, { header: headers });

		XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

		const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

		res.setHeader("Content-Disposition", "attachment; filename=userlog.xlsx");
		res.setHeader(
			"Content-Type",
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
		);
		res.send(buffer);
	} catch (error) {
		next(error);
	}
}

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

//format time H:i
function formatTime(date) {
	return [padTo2Digits(date.getHours()), padTo2Digits(date.getMinutes())].join(
		":",
	);
}

module.exports = {
	create,
	read,
	list_user_logs,
	update,
	remove,
	createExcel,
	ExcelDownload,
};
