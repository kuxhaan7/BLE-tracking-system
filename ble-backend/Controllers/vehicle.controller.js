const Truck = require("../Database/Models/Truck.model");
const Response = require("../Helpers/response.helper");
const DB = require("../Helpers/crud.helper");
const { IST } = require("../Helpers/dateTime.helper");

async function create(req, res, next) {
  try {
    let createdVehicle = await DB.create(Truck, {
      vehicle_type: req.body?.vehicle_type,
      l_feet: req.body?.l_feet || null,
      b_feet: req.body?.b_feet || null,
      h_feet: req.body?.h_feet,
      capacity_kgs: req.body.capacity_kgs || null,
      cft: req.body?.cft || null,
      cbm: req.body?.cbm || null,
      isActive: true,
      created_at: IST(),
      updated_at: IST(),
    });
    if (!(createdVehicle instanceof Array))
      createdVehicle = [{ ...createdVehicle }];
    Response.success(res, {
      data: {
        vehicle_type: createdVehicle[0].vehicle_type,
        l_feet: createdVehicle[0].l_feet || null,
        b_feet: createdVehicle[0].b_feet || null,
        h_feet: createdVehicle[0].h_feet || null,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function read(req, res, next) {
  try {
    let query = {};
    let sort = { _id: -1 };
    let pagination = {};

    //? request filters
    if (req.query?.id) query._id = req.query?.id;

    if (req.query.sort && req.query.orderBy)
      sort = { [req.query.orderBy]: req.query?.sort === "asc" ? 1 : -1 };

    if (!req.query?.all) query.isActive = true;

    //? pagination
    if (req?.query?.offset) pagination.limit = parseInt(req?.query?.offset, 10);

    if (req?.query?.page)
      pagination.skip =
        parseInt(req?.query?.page, 10) * parseInt(req?.query?.offset, 10) || 0;

    let vehicles = await DB.read(Truck, query, pagination, {}, sort);

    if (!vehicles instanceof Array) vehicles = [{ ...vehicles }];
    Response.success(res, {
      data: { vehicles },
    });
  } catch (error) {
    next(error);
  }
}
const update = async (req, res, next) => {
  try {
    if (!req.params.id) {
      generateCustomError("Invalid data !", "BAD_REQUEST", 400, "clientError");
    }
    let data = {};
    if ("isActive" in req.body) data.isActive = req.body.isActive;

    data.updated_at = IST();

    await DB.update(Truck, { query: { _id: req.params.id }, data });
    return Response.success(res, {
      data: { updated: true },
      message: "vehicle updated !",
    });
  } catch (error) {
    next(error);
  }
};

const postTagLocation = async (req, res, next) => {
  try {
    // console.log("post tag location req.body", req.body);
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
        reader_four_time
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
    // get current epoch time
    var today = new Date();
    today = today.valueOf();

    // compare current time with reader one time, if difference is more than 5 minutes then set reader one to null
    var reader_one_time = new Date(tag.reader_one_time);

    reader_one_time = reader_one_time.valueOf();

    var diffMs = today - reader_one_time;
    if (diffMs > 300000) {
      tag.reader_one_number = "";
      tag.reader_one_name = "";
      tag.reader_one_rssi = "";
      tag.reader_one_time = "";
    }

    // compare current time with reader two time, if difference is more than 5 minutes then set reader two to null
    var reader_two_time = new Date(tag.reader_two_time);
    reader_two_time = reader_two_time.valueOf();
    var diffMs = today - reader_two_time;
    if (diffMs > 300000) {
      tag.reader_two_number = "";
      tag.reader_two_name = "";
      tag.reader_two_rssi = "";
      tag.reader_two_time = "";
    }

    // compare current time with reader three time, if difference is more than 5 minutes then set reader three to null
    var reader_three_time = new Date(tag.reader_three_time);
    reader_three_time = reader_three_time.valueOf();
    var diffMs = today - reader_three_time;
    if (diffMs > 300000) {
      tag.reader_three_number = "";
      tag.reader_three_name = "";
      tag.reader_three_rssi = "";
      tag.reader_three_time = "";
    }

    // compare current time with reader four time, if difference is more than 5 minutes then set reader four to null
    var reader_four_time = new Date(tag.reader_four_time);
    reader_four_time = reader_four_time.valueOf();
    var diffMs = today - reader_four_time;
    if (diffMs > 300000) {
      tag.reader_four_number = "";
      tag.reader_four_name = "";
      tag.reader_four_rssi = "";
      tag.reader_four_time = "";
    }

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
      { position: 1, number: 1 }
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
    tag.reader_one_rssi = parseFloat(tag.reader_one_rssi);
    tag.reader_two_rssi = parseFloat(tag.reader_two_rssi);
    tag.reader_three_rssi = parseFloat(tag.reader_three_rssi);
    tag.reader_four_rssi = parseFloat(tag.reader_four_rssi);

    if (
      tag.reader_one_rssi > tag.reader_two_rssi &&
      tag.reader_one_rssi > tag.reader_three_rssi &&
      tag.reader_one_rssi > tag.reader_four_rssi
    ) {
      tag.last_seen_reader = tag.reader_one_name;
      tag.last_seen_reader_number = tag.reader_one_number;
    } else if (
      tag.reader_two_rssi > tag.reader_one_rssi &&
      tag.reader_two_rssi > tag.reader_three_rssi &&
      tag.reader_two_rssi > tag.reader_four_rssi
    ) {
      tag.last_seen_reader = tag.reader_two_name;
      tag.last_seen_reader_number = tag.reader_two_number;
    } else if (
      tag.reader_three_rssi > tag.reader_one_rssi &&
      tag.reader_three_rssi > tag.reader_two_rssi &&
      tag.reader_three_rssi > tag.reader_four_rssi
    ) {
      tag.last_seen_reader = tag.reader_three_name;
      tag.last_seen_reader_number = tag.reader_three_number;
    } else if (
      tag.reader_four_rssi > tag.reader_one_rssi &&
      tag.reader_four_rssi > tag.reader_two_rssi &&
      tag.reader_four_rssi > tag.reader_three_rssi
    ) {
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
      Math.pow(10, (rssi - referenceRSSI) / 20)
    );
    // console.log("rssiValues", rssiValues);
    // console.log("distances", distances);
    // console.log("receiverPositions", receiverPositions);

    if (rssiValues.length > 2) {
      // const estimatedPosition = await pythoncalculate(
      //   receiverPositions,
      //   rssiValues
      // );
      const estimatedPosition = calculatePosition(
        receiverPositions,
        rssiValues
      );
      // console.log("This is estimated position", estimatedPosition);
      tag.position = { x: estimatedPosition.x, y: estimatedPosition.y };
    }

    await DB.update(Bletag, {
      query: { _id: tag.id },
      data: tag,
    });
    // make an entry in user log table
    // check if earlier record for this user is with same reader or not if yes then update the record with duration  else create new record with new reader

    let userlog = await DB.readOne(Userlog, {
      user_id: tag.user_id,
      // only latest record
      orderBy: { _id: -1 },
    });

    // console.log("userlog", userlog);
    /// get id of last seen reader
    var reader = await DB.readOne(Blereader, {
      number: tag.last_seen_reader_number,
    });
    // console.log("reader", reader);

    if (userlog === null) {
      // create new recordcondition
      // console.log("userlog null");

      userlog = await DB.create(Userlog, {
        user_id: tag.user_id,
        location: tag.location,
        reader: reader.id,
        time: formatTime(new Date()),
        date: formatDate(new Date()),
        duration: 0,
        is_restricted: reader.accesslevel === "RESTRICTED" ? true : false,
        notified: false,
        isActive: true,
        created_at: IST(),
        updated_at: IST(),
      });
    } else if (JSON.stringify(userlog.reader) !== JSON.stringify(reader.id)) {
      //console.log("userlog not null");

      // console.log("userlog.reader", JSON.stringify(userlog.reader));
      //console.log("reader.id", JSON.stringify(reader.id));

      //

      // create new record
      userlog = await DB.create(Userlog, {
        user_id: tag.user_id,
        location: tag.location,
        reader: reader.id,
        time: formatTime(new Date()),
        date: formatDate(new Date()),
        duration: 0,
        is_restricted: reader.accesslevel === "RESTRICTED" ? true : false,
        notified: false,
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

      var last_seen = new Date(userlog.created_at);

      last_seen = last_seen.valueOf();

      var diffMs = today - last_seen;

      var minutes = Math.floor(diffMs / 60000);
      userlog = await DB.update(Userlog, {
        query: { _id: userlog.id },
        data: { duration: minutes, date: formatDate(new Date()) },
      });
    }

    Response.success(res, {
      data: tag,
      message: "tag updated successfully !",
    });
    // update attendance with last activity time
    let attendance = await DB.readOne(Attendance, {
      user_id: tag.user_id,
      date: formatDate(new Date()),
    });
    // console.log("attendance", attendance);
    if (attendance) {
      // update record
      // add duration to the record
      attendance = await DB.update(Attendance, {
        query: { _id: attendance.id },
        data: { last_activity_time: IST("onlyhrmintime") },
      });
    }
  } catch (error) {
    next(error);
  }
};
module.exports = {
  read,
  update,
  create,
};
