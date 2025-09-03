const { Schema, model } = require("mongoose");

const attendanceSchema = new Schema({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  location: {
    type: Schema.Types.ObjectId,
    ref: "Location",
  },
  date: { type: String },
  last_activity_time: { type: String },
  login_time: { type: String },
  logout_time: { type: String },
  working_hours: { type: String },
  productive_hours: { type: String },
  wasted_hours: { type: String },
  overtime_hours: { type: String },
  status: { type: String },
  isActive: { type: Boolean },
  created_by: { type: String },
  tag_name: { type: String },
  mark_in: { type: Boolean },
  mark_out: { type: Boolean },
  mark_in_time: { type: String },
  mark_out_time: { type: String },
  tag_mac_address: { type: String },
  tag_returned: { type: Boolean },
  created_at: { type: Date },
  updated_at: { type: Date },
});

const Attendance = model("Attendance", attendanceSchema);
module.exports = Attendance;
