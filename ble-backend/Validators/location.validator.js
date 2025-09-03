const Joi = require("joi");

const locationSchema = Joi.object({
  name: Joi.string().required().label("name").messages({
    "any.required": "Location Name is required!",
  }),
  zone: Joi.string().required().label("zone").messages({
    "any.required": "Zone Name is required!",
  }),
  address: Joi.string().required().label("name").messages({
    "any.required": "Location Address is required!",
  }),
  location_map: Joi.string().optional().allow("", null),
});

module.exports = locationSchema;
