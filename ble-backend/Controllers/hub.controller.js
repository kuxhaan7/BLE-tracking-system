const DB = require("../Helpers/crud.helper");
const Hub = require("../Database/Models/hub.model");

const Response = require("../Helpers/response.helper");
const { IST } = require("../Helpers/dateTime.helper");
const { generateCustomError } = require("../Helpers/error.helper");


const {
    APP_NAME,
} = process.env;


/**
 * 
 * @param {express request instance} req 
 * @param {express response instance} res 
 * @param {to access next middleware} next 
 * @returns { Response instance with lane data / error }
 */
async function create(req, res, next) {
    try {
        // create Hub

        await DB.isUnique(Hub, { hubName: req.body.hubName }, req.body.hubName);
        
        let data = await DB.create(Hub, {
            hubName:req.body.hubName,
            hub_loc: {
                type: 'Point',
                coordinates: [ req.body.lang, req.body.lat ]
            },
            stateId:req.body.stateId,
            // cityId:req.body.cityId,
            countryId:req.body.countryId,
            countryID:req.body.countryID,
            stateID:req.body.stateID,
            cityID:req.body.cityID,
            isActive:true
        });

        //array conversion if not an array
        if (!data instanceof Array) data = [{ ...data }];

        
        Response.success(res, {
            data: { data },
            message: 'hub created successfully !'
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
const read = async (req, res, next) => {
    try {
        let query = {}; 
        if (req?.query?.get && req?.query?.get === 'all')
            query = {};
    
        if (req?.query?.get && req?.query?.get === 'deleted')
            query = { isActive: false };

        if (req?.query?.get && req?.query?.get === 'active')
            query = { isActive: true };

        // if (req.query?.id) { query._id = req.query?.id };

        if (req?.query?.hubName)
            query.hubName = { $regex: new RegExp(`.*${req?.query?.hubName}.*`, 'i') } 


        const data = await DB.read(Hub, query, {}, {
            created_at: 0,
            updated_at: 0,
            __v: 0
        }, {
            _id: -1
        });
        Response.success(res, {
            data: { hubs: data },
            message: 'data sent !'
        });
    } catch (error) {
        next(error);
    }
};
async function update(req,res,next){
    try {
        await DB.isUnique(Hub, { hubName: req.body.hubName }, req.body.hubName);
        if (!req.params.id)
          generateCustomError("Invalid data !", "BAD_REQUEST", 400, "clientError");
        //   if(req.body) data=req.body;
        let data = {};
        if(req.body.hubName) data.hubName=req.body.hubName;
        if(req.body.stateId) data.stateId=req.body.stateId;
        if(req.body.countryId) data.countryId=req.body.countryId;
        // if(req.body.cityId) data.cityId=req.body.cityId;
        if('isActive' in req.body) data=req.body;
        if(req.body.countryID) data.countryID=req.body.countryID;
        if(req.body.stateID) data.stateID=req.body.stateID;
        if(req.body.cityID) data.cityID=req.body.cityID;
        if (req.body?.lat) data.hub_loc = {
            type: 'Point',
            coordinates: [req.body.lang,req.body.lat]
        }
        let update = await DB.update(Hub, {
          query:{
            _id: req.params.id
          } , data
        });
        return Response.success(res, {
          data: {
            data: update
          },
          message: "Hub Updated !",
        });
      } catch (error) {
        next(error);
      }
};
module.exports={
    create,
    read,
    update 
};