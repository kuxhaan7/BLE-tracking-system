const { Schema, model, Types } = require("mongoose");

const hubSchema = new Schema({
    hubName:{type:String},
    isActive:{type:Boolean},
    hub_loc: {
        type: {
            type: String,
            enum: ['Point'],
            required: true,
        },
        coordinates: {
            type: [Number],
            required: true,
        }
    },
    countryID:{
        type:Number,
    },
    stateID:{
        type:Number
    },
    cityID:{
        type:Number
    },
    stateId:{ 
        type:Schema.Types.ObjectId,
        },
    countryId:{
        type:Schema.Types.ObjectId,
        }
});

hubSchema.index({ location: '2dsphere' });

const Hub= model("Hub", hubSchema);
module.exports = Hub;