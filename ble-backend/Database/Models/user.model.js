const { Schema, model } = require("mongoose");

const userSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    sparse: true,
  },
  email_validated: {
    type: Boolean,
    default: false,
  },
  password: {
    type: String,
    required: true,
  },
  phone: {
    type: Number,
    sparse: true,
  },
  role: {
    type: Schema.Types.ObjectId,
    ref: "Role",
  },
  zone: [
    {
      type: Schema.Types.ObjectId,
      ref: "Zone",
    },
  ],
  department: {
    type: Schema.Types.ObjectId,
    ref: "Department",
  },
  restricted_access: [
    {
      type: Schema.Types.ObjectId,
      ref: "Blereader",
    },
  ],
  employee_code: {
    type: String,
  },
  locations: [
    {
      type: Schema.Types.ObjectId,
      ref: "Location",
    },
  ],
  clients: [
    {
      type: Schema.Types.ObjectId,
      ref: "Client",
    },
  ],
  device_token: {
    type: String,
  },
  refresh_token: {
    type: String,
  },
  is_deleted: {
    type: Boolean,
    default: false,
  },
  active_status: {
    type: Boolean,
    default: false,
  },
  profile_image: {
    type: String,
  },
  api_key: {
    type: String,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  created_at: {
    type: Date,
  },
  updated_at: {
    type: Date,
  },
});

const User = model("User", userSchema);
module.exports = User;
