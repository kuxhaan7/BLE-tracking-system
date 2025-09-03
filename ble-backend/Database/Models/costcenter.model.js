const { Schema, model } = require("mongoose");

const costcenterSchema = new Schema({
    name: { type: String, required: true },
    zone: {
        type: Schema.Types.ObjectId,
        ref: "Zone",
    },
    isActive: { type: Boolean },
    created_by: { type: String },
    created_at: { type: Date, required: true },
    updated_at: { type: Date, required: true },
});



const Costcenter = model("Costcenter", costcenterSchema);
module.exports = Costcenter;