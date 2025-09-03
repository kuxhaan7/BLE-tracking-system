const Joi = require("joi");

const breachSchema = Joi.object({
  user_id: Joi.string().optional().label("name").messages({
    "any.required": "User Name is required!",
  }),
  user_log_id: Joi.string().optional().label("name").messages({
    "any.required": "User Name is required!",
  }),
});

module.exports = breachSchema;
