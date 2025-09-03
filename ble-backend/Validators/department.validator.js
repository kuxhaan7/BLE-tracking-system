const Joi = require("joi");

const departmentSchema = Joi.object({
  name: Joi.string().required().label("name").messages({
    "any.required": "Department Name is required!",
  }),
});

module.exports = departmentSchema;
