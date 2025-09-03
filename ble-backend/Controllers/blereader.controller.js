const DB = require("../Helpers/crud.helper");
const User = require("../Database/Models/user.model");
const Userlog = require("../Database/Models/userlog.model");
const Blereader = require("../Database/Models/blereader.model");
const Attendance = require("../Database/Models/attendance.model");
const Alertcategory = require("../Database/Models/alertcategory.model");
const path = require("path");
const Bletag = require("../Database/Models/bletag.model");
const XLSX = require("xlsx");
const Response = require("../Helpers/response.helper");
const { IST } = require("../Helpers/dateTime.helper");
const { generateCustomError } = require("../Helpers/error.helper");


const { spawn } = require("child_process");
const { use } = require("../Routes/blereader.routes");
const { format } = require("path");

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
			message: "blereader created successfully !",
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
 * @returns { Response instance with blereader data / error }
 */
async function create(req, res, next) {
	try {
		// console.log(req.body);
		// split commas from string
		let position = req.body.position.split(",");
		//  console.log(position);
		// creat object of postion with x and y
		req.body.position = {
			x: parseFloat(position[0]), // to number

			y: parseFloat(position[1]),
		};
		// console.log(req.body.position);

		await DB.isUnique(Blereader, { name: req.body.name }, "Blereader");
		let data;
		if (req.body.alertcategory) {
			data = await DB.create(Blereader, {
				name: req.body.name,
				number: req.body.number,
				status: "ONLINE",
				position: req.body.position,
				location: req.body.location,
				accesslevel: req.body.accesslevel,
				alertcategory: req.body.alertcategory,
				isActive: true,
				created_at: IST(),
				updated_at: IST(),
			});
		} else {
			data = await DB.create(Blereader, {
				name: req.body.name,
				number: req.body.number,
				status: "ONLINE",
				position: req.body.position,
				location: req.body.location,
				accesslevel: req.body.accesslevel,
				// alertcategory: req.body.alertcategory,
				isActive: true,
				created_at: IST(),
				updated_at: IST(),
			});
		}
		Response.success(res, {
			data: data[0],
			message: "Blereader created successfully",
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
		// console.log(req.query);

		let query = {};
		let sort = { _id: -1 };
		let pagination = {};

		//? request filters
		if (req.query?.id) query._id = req.query?.id;

		if (req.query?.location) query.location = req.query?.location;
		if (req.query?.locations) query.location = { $in: req.query.locations };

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
			query.location = { $in: user.locations };
			// get oply records with Employee role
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
			message: "data sent !",
			count: await DB.getCount(Blereader, query),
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
			generateCustomError(
				"Invalid data !",
				"BAD_REQUEST",
				400,
				"blereaderError",
			);

		let data = {};

		//  console.log(req.body.position);

		if (req.body.name) data.name = req.body.name;
		if (req.body.number) data.number = req.body.number;
		if (req.body.location) data.location = req.body.location;
		if (req.body.position) {
			let position = req.body?.position.split(",");
			// console.log(position);
			// creat object of postion with x and y
			req.body.position = {
				x: parseFloat(position[0]), // to number

				y: parseFloat(position[1]),
			};
			data.position = req.body.position;
		}
		if (req.body.accesslevel) data.accesslevel = req.body.accesslevel;
		if (req.body.alertcategory) data.alertcategory = req.body.alertcategory;

		// console.log(req.body.isActive);
		if ("isActive" in req.body) data.isActive = req.body.isActive;

		data.updated_at = IST();

		await DB.update(Blereader, { query: { _id: req.params.id }, data });
		return Response.success(res, {
			data: { updated: true },
			message: "Blereader updated !",
		});
	} catch (error) {
		console.log("error ble ", error);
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
			generateCustomError(
				"Invalid data !",
				"BAD_REQUEST",
				400,
				"blereaderError",
			);
		await DB.remove(Blereader, { _id: req.params.id, is_deleted: true });
		return Response.success(res, {
			data: [],
			message: "Blereader removed !",
		});
	} catch (error) {
		next(error);
	}
};

async function ExcelDownload(req, res) {
	const workbook = XLSX.utils.book_new();
	const worksheet = XLSX.utils.aoa_to_sheet([
		["from", "to", "from_location", "to_location"],
		["", "", "[Enter Lang,Enter Lat]", "[Enter Lang,Enter Lat]"],
	]);
	XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
	const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

	res.setHeader("Content-Disposition", "attachment; filename=yourfile.xlsx");
	res.setHeader(
		"Content-Type",
		"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	);
	res.send(buffer);
}

const postTagLocation = async (req, res, next) => {
	try {
		//  console.log("post tag location req.body", req.body);
		let data = await DB.readOne(Blereader, {
			number: req.body.receiver_number,
		});
		await DB.update(Blereader, {
			query: { _id: data.id },
			data: {
				last_seen_time: IST(),
				status: "ONLINE",
			},
		});

		if (Object.keys(data).length === 0) {
			return Response.success(res, {
				data: [],
				message: "Receiver not found in the system!",
			});
		}
		// req.body.mac_address to upper case
		req.body.mac_address = req.body.mac_address.toUpperCase();

		let tag = await DB.readOne(Bletag, { mac: req.body.mac_address });
		if (Object.keys(tag).length === 0) {
			return Response.success(res, {
				data: [],
				message: "Tag not found in the system!",
			});
		}
		var today = new Date();
		var diffMs = today - new Date(tag.reader_one_time);
		var diffMins = Math.round(((diffMs % 86400000) % 3600000) / 60000);

		if (!tag.reader_one_number) {
			// console.log("here1");
			tag.reader_one_number = req.body.receiver_number;
			tag.reader_one_name = data.name;
			tag.reader_one_rssi = req.body.rssi;
			tag.reader_one_time = IST();
		} else if (tag.reader_one_number === req.body.receiver_number) {
			// console.log("here2");
			tag.reader_one_name = data.name;
			tag.reader_one_rssi = req.body.rssi;
			tag.reader_one_time = IST();
		} else if (
			tag.reader_one_number !== req.body.receiver_number &&
			!tag.reader_two_number
		) {
			// console.log("here3");
			tag.reader_two_number = req.body.receiver_number;
			tag.reader_two_name = data.name;
			tag.reader_two_rssi = req.body.rssi;
			tag.reader_two_time = IST();
		} else if (tag.reader_two_number === req.body.receiver_number) {
			// console.log("here4");
			tag.reader_two_name = data.name;
			tag.reader_two_rssi = req.body.rssi;
			tag.reader_two_time = IST();
		} else if (
			tag.reader_two_number !== req.body.receiver_number &&
			!tag.reader_three_number
		) {
			//console.log("here5");
			tag.reader_three_number = req.body.receiver_number;
			tag.reader_three_name = data.name;
			tag.reader_three_rssi = req.body.rssi;
			tag.reader_three_time = IST();
		} else if (tag.reader_three_number === req.body.receiver_number) {
			//console.log("here6");
			tag.reader_three_name = data.name;
			tag.reader_three_rssi = req.body.rssi;
			tag.reader_three_time = IST();
		} else if (
			tag.reader_three_number !== req.body.receiver_number &&
			!tag.reader_four_number
		) {
			// console.log("here7");
			tag.reader_four_number = req.body.receiver_number;
			tag.reader_four_name = data.name;
			tag.reader_four_rssi = req.body.rssi;
			tag.reader_four_time = IST();
		} else if (tag.reader_four_number === req.body.receiver_number) {
			// console.log("here8");
			tag.reader_four_name = data.name;
			tag.reader_four_rssi = req.body.rssi;
			tag.reader_four_time = IST();
		} else {
			// console.log("here9");
			let reader_one_time = new Date(tag.reader_one_time).valueOf();
			let reader_two_time = new Date(tag.reader_two_time).valueOf();
			let reader_three_time = new Date(tag.reader_three_time).valueOf();
			let reader_four_time = new Date(tag.reader_four_time).valueOf();
			let latest_time = Math.min(
				reader_one_time,
				reader_two_time,
				reader_three_time,
				reader_four_time,
			);
			// console.log("latest_time", latest_time);
			if (latest_time === reader_one_time) {
				tag.reader_one_number = req.body.receiver_number;
				tag.reader_one_name = data.name;
				tag.reader_one_rssi = req.body.rssi;
				tag.reader_one_time = IST();
			} else if (latest_time === reader_two_time) {
				tag.reader_two_number = req.body.receiver_number;
				tag.reader_two_name = data.name;
				tag.reader_two_rssi = req.body.rssi;
				tag.reader_two_time = IST();
			} else if (latest_time === reader_three_time) {
				tag.reader_three_number = req.body.receiver_number;
				tag.reader_three_name = data.name;
				tag.reader_three_rssi = req.body.rssi;
				tag.reader_three_time = IST();
			} else if (latest_time === reader_four_time) {
				tag.reader_four_number = req.body.receiver_number;
				tag.reader_four_name = data.name;
				tag.reader_four_rssi = req.body.rssi;
				tag.reader_four_time = IST();
			}
		}

		await DB.update(Bletag, {
			query: { _id: tag.id },
			data: tag,
		});

		let attendance = await DB.readOne(Attendance, {
			user_id: tag.user_id,
			date: formatDate(new Date()),
			//status: "PRESENT",
		});
		// console.log("attendance", attendance);
		if (attendance) {
			if (attendance.status === "PRESENT") {
				// update record
				// add duration to the record
				attendance = await DB.update(Attendance, {
					query: { _id: attendance.id },
					data: { last_activity_time: IST("onlyhrmintime") },
				});
			} else if (
				attendance.status === "ABSENT" &&
				attendance.tag_returned === false
			) {
				let time = formatTime(new Date());
				attendance = await DB.update(Attendance, {
					query: { _id: attendance.id },
					data: {
						status: "PRESENT",
						last_activity_time: IST("onlyhrmintime"),
						login_time: time,
						mark_in: true,
						mark_out: false,
						mark_in_time: time,
						updated_at: IST(),
					},
				});
			}
		}

		Response.success(res, {
			data: tag,
			message: "tag updated successfully !",
		});
	} catch (error) {
		next(error);
	}
};

// Function to calculate the estimated position
function calculatePosition(receiverPositions, distances) {
	// convert all negative distances
	for (let i = 0; i < distances.length; i++) {
		if (distances[i] < 0) {
			distances[i] = distances[i] * -1;
		}
	}

	const n = receiverPositions.length;

	if (n < 2 || n !== distances.length) {
		throw new Error("Invalid number of receivers or distances.");
	}

	let sumX = 0;
	let sumY = 0;
	let sumWeights = 0;

	for (let i = 0; i < n; i++) {
		const { x, y } = receiverPositions[i];
		const weight = 1 / Math.pow(distances[i], 3);

		sumX += x * weight;
		sumY += y * weight;
		sumWeights += weight;
	}

	const estimatedX = sumX / sumWeights;
	const estimatedY = sumY / sumWeights;

	return { x: estimatedX, y: estimatedY };
}

const findTagPosition = async (req, res, next) => {
	try {
		// get current epoch time
		var today = new Date();
		today = today.valueOf();
		// find all assigned tags

		//console.log("users", users);
		//let userAry = users.map((user) => user.user_id.toString());
		// console.log("userAry", userAry);
		let tags = await DB.read(Bletag, {
			status: "ASSIGNED",
			isActive: true,
			tag_category: { $in: ["attendance", "product"] },
		});
		// console.log("tags find position", tags);
		// loop through all tags
		let resdata = [];
		tags.forEach(async (tag) => {
			let readerpos = await DB.read(
				Blereader,
				{
					number: {
						$in: [
							// check if reader 1 is set or not

							tag.reader_one_number,
							tag.reader_two_number,
							tag.reader_three_number,
							tag.reader_four_number,
						],
					},
				},
				{},
				{ position: 1, number: 1 },
			);
			// sort readerpos array according to reader number
			readerpos.sort((a, b) => {
				return (
					[
						tag.reader_one_number,
						tag.reader_two_number,
						tag.reader_three_number,
						tag.reader_four_number,
					].indexOf(a.number) -
					[
						tag.reader_one_number,
						tag.reader_two_number,
						tag.reader_three_number,
						tag.reader_four_number,
					].indexOf(b.number)
				);
			});
			// console.log("reader POS", readerpos);
			// fetch all reader positions
			const receiverPositions = readerpos.map((reader) => reader.position);

			// last seen reader should be the reader with highest rssi value
			// type casting to number
			//console.log("this is tag", tag);
			// console.log("tag reader1 rssi", tag.reader_one_rssi);
			// console.log("tag reader2 rssi", tag.reader_two_rssi);
			// console.log("tag reader3 rssi", tag.reader_three_rssi);
			//  console.log("tag reader4 rssi", tag.reader_four_rssi);

			let tagreader_one_rssi = parseFloat(tag.reader_one_rssi) || -2000;
			let tagreader_two_rssi = parseFloat(tag.reader_two_rssi) || -2001;
			let tagreader_three_rssi = parseFloat(tag.reader_three_rssi) || -2002;
			let tagreader_four_rssi = parseFloat(tag.reader_four_rssi) || -2003;

			if (
				tagreader_one_rssi > tagreader_two_rssi &&
				tagreader_one_rssi > tagreader_three_rssi &&
				tagreader_one_rssi > tagreader_four_rssi
			) {
				//   console.log("reader one is highest");
				tag.last_seen_reader = tag.reader_one_name;
				tag.last_seen_reader_number = tag.reader_one_number;
			} else if (
				tagreader_two_rssi > tagreader_one_rssi &&
				tagreader_two_rssi > tagreader_three_rssi &&
				tagreader_two_rssi > tagreader_four_rssi
			) {
				//  console.log("reader two is highest");
				tag.last_seen_reader = tag.reader_two_name;
				tag.last_seen_reader_number = tag.reader_two_number;
			} else if (
				tagreader_three_rssi > tagreader_one_rssi &&
				tagreader_three_rssi > tagreader_two_rssi &&
				tagreader_three_rssi > tagreader_four_rssi
			) {
				//   console.log("reader three is highest");
				tag.last_seen_reader = tag.reader_three_name;
				tag.last_seen_reader_number = tag.reader_three_number;
			} else if (
				tagreader_four_rssi > tagreader_one_rssi &&
				tagreader_four_rssi > tagreader_two_rssi &&
				tagreader_four_rssi > tagreader_three_rssi
			) {
				//  console.log("reader four is highest");
				tag.last_seen_reader = tag.reader_four_name;
				tag.last_seen_reader_number = tag.reader_four_number;
			}

			tag.last_seen_time = IST();

			tag.updated_at = IST();

			// const receiverPositions = [
			//   { x: 2, y: 4 },
			//   { x: 40, y: 60 },
			//    ];
			// create a user locations log table where we can store the user location with time clubbing the data with user id for readers and tags

			const rssiValues = [];
			if (tag.reader_one_rssi) rssiValues.push(tag.reader_one_rssi);
			if (tag.reader_two_rssi) rssiValues.push(tag.reader_two_rssi);
			if (tag.reader_three_rssi) rssiValues.push(tag.reader_three_rssi);
			if (tag.reader_four_rssi) rssiValues.push(tag.reader_four_rssi);

			// // Reference RSSI value -41 meaning 1 meter distance

			const referenceRSSI = -24;

			// // Calculate distances for all receivers
			const distances = rssiValues.map((rssi) =>
				Math.pow(10, (rssi - referenceRSSI) / 20),
			);
			// console.log("rssiValues", rssiValues);
			//  console.log("distances", distances);
			// console.log("receiverPositions", receiverPositions);

			if (
				rssiValues.length > 2 &&
				receiverPositions.length == rssiValues.length
			) {
				// const estimatedPosition = await pythoncalculate(
				//   receiverPositions,
				//   rssiValues
				// );
				const estimatedPosition = calculatePosition(
					receiverPositions,
					rssiValues,
				);
				console.log("This is estimated position", estimatedPosition);
				tag.position = { x: estimatedPosition.x, y: estimatedPosition.y };
			}

			// console.log("tag position updated", tag);
			await DB.update(Bletag, {
				query: { _id: tag.id },
				data: tag,
			});
			// make an entry in user log table
			// check if earlier record for this user is with same reader or not if yes then update the record with duration  else create new record with new reader

			let userlog = await DB.readOne(Userlog, {
				user_id: tag.user_id,
				// only latest record
				// date: IST('date'), // to get same date records [not sure to implement]
				orderBy: { _id: -1 },
			});

			// console.log("userlog", userlog);
			/// get id of last seen reader
			if (tag.tag_category === "attendance") {
				if (tag.last_seen_reader_number) {
					var reader = await DB.readOne(Blereader, {
						number: tag.last_seen_reader_number,
					});
					// console.log("reader lst send this", tag.last_seen_reader_number);
					// console.log("reader this", reader);
					let rst = false;
					let rest_user = await DB.readOne(User, {
						_id: tag.user_id,
						restricted_access: { $in: [reader.id] },
					});
					// console.log("rest_user", rest_user);
					if (rest_user) {
						rst = true;
					}
					if (reader.accesslevel === "RESTRICTED") {
						rst = true;
					}
					// console.log("rst", rst);

					if (userlog === null) {
						// create new recordcondition
						// console.log("userlog null");
						// reader restriction for this user

						userlog = await DB.create(Userlog, {
							user_id: tag.user_id,
							location: tag.location,
							reader: reader.id,
							time: formatTime(new Date()),
							date: formatDate(new Date()),
							duration: 0,
							is_restricted: rst,
							notified: false,
							email_notified: false,
							sms_notified: false,
							alertcategory: reader.alertcategory,
							isActive: true,
							created_at: IST(),
							updated_at: IST(),
						});
					} else if (
						JSON.stringify(userlog.reader) !== JSON.stringify(reader.id)
					) {
						//console.log("userlog not null");

						// console.log("userlog.reader", JSON.stringify(userlog.reader));
						//console.log("reader.id", JSON.stringify(reader.id));

						//
						let alertcategory = await DB.readOne(Alertcategory, {
							name: "AWAY_FROM_LOCATION",
						});
						if (alertcategory.id == userlog.alertcategory) {
							var today = new Date();
							today = today.valueOf();

							var last_seen = new Date(userlog.created_at);

							last_seen = last_seen.valueOf();

							var diffMs = today - last_seen;
							 
							var minutes = Math.floor(diffMs / 60000);

							userlog = await DB.update(Userlog, {
								query: { _id: userlog.id },
								data: {
									duration: minutes,
									date: formatDate(new Date()),
								},
							});
						}
						// create new record
						userlog = await DB.create(Userlog, {
							user_id: tag.user_id,
							location: tag.location,
							reader: reader.id,
							time: formatTime(new Date()),
							date: formatDate(new Date()),
							duration: 0,
							is_restricted: rst,
							notified: false,
							email_notified: false,
							sms_notified: false,
							alertcategory: reader.alertcategory,
							isActive: true,
							created_at: IST(),
							updated_at: IST(),
						});
					} else {
						// console.log("userlog not null2");
						// update record
						// add duration to the record
						// console.log("userlog null222", userlog);
						var today = new Date();
						today = today.valueOf();

						var last_seen = new Date(userlog.updated_at);

						last_seen = last_seen.valueOf();

						var diffMs = today - last_seen;
						var minutes = Math.floor(diffMs / 60000);
						userlog = await DB.update(Userlog, {
							query: { _id: userlog.id },
							data: {
								duration: minutes,
								date: formatDate(new Date()),
								is_restricted: rst,
								updated_at: IST()
							},
						});
					}

					// update attendance with last activity time
				}
				resdata.push(
					"Tag:" +
						tag.name +
						" Position:" +
						tag.position.x +
						"," +
						tag.position.y,
				);
			}
		});
		Response.success(res, {
			data: resdata,
			message: "Tag position updated!",
		});
	} catch (error) {
		next(error);
	}
};

const getRouters = async (req, res, next) => {
	try {
		let query = req.query.location ? { location: req.query.location } : {};

		let data = await DB.read(
			Blereader,
			query,
			{},
			{ position: 1, name: 1, status: 1, number: 1 },
		);
		return Response.success(res, {
			data: data,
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
 * @returns { Response instance with user data / error }
 */
const getAssignedBleTags = async (req, res, next) => {
	try {
		let query = {};
		let sort = { _id: -1 };
		let pagination = {};

		//? request filters
		if (req.query?.receiver_number) query.number = req.query?.receiver_number;
		//  console.log("query-------", query);
		let reader = await DB.readOne(Blereader, query);
		// how to check for blank object in javascript  ??
		//console.log("reader-------", reader);
		if (reader === null) {
			return Response.success(res, {
				data: [],
				message: "reader not found !",
			});
		}

		let tags = await DB.read(Bletag, {
			location: reader.location,
			status: "ASSIGNED",
			isActive: true,
			tag_category: { $in: ["attendance", "product"] },
		});

		tags = tags.map((tag) => tag.mac.toLowerCase());
		// console.log(tags);
		// convert all tags to lowercase

		await DB.update(Blereader, {
			query: { _id: reader.id },
			data: { last_seen_time: IST(), status: "ONLINE" },
		});

		Response.success(res, {
			data: tags,
			message: "data sent !",
		});
	} catch (error) {
		next(error);
	}
};

const checkOnlineStatusCron = async (req, res, next) => {
	try {
		//  console.log("cron started");
		let readers = await DB.read(
			Blereader,
			{},
			{},
			{ last_seen_time: 1, name: 1 },
		);
		readers.forEach(async (reader) => {
			// check if last seen time key is present or not

			if (!reader.last_seen_time) {
				await DB.update(Blereader, {
					query: { _id: reader.id },
					data: { status: "OFFLINE" },
				});
				return;
			}

			var today = new Date();

			today = today.valueOf();

			var last_seen = new Date(reader.last_seen_time);

			last_seen = last_seen.valueOf();

			var diffMs = today - last_seen;

			var minutes = Math.floor(diffMs / 60000);
			// console.log(reader.name, "----Time--->", minutes);
			if (minutes > 5) {
				await DB.update(Blereader, {
					query: { _id: reader.id },
					data: { status: "OFFLINE" },
				});
			} else {
				await DB.update(Blereader, {
					query: { _id: reader.id },
					data: { status: "ONLINE" },
				});
			}
		});
		Response.success(res, {
			data: {},
			message: "status updated !",
		});
	} catch (error) {
		next(error);
	}
};

function pythoncalculate(receiverPositions, rssiValue) {
	return new Promise((resolve, reject) => {
		try {
			//  console.log("Python Calculate");

			// convert receiverPositions to this format ["2,3","4,5"] for python script
			let referencePoints = [];
			for (let i = 0; i < receiverPositions.length; i++) {
				referencePoints.push(
					receiverPositions[i].x + "," + receiverPositions[i].y,
				);
			}
			// convert rssiValue to Positive
			for (let i = 0; i < rssiValue.length; i++) {
				if (rssiValue[i] < 0) {
					rssiValue[i] = rssiValue[i] * -1;
				}
			}
			// console.log("receiverPositionsArray--------", referencePoints);

			// console.log("rssiValues Array", rssiValue);
			const pythonScriptPath = path.resolve(__dirname, "trilateration.py");

			// Command to execute the Python script with command-line arguments
			const pythonProcess = spawn("python3", [
				pythonScriptPath,
				...rssiValue,
				...referencePoints,
			]);
			let dataClient;
			// Listen for data from the Python script
			pythonProcess.stdout.on("data", (data) => {
				//console.log(`Python Script Output: ${data}`);
				dataClient = `${data}`;
			});

			// Listen for errors from the Python script
			pythonProcess.stderr.on("data", (data) => {
				// console.error(`Error from Python Script: ${data}`);
				reject(data);
			});
			pythonProcess.on("close", (code) => {
				// console.log(`child process close all stdio with code ${code}`);
				// send data to client
				let [x, y] = `${dataClient}`.split(",");
				// console.log("dataClient", x, y);

				resolve({ x: parseFloat(x), y: parseFloat(y) });
			});
		} catch (error) {
			reject(error);
		}
	});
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
	getAssignedBleTags,
	postTagLocation,
	update,
	remove,
	createExcel,
	ExcelDownload,
	getRouters,
	checkOnlineStatusCron,
	pythoncalculate,
	findTagPosition,
};
