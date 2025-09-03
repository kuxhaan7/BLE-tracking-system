const { Schema, model } = require("mongoose");

const departmentSchema = new Schema({
  name: { type: String, required: true },
  isActive: { type: Boolean },
  created_by: { type: String },
  created_at: { type: Date, required: true },
  updated_at: { type: Date, required: true },
});

const Department = model("Department", departmentSchema);
module.exports = Department;
