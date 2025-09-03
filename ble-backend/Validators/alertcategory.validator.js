const Joi = require("joi");

const alertcategorySchema = Joi.object({
  name: Joi.string().required().label("name").messages({
    "any.required": "Alert Category Name is required!",
  }),
});

module.exports = alertcategorySchema;
