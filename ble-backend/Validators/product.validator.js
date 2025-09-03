const Joi = require("joi");

const productSchema = Joi.object({
  name: Joi.string().required().label("name").messages({
    "any.required": "Tag Name is required!",
  }),
  location: Joi.string().required().label("location").messages({
    "any.required": "Location Name is required!",
  }),
  sku: Joi.string().required().label("sku").messages({
    "any.required": "SKU  is required!",
  }),
  bletag: Joi.string().required().label("bletag").messages({
    "any.required": "Tag Id is required!",
  }),
});

module.exports = productSchema;
