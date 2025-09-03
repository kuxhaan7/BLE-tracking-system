const { Schema, model } = require("mongoose");

const bletagSchema = new Schema({
  name: { type: String, required: true },
  mac: { type: String, required: true },
  location: {
    type: Schema.Types.ObjectId,
    ref: "Location",
  },
  user_id: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  reader_one_number: { type: String },
  reader_one_name: { type: String },
  reader_one_rssi: { type: String },
  reader_one_time: { type: String },
  reader_two_number: { type: String },
  reader_two_name: { type: String },
  reader_two_rssi: { type: String },
  reader_two_time: { type: String },
  reader_three_number: { type: String },
  reader_three_name: { type: String },
  reader_three_rssi: { type: String },
  reader_three_time: { type: String },
  reader_four_number: { type: String },
  reader_four_name: { type: String },
  reader_four_rssi: { type: String },
  reader_four_time: { type: String },

  last_seen_reader: { type: String },
  last_seen_reader_number: { type: String },
  last_seen_time: { type: String },
  position: { type: JSON },
  status: { type: String, required: true }, //available, assigned, lost
  isActive: { type: Boolean },
  created_by: { type: String },
  created_at: { type: Date, required: true },
  updated_at: { type: Date, required: true },
  tag_category: { type: String },
  product_id: {
    type: Schema.Types.ObjectId,
    ref: "Product",
  },
});

const Bletag = model("Bletag", bletagSchema);
module.exports = Bletag;
