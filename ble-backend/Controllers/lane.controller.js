const DB = require("../Helpers/crud.helper");
const Lane = require("../Database/Models/route.model");
const XLSX = require('xlsx');
const Response = require("../Helpers/response.helper");
const { IST } = require("../Helpers/dateTime.helper");
const { generateCustomError } = require("../Helpers/error.helper");

const csv = require("csvtojson");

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
					type: 'Point',
					coordinates: [from_loc[0], from_loc[1]]
				},
				to_location: {
					type: 'Point',
					coordinates: [to_loc[0], to_loc[1]]
				},
				// created_by: req.body.userid,
				created_at: IST(),
				updated_at: IST()
			});
		}
		//array conversion if not an array
		if (!datalane instanceof Array) datalane = [{ ...datalane }];

		Response.success(res, {
			data: datalane[0],
			message: 'lane created successfully !'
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
 * @returns { Response instance with lane data / error }
 */
async function create(req, res, next) {
	try {
		await DB.isUnique(Lane, { from: req.body.from_city ,to:req.body.to_city}, 'Lane');
		let data = await DB.create(Lane, {
			country:req.body.country,
			from: req.body.from_city,
			from_city_id: req.body.from_city_id,
			from_state_id: req.body.from_state_id,
			to: req.body.to_city,
			to_city_id: req.body.to_city_id,
			to_state_id: req.body.to_state_id,
			from_location: {
				type: 'Point',
				coordinates: req.body.from_lat_lng //[lng, lat]
			},
			to_location: {
				type: 'Point',
				coordinates: req.body.to_lat_lng //[lng, lat]
			},
			isActive: true,
			created_at: IST(),
			updated_at: IST()
		});
		Response.success(res, {
			data: data[0],
			message: "Lane created successfully",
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

		//? request filters
		if (req.query?.id)
			query._id = req.query?.id;
		
		if (req.query?.country_id)
			query.country = req.query?.country_id;
		
		if (req.query.sort && req.query.orderBy)
			sort = { [req.query.orderBy]: req.query?.sort === 'asc' ? 1 : -1 };
		
		if (!req.query?.all)
			query.isActive = true;
		
		//? pagination
		if (req?.query?.offset)
			pagination.limit = parseInt(req?.query?.offset, 10);

		if (req?.query?.page)
			pagination.skip = ((parseInt(req?.query?.page, 10))) * parseInt(req?.query?.offset, 10) || 0;
		
		const data = await DB.read(Lane, query, pagination, {
			created_at: 0,
			updated_at: 0,
			__v: 0
		}, sort);

		Response.success(res, {
			data: { data },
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
		//console.log(req.body);
		if (!req.params.id)
			generateCustomError("Invalid data !", "BAD_REQUEST", 400, "clientError");

		let data = {};
		if(req.body.country) data.country=req.body.country; 
		if (req.body?.from_city) data.from = req.body.from_city;
		if (req.body?.to_city) data.to = req.body.to_city;
		if (req.body?.from_lat_lng) data.from_location = {
			type: 'Point',
			coordinates: req.body.from_lat_lng
		}
		if (req.body?.to_lat_lng) data.to_location = {
			type: 'Point',
			coordinates: req.body.to_lat_lng
		}

		if (req.body.to_city_id) data.to_city_id = req.body.to_city_id;
		if (req.body.from_city_id) data.from_city_id = req.body.from_city_id;

		if (req.body.to_state_id) data.to_state_id = req.body.to_state_id;
		if (req.body.from_state_id) data.from_state_id = req.body.from_state_id;
		// console.log(req.body.isActive)
		if ('isActive' in req.body) data.isActive = req.body.isActive;

		data.updated_at = IST();

		await DB.update(Lane, { query: { _id: req.params.id }, data });
		return Response.success(res, {
			data: { updated: true },
			message: "lane updated !",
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
		await DB.remove(Lane, { _id: req.params.id, is_deleted: true });
		return Response.success(res, {
			data: [],
			message: "role removed !",
		});
	} catch (error) {
		next(error);
	}
};

async function ExcelDownload(req, res) {
	const workbook = XLSX.utils.book_new();
	const worksheet = XLSX.utils.aoa_to_sheet([
		['from', 'to', 'from_location', 'to_location'],
		['', '', "[Enter Lang,Enter Lat]", "[Enter Lang,Enter Lat]"]
	]);
	XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
	const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

	res.setHeader('Content-Disposition', 'attachment; filename=yourfile.xlsx');
	res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
	res.send(buffer);
}
module.exports = {
	create,
	read,
	update,
	remove,
	createExcel,
	ExcelDownload
};
