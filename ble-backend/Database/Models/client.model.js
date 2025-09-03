const { Schema, model } = require("mongoose");

const clientSchema = new Schema({
  name: { type: String, required: true },
  locations: [
    {
      type: Schema.Types.ObjectId,
      ref: "Location",
    },
  ],
  isActive: { type: Boolean },
  created_by: { type: String },
  created_at: { type: Date, required: true },
  updated_at: { type: Date, required: true },
});

const Client = model("Client", clientSchema);
module.exports = Client;
