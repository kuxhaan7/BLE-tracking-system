const Joi = require("joi");

const attendanceSchema = Joi.object({
  user_id: Joi.string().optional().label("name").messages({
    "any.required": "User Name is required!",
  }),
});

module.exports = attendanceSchema;
