const { Schema, model } = require("mongoose");

const alertrecepientSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  email_notification: { type: String },
  sms_notification: { type: String },
  isActive: { type: Boolean },
  created_by: { type: String },
  created_at: { type: Date, required: true },
  updated_at: { type: Date, required: true },
});

const Alertrecepient = model("Alertrecepient", alertrecepientSchema);
module.exports = Alertrecepient;
