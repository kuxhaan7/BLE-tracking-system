const { Schema, model } = require("mongoose");

const blereaderSchema = new Schema({
  name: { type: String, required: true },
  number: { type: String, required: true },
  status: { type: String, required: true },
  position: { type: JSON, required: true },
  location: {
    type: Schema.Types.ObjectId,
    ref: "Location",
  },
  alertcategory: {
    type: Schema.Types.ObjectId,
    ref: "Alertcategory",
    default: null,
  },
  accesslevel: { type: String, required: true },
  last_seen_time: { type: Date },
  isActive: { type: Boolean },
  created_by: { type: String },
  created_at: { type: Date, required: true },
  updated_at: { type: Date, required: true },
});

const Blereader = model("Blereader", blereaderSchema);
module.exports = Blereader;
