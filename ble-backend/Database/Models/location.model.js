const { Schema, model } = require("mongoose");

const locationSchema = new Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  zone: {
    type: Schema.Types.ObjectId,
    ref: "Zone",
  },
  location_map: {
    type: String,
  },
  isActive: { type: Boolean },
  created_by: { type: String },
  created_at: { type: Date, required: true },
  updated_at: { type: Date, required: true },
});

const Location = model("Location", locationSchema);
module.exports = Location;
