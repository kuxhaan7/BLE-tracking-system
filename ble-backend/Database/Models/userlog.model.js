const { Schema, model } = require("mongoose");

const userlogSchema = new Schema({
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
  time: { type: String },
  date: { type: String },
  duration: { type: Number },
  is_restricted: { type: Boolean, default: false },
  notified: { type: Boolean, default: false },
  email_notified: { type: Boolean, default: false },
  sms_notified: { type: Boolean, default: false },
  // boolean default false
  alertcategory: {
    type: Schema.Types.ObjectId,
    ref: "Alertcategory",
  },
  isActive: { type: Boolean, default: true },

  created_at: { type: Date },
  updated_at: { type: Date },
});

const Userlog = model("Userlog", userlogSchema);
module.exports = Userlog;
