const Joi = require("joi");

const blereaderSchema = Joi.object({
  name: Joi.string().required().label("name").messages({
    "any.required": "BLE Reader Name is required!",
  }),
  number: Joi.string().required().label("number").messages({
    "any.required": "Reader Number is required!",
  }),
  accesslevel: Joi.string().required().label("accesslevel").messages({
    "any.required": "Reader Access Level is required!",
  }),
  position: Joi.string().required().label("position").messages({
    "any.required": "Position (x,y) is required!",
  }),
  location: Joi.string().required().label("location").messages({
    "any.required": "Lcoation Name is required!",
  }),
  alertcategory: Joi.string()
    .optional()
    .allow(null, "")
    .label("alertcategory")
    .messages({
      "any.optional": "Alert Category is required!",
    }),
});

module.exports = blereaderSchema;
