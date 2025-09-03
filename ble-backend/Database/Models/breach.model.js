const { Schema, model } = require("mongoose");

const breachSchema = new Schema({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  location: {
    type: Schema.Types.ObjectId,
    ref: "Location",
  },
  reader: {
    type: Schema.Types.ObjectId,
    ref: "Blereader",
  },
  user_log_id: {
    type: Schema.Types.ObjectId,
    ref: "Userlog",
  },
  date: { type: String },
  time: { type: String },
  duration: { type: Number },
  status: { type: String },
  isActive: { type: Boolean },
  created_by: { type: String },
  notification_count: { type: Number, default: 0 },
  sms_count: { type: Number, default: 0 },
  email_count: { type: Number, default: 0 },
  type_of_breach: { type: String },
  description: { type: String },
  created_at: { type: Date },
  updated_at: { type: Date },
});

const Breach = model("Breach", breachSchema);
module.exports = Breach;
