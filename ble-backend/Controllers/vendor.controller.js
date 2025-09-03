const XLSX = require("xlsx");

const Response = require("../Helpers/response.helper");
const { IST } = require("../Helpers/dateTime.helper");

const { generateCustomError } = require("../Helpers/error.helper");
const AuthHelper = require("../Helpers/auth.helper");
const DB = require("../Helpers/crud.helper");

const Vendor = require("../Database/Models/vendor.model");
const Role = require("../Database/Models/role.model");

const { makeLog, readLog } = require("../Helpers/dbLog.helper");
const { uploadFile, getTempUrl } = require("../Helpers/aws.helper");
const { sendMail } = require("../Helpers/transport.helper");

const axios = require("axios");
const FormData = require("form-data");

/**
 *
 * @param {object} data created vendor data object from FPS
 * @returns boolean
 * @description creates the same vendor in Holibook which is created in FPS
 */
async function createVendorInHolisol(data, documents) {
	return new Promise(async (resolve, reject) => {
		try {
			const formData = new FormData();
			const bodydata = {
				typeOfUser: "1",
				name_of_entity: data.entity_name,
				gst_regist: data.gst_no ? "Yes":"No",
				gstin_no: data.gst_no || "",
				countryCode: "105",
				currencyCode: data.currency || "INR",
				pin_code: data.billing_pin_code || "",
				billingaddress: data.billing_address || "",
				corr_pin_code: data.correspondence_pin_code || "",
				correspondence_address: data.correspondence_address || "",
				ware_pin_code: "110085",
				warehouse_address: "Warehouse/Workstation Address",
				organisation_type: "Sole Proprietorship",
				contact_person: data.primary_contact_name || "Contact Person tyagi",
				mobile_no: data.primary_phone || "9540400844",
				email_id: data.primary_email || "shakher02.kumar@holisollogistics.com",
				contact_persons: data.secondary_contact_name || "",
				mobile_nos: data.secondary_phone || "",
				email_ids: data.secondary_email || "",
				landline_no: "",
				holibook_ctc: data.contact_person,
				pan_no: data.pan_card_no || "",
				name_pan: data.pan_name || "",
				cin_no: data.cin_no || "",
				msme_yesno: data.msme_no ? "Yes" : "No",
				msme_registration: data.msme_no || "",
				bank_name: data.bank_name || "",
				bank_branch_name: data.branch_name || "",
				bank_branch_address: data.branch_address || "",
				account_holder_name: data.account_holder || "",
				account_type: "Saving Account" || data.account_type,
				account_no: data.account_number || "",
				ifsc_code: data.ifsc_code || "",
				swift_code: data.swift_code || "",
				aggregateturnover: "0" || data.aggregate_annual_turnover,
				signatory_name: "Shakher FPS",
			};

			if (documents.gst_certificate)
				formData.append(
					"img_gst_certificate",
					documents.gst_certificate[0].buffer,
					{
						filename: documents.gst_certificate[0].originalname,
						contentType: documents.gst_certificate[0].mimetype,
					},
				);

			if (documents.incorporation_certificate)
				formData.append(
					"img_incorporation",
					documents.incorporation_certificate[0].buffer,
					{
						filename: documents.incorporation_certificate[0].originalname,
						contentType: documents.incorporation_certificate[0].mimetype,
					},
				);
			if (documents.msme_certificate)
				formData.append("img_msme", documents.msme_certificate[0].buffer, {
					filename: documents.msme_certificate[0].originalname,
					contentType: documents.msme_certificate[0].mimetype,
				});

			if (documents.pan)
				formData.append("img_pan_no", documents.pan[0].buffer, {
					filename: documents.pan[0].originalname,
					contentType: documents.pan[0].mimetype,
				});
			if (documents.cancelled_cheque)
				formData.append(
					"img_cheque_copy",
					documents.cancelled_cheque[0].buffer,
					{
						filename: documents.cancelled_cheque[0].originalname,
						contentType: documents.cancelled_cheque[0].mimetype,
					},
				);

			Object.keys(bodydata).filter((formKey) => {
				formData.append(formKey, bodydata[formKey]);
			});
			const response = await axios.post(
				"https://holitest1.holisollogistics.com/api/srf_registration",
				formData,
				{
					headers: {
						Authorization:
							"Basic " +
							Buffer.from(
								`${process.env.HOLIBOOK_USERNAME}:${process.env.HOLIBOOK_PASSWORD}`,
							).toString("base64"),
						"Content-Type": `multipart/form-data; boundary=${formData._boundary}`,
					},
				},
			);
			resolve(response);
		} catch (error) {
			console.log("in request promise ", error?.response?.data || error);
			reject(error);
		}
	});
}

/**
 *
 * @param {Express Request} req
 * @param {Express Response} res
 * @param {Express Error Handler} next
 * @description stores vendor deatils in DB
 */
async function create(req, res, next) {
	try {
		// console.log(req.body);
		// unique email check
		await DB.isUnique(
			Vendor,
			{ primary_email: req.body.primary_email },
			"email",
		);
		if (req.body.secondary_email) {
			await DB.isUnique(
				Vendor,
				{ secondary_email: req.body.secondary_email },
				"email",
			);
		}
		await DB.isUnique(
			Vendor,
			{ entity_name: req.body.entity_name },
			"Entity Name",
		);
		if (req.body.gst_no) {
			await DB.isUnique(Vendor, { gst_no: req.body.gst_no }, "GST");
		}
		await DB.isUnique(
			Vendor,
			{ primary_phone: req.body.primary_phone },
			"phone",
		);
		if (req.body.secondary_phone) {
			await DB.isUnique(
				Vendor,
				{ secondary_phone: req.body.secondary_phone },
				"phone",
			);
		}
		if (req.body.cin_no) {
			await DB.isUnique(Vendor, { cin_no: req.body.cin_no }, "CIN");
		}
		if (req.body.msme_no) {
			await DB.isUnique(Vendor, { msme_no: req.body.msme_no }, "MSME");
		}
		await DB.isUnique(
			Vendor,
			{ account_number: req.body.account_number },
			"Account No.",
		);
		if (req.body.pan_card_no)
			await DB.isUnique(
				Vendor,
				{ pan_card_no: req.body.pan_card_no },
				"PAN No.",
			);

		// TODO: make sure to set role as VENDOR if it is not ADMIN
		let role;
		if (req.body?.role) role = req.body.role;
		else {
			role = await DB.read(Role, { role: "VENDOR" });
			role = role[0].id;
		}

		// hash password
		const passwordHash = await AuthHelper.generateHash(req.body.password);

		// documents upload to aws
		let pan, gst, incorporation_certificate, msme_certificate, cancelled_cheque;
		if (req.files.pan) pan = await uploadFile(req.files.pan, "PAN");
		if (req.files.gst_certificate)
			gst = await uploadFile(req.files.gst_certificate, "GST");
		if (req.files.incorporation_certificate)
			incorporation_certificate = await uploadFile(
				req.files.incorporation_certificate,
				"INCORPORATION",
			);
		if (req.files.msme_certificate)
			msme_certificate = await uploadFile(req.files.msme_certificate, "MSME");
		if (req.files.cancelled_cheque)
			cancelled_cheque = await uploadFile(req.files.cancelled_cheque, "CHEQUE");

		// create user
		let createdUser = await DB.create(Vendor, {
			...req.body,
			password: passwordHash,
			role,
			pan: pan,
			gst_certificate: gst,
			incorporation_certificate: incorporation_certificate,
			cancelled_cheque: cancelled_cheque,
			msme_certificate: msme_certificate,
			legal_validation: false,
			finance_validation: false,
			created_at: IST(),
			updated_at: IST(),
		});
		const documents = {
			...req.files,
		};

		//sending response
		Response.success(res, {
			data: {
				name: createdUser.entity_name,
				email: createdUser.primary_email || null,
				phone: createdUser.primary_phone || null,
				id: createdUser.id,
			},
			message:
				"Thank you for your registration request ! We will get back to you soon.",
		});

		let hbVendor = await createVendorInHolisol(createdUser, documents); //! creating user in holibook

		if (!hbVendor?.data?.success) 
			await makeLog({
				text: "unable to create vendor in Holibook !",
				error: hbVendor?.data?.errormsg?.error || hbVendor?.data?.errormsg || error?.message || 'unknown error 🫠',
				user: req?.auth?.user_id,
				vendor: createdUser.id,
				by: createdUser.id,
				created_at: IST(),
			});
		

		try { 
			if (hbVendor?.data?.data?.vendor_code)
				await DB.update(Vendor, {
					query: {
						_id: createdUser.id,
					},
					data: {
						vendor_id: hbVendor?.data?.data?.vendor_code || 'FPS000010',
						updated_at: IST(),
					}
				});

			await sendMail({
				to: createdUser.primary_email,
				subject: "Registration request update",
				text: `Your application for vendor registration has been submitted.Your Unique VendorID is ${hbVendor?.data?.data?.vendor_code || createdUser.id}. Our team will verify your documents  and get back to you within 72 hours with the next steps. In case of any queries, you may reach out to us admin@holisol.com / 1234567890.`,
				attachmentName:
					"https://fps-holisol.s3.ap-south-1.amazonaws.com/images/public/file-1687330792938-270817346.png",
				attachment: true,
			});
			//logging vendor creation
			await makeLog({
				text: "vendor creation request raised",
				user: req?.auth?.user_id,
				vendor: createdUser.id,
				by: createdUser.id,
				created_at: IST(),
			});
		}
		catch (error) {
			console.log('error while sending mail ', error);
		}
	
	} catch (error) {
		next(error);
	}
}

async function update(req, res, next) {
	try {
		const regEx = /^[0-9a-fA-F]{24}$/;

		if (!(req.params.id && regEx.test(req.params.id)))
			await generateCustomError(
				"Invalid data !",
				"bad_request",
				400,
				"clientError",
			);
		let update = await DB.update(Vendor, {
			query: {
				_id: req.params.id,
			},
			data: {
				aadhar: req.body.aadhar,
				pan: req.body.pan,
				license: req.body.license,
				check: req.body.cheque,
				updated_at: IST(),
			},
		});
		return Response.success(res, {
			data: {
				data: { ...req.body, update },
			},
			message: "Vendor Updated !",
		});
	} catch (error) {
		next(error);
	}
}

/**
 *
 * @param {Express Request} req
 * @param {Express Response} res
 * @param {Express Error handler} next
 * @description fetches a single vendor with temporary(30 mins) uri for vendor docs
 */
async function getSingleVendor(req, res, next) {
	try {
		const id = req.params?.id;
		const vendor = await DB.population(
			Vendor,
			{
				queryString: { _id: id },
				queryExclude: { role: 0, password: 0, __v: 0 },
				popString: "vehicle_type lane",
				popExclude: { __v: 0, created_at: 0, updated_at: 0 },
				sort: { _id: -1 },
			},
			{},
		);
		if (vendor.length) {
			const logs = await readLog({ vendor: id }, { created_at: -1 });
			vendor[0].logs = logs; //? adding logs
		}

		if (!vendor.length)
			await generateCustomError(
				"Invalid vendor id !",
				"bad_request",
				400,
				"clientError",
			);

		if (vendor[0].gst_certificate)
			vendor[0].gst_certificate = await getTempUrl(vendor[0].gst_certificate);
		if (vendor[0].pan) vendor[0].pan = await getTempUrl(vendor[0].pan);
		if (vendor[0].incorporation_certificate)
			vendor[0].incorporation_certificate = await getTempUrl(
				vendor[0].incorporation_certificate,
			);
		if (vendor[0].msme_certificate)
			vendor[0].msme_certificate = await getTempUrl(vendor[0].msme_certificate);
		if (vendor[0].cancelled_cheque)
			vendor[0].cancelled_cheque = await getTempUrl(vendor[0].cancelled_cheque);

		Response.success(res, { data: vendor });
	} catch (error) {
		next(error);
	}
}

async function read(req, res, next) {
	try {
		let query = {};
		let sort = { _id: -1 };
		let pagination = {};

		switch (req.auth.role.name) {
			case "ADMIN":
				query = {
					$or: [{ legal_validation: false }, { finance_validation: false }],
				};
				break;
			case "LEGAL":
				query = { legal_validation: false };
				break;
			case "FINANCE":
				query = { finance_validation: false };
				break;
			case "DEVELOPER":
				query = {
					$or: [{ legal_validation: false }, { finance_validation: false }],
				};
				break;
			default:
				await generateCustomError(
					"Client error",
					"bad_request",
					400,
					"clientError",
				);
				break;
		}

		//? filters
		if (req.query?.get === "all") query = {};
		if (req.query?.get === "approved") query = { finance_validation: true };
		if (req.query?.get === "non-approved")
			query = { finance_validation: false, rejected: false };
		if (req.query?.get === "rejected") query = { rejected: true };

		if (req.query?.email)
			query = {
				...query,
				$or: [
					{ primary_email: req.query.email },
					{ secondary_email: req.query.email },
				],
			};
		if (req.query?.phone)
			query = {
				...query,
				$or: [
					{ primary_phone: req.query.phone },
					{ secondary_phone: req.query.phone },
				],
			};
		if (req.query?.name)
			query = {
				...query,
				$or: [
					{ primary_contact_name: req.query.name },
					{ secondary_contact_name: req.query.name },
				],
			};
		if (req.query?.bank) query.bank_name = req.query.bank;
		if (req.query?.order_by)
			sort = {
				[req.query.order_by === "id" ? "_id" : req.query.order_by]:
					(req?.query?.sort === "asc" ? 1 : -1) || -1,
			};

		//? pagination
		if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);
		if (req?.query?.page)
			pagination.skip =
				parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

		const count = await DB.getCount(Vendor, query);

		//? DB query
		const vendors = await DB.population(
			Vendor,
			{
				queryString: query,
				sort,
				queryExclude: { role: 0, password: 0, __v: 0 },
				popString: "vehicle_type lane",
				popExclude: { __v: 0, created_at: 0, updated_at: 0 },
			},
			pagination,
		);

		//? response
		return Response.success(res, {
			data: { vendors },
			count,
		});
	} catch (error) {
		next(error);
	}
}

async function approveLocal(req, res, next) {
	try {
		const id = req.params?.id;
		const role = req.auth?.role?.name;
		const status = req.body?.status;

		if (!id || !role)
			await generateCustomError(
				"invalid data",
				"bad_request",
				400,
				"clinetError",
			);
		let body = {};
		let message;
		let logText;

		const vendor = await DB.read(Vendor, { _id: id });

		switch (role) {
			case "DEVELOPER":
				body.legal_validation = status;
				body.finance_validation = status;
				body.rejected = !status;
				message = `legal and finance document ${
					status ? "approved" : "rejected"
				}  !`;
				logText = `legal and finance document ${
					status ? "approved" : "rejected"
				} by developer (${req.body.reason})!`;
				break;
			case "ADMIN":
				body.legal_validation = status;
				body.finance_validation = status;
				body.rejected = !status;
				message = `legal and finance document ${
					status ? "approved" : "rejected"
				}  !`;
				logText = `legal and finance document ${
					status ? "approved" : "rejected"
				} by admin (${req.body.reason})!`;
				break;
			case "LEGAL":
				body.legal_validation = status;
				body.rejected = !status;
				message = `legal documents ${status ? "approved" : "rejected"} !`;
				logText = `legal document ${
					status ? "approved" : "rejected"
				} by Legal department (${req.body.reason})!`;
				break;
			case "FINANCE":
				body.finance_validation = status;
				body.rejected = !status;
				message = `finance documents ${status ? "approved" : "rejected"} !`;
				logText = `finance document ${
					status ? "approved" : "rejected"
				} by finance department (${req.body.reason})!`;
				break;
			default:
				await generateCustomError(
					"invalid data",
					"bad_request",
					400,
					"clinetError",
				);
				break;
		}

		await DB.update(Vendor, { query: { _id: id }, data: body });
		await makeLog({
			text: logText,
			user: req?.auth?.user_id,
			vendor: id,
			by: id,
			created_at: IST(),
		});

		const logs = await readLog(
			{ $and: [{ user: req.auth.user_id }, { vendor: id }] },
			{ _id: -1 },
		);

		Response.success(res, { message, data: { ...body, logs } });

		if (status && vendor[0].primary_email)
			await sendMail(
				{
					to: vendor[0].primary_email || "vasu.grover@coderootz.com",
					subject: "Registration request update",
					text: "Welcome to FPS, your registration request has been approved, Welcome onboard !",
				},
				"welcome.accept",
			);
		else if (!status && vendor[0].primary_email)
			await sendMail(
				{
					to: vendor[0].primary_email || "vasu.grover@coderootz.com",
					subject: "Registration request update",
					text: `Welcome to FPS,  your registration request got rejected, please update your documnets and try again with a fresh registration !  Reason: ${req.body.reason}`,
					attachmentPath:
						"https://fps-holisol.s3.ap-south-1.amazonaws.com/images/public/file-1687330792938-270817346.png",
					attachmentName:
						"https://fps-holisol.s3.ap-south-1.amazonaws.com/images/public/file-1687330792938-270817346.png",
					attachment: true,
				},
				"welcome.reject",
			);
		else
			await generateCustomError(
				"invalid data",
				"bad_request",
				400,
				"clientError",
			);
	} catch (error) {
		next(error);
	}
}

async function approve(req, res, next) {
	try {
		if (!req.params.vendor_id)
			await generateCustomError(
				"Invalid Data !",
				"bad_request",
				400,
				"clientError",
			);

		const vendor = await DB.read(Vendor, { vendor_id: req.params.vendor_id });
		if (!vendor.length)
			await generateCustomError(
				"No vendor found for given vendor id !",
				"bad_request",
				400,
				"clientError",
			);

		if (vendor[0].finance_validation)
			return Response.success(res, {
				data: {
					entity_name: vendor[0].entity_name,
					email: vendor[0].primary_email || null,
					phone: vendor[0].primary_phone || null,
					vendor_id: vendor[0].vendor_id,
				},
				message: "Vendor already approved !",
			});

		await DB.update(Vendor, {
			query: {
				_id: vendor[0].id,
			},
			data: {
				finance_validation: req.body.approved,
				rejected: req.body.approved ? false : true,
				rejection_reason: req.body?.rejection_reason || "",
				updated_at: IST(),
			},
		});
		await makeLog({
			text: `${req.body.approved ? "Approved" : "Rejected"} by holibook team !`,
			user: req?.auth?.user_id,
			vendor: vendor[0].id,
			by: req?.auth?.user_id,
			created_at: IST(),
		});

		// response for api_user
		Response.success(res, {
			data: {
				entity_name: vendor[0].entity_name,
				email: vendor[0].primary_email || null,
				phone: vendor[0].primary_phone || null,
				vendor_id: vendor[0].vendor_id,
			},
			message: "Vendor data updated !",
		});

		//send approval/rejection mail
		if (req.body.approved && vendor[0].primary_email)
			await sendMail(
				{
					to: vendor[0].primary_email || "vasu.grover@coderootz.com",
					subject: "Registration request update",
					text: `Hello ${vendor[0].entity_name}, welcome to FPS, your registration request has been approved, Welcome onboard !`,
				},
				"welcome.accept",
			);
		else if (!req.body.approved && vendor[0].primary_email)
			await sendMail(
				{
					to: vendor[0].primary_email || "vasu.grover@coderootz.com",
					subject: "Registration request update",
					text: `Hello ${vendor[0].entity_name},  your registration request got rejected, please update your documnets and try again with a fresh registration ! Reason: ${req.body?.rejection_reason}`,
					attachmentPath:
						"https://fps-holisol.s3.ap-south-1.amazonaws.com/images/public/file-1687330792938-270817346.png",
					attachmentName:
						"https://fps-holisol.s3.ap-south-1.amazonaws.com/images/public/file-1687330792938-270817346.png",
					attachment: true,
				},
				"welcome.reject",
			);
		else
			await generateCustomError(
				"invalid data",
				"bad_request",
				400,
				"clientError",
			);
	} catch (error) {
		next(error);
	}
}

async function fileUpload(req, res, next) {
	try {
		const vendorId = req.params?.id;
		if (!vendorId)
			await generateCustomError(
				"Invalid data !",
				"bad_request",
				400,
				"clientError",
			);
		if (req?.files && req?.files.length && req?.files.length !== 4)
			await generateCustomError(
				"Missing data !",
				"bad_request",
				400,
				"clientError",
			);

		// const aadhar = await uploadFile(req.files.aadhar, "AADHAR", vendorId);
		const pan = await uploadFile(req.files.pan, "PAN", vendorId);
		// const license = await uploadFile(req.files.license, "LICENSE", vendorId);
		const gst = await uploadFile(req.files.gst, "CHEQUE", vendorId);

		const vendordata = await DB.read(Vendor, { _id: vendorId });

		await DB.update(Vendor, {
			query: { _id: vendorId },
			data: { aadhar, pan, license, check: cheque },
		});
		Response.success(res, { data: { aadhar, pan, license, cheque } });
		try {
			await sendMail({
				to: vendordata[0].email,
				subject: "Registration request update",
				text: `Your application for vendor registration has been submitted.Your Unique VendorID is ${vendorId}. Our team will verify your documents  and get back to you within 72 hours with the next steps. In case of any queries, you may reach out to us admin@holisol.com / 123456789.`,
				attachmentName:
					"https://fps-holisol.s3.ap-south-1.amazonaws.com/images/public/file-1687330792938-270817346.png",
				attachment: true,
			});
		} catch (error) {
			console.log(error);
		}
	} catch (error) {
		next(error);
	}
}

async function hbVednorUpload(req, res, next) {
	try {
		// console.log(req.file);
		if (!req?.file && !(req.file?.size > 0))
			await generateCustomError(
				"Missing data !",
				"bad_request",
				400,
				"clientError",
			);
		const mimeTypes = [
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			"application/vnd.ms-excel",
			"text/csv",
			"application/vnd.oasis.opendocument.spreadsheet",
			"application/vnd.ms-excel.sheet.binary.macroenabled.12",
		];
		if (!mimeTypes.includes(req.file.mimetype))
			await generateCustomError(
				"Please upload a a valid file type, (.xlsx, .xls, .csv, .ods, .xlsb)!",
				"bad_request",
				422,
				"clientError",
			);
		const headers = [
			"Entity Name",
			"Country",
			"Currency",
			"Primary Name",
			"Primary Email",
			"Primary Phone",
			"Billing Address",
			"Billing Pin Code",
			"Correspondence Address",
			"Bank Name",
			"Branch Name",
			"Branch Address",
			"Account Holder Name",
			"Account Type",
			"Account Number",
			"IFSC Code",
			"Org. Type",
			"CIN. Number",
			"SWIFT Code",
			"Aggregate Annual Turnover",
			"MSME Number",
			"PAN Name",
			"PAN Number",
			"GST Number",
		];
		const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
		const worksheet = workbook.Sheets[workbook.SheetNames[0]];
		const excelData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

		if (!excelData.length)
			await generateCustomError(
				"Empty file !",
				"bad_request",
				400,
				"clientError",
			);
		const missingHeader = [];

		headers.filter((columnName) => {
			if (!excelData[0].includes(columnName)) missingHeader.push(columnName);
		});

		if (missingHeader.length) return Response.error(res, {
			data: { error: missingHeader },
			error: {
				message: "🤨 file missing column names !",
				data: missingHeader
			},
			message: "🤨 file missing column names !",
			status: 400
		});

		Response.success(res, { data: excelData });
	} catch (error) {
		next(error);
	}
}

module.exports = {
	create,
	fileUpload,
	update,
	read,
	approveLocal,
	approve,
	getSingleVendor,
	hbVednorUpload,
};
