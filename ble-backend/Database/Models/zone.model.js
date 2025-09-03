const { Schema, model } = require("mongoose");

const zoneSchema = new Schema({
    name: { type: String, required: true },
    isActive: { type: Boolean },
    created_by: { type: String },
    created_at: { type: Date, required: true },
    updated_at: { type: Date, required: true },
});



const Zone = model("Zone", zoneSchema);
module.exports = Zone;