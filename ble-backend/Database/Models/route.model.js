const { Schema, model } = require("mongoose");

const routeSchema = new Schema({
    country:{type:Number,required: true},
    from: { type: String, required: true },
    from_city_id: { type: Number, required: true },
    from_state_id: { type: Number, required: true },
    from_location: {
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
    to: { type: String, required: true }, 
    to_city_id: { type: Number, required: true },
    to_state_id: { type: Number, required: true },
    to_location: {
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
    isActive: { type: Boolean },
    created_by: { type: String },
    created_at: { type: Date, required: true },
    updated_at: { type: Date, required: true },
});

routeSchema.index({ from_location: '2dsphere' });
routeSchema.index({ to_location: '2dsphere' });


const Route = model("Route", routeSchema);
module.exports = Route;