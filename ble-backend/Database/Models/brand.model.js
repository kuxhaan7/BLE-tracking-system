const { Schema, model } = require("mongoose");

const brandSchema = new Schema({
    name: { type: String, required: true },
    client: {
        type: Schema.Types.ObjectId,
        ref: "Client",
    },
    isActive: { type: Boolean },
    created_by: { type: String },
    created_at: { type: Date, required: true },
    updated_at: { type: Date, required: true },
});



const Brand = model("Brand", brandSchema);
module.exports = Brand;