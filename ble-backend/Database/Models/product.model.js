const { Schema, model } = require("mongoose");

const productSchema = new Schema({
  name: { type: String, required: true },
  sku: { type: String, required: true },
  location: {
    type: Schema.Types.ObjectId,
    ref: "Location",
  },
  bletag: {
    type: Schema.Types.ObjectId,
    ref: "Bletag",
  },
  status: { type: String, required: true }, //available, assigned, lost
  isActive: { type: Boolean },
  created_by: { type: String },
  created_at: { type: Date, required: true },
  updated_at: { type: Date, required: true },
});

const Product = model("Product", productSchema);
module.exports = Product;
