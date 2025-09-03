const Joi = require("joi");

const alertrecepientSchema = Joi.object({
  name: Joi.string().required().label("name").messages({
    "any.required": "Alert Recepient Name is required!",
  }),
  email: Joi.string().required().label("email").messages({
    "any.required": "Email is required!",
  }),
  phone: Joi.number().required().label("phone").messages({
    "any.required": "Phone is required!",
  }),
  email_notification: Joi.string().required().label("email_notification"),
  sms_notification: Joi.string().required().label("sms_notification"),
});

module.exports = alertrecepientSchema;
