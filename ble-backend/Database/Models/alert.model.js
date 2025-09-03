const { Schema, model } = require("mongoose");

const alertSchema = new Schema({
  name: { type: String, required: true },
  push_notification: { type: Number },
  email_notification: { type: Number },
  sms_notification: { type: Number },
  alertcategory: {
    type: Schema.Types.ObjectId,
    ref: "Alertcategory",
  },
  isActive: { type: Boolean },
  created_by: { type: String },
  created_at: { type: Date, required: true },
  updated_at: { type: Date, required: true },
});

const Alert = model("Alert", alertSchema);
module.exports = Alert;
