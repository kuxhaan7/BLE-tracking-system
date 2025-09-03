const Joi = require("joi");

const alertSchema = Joi.object({
  name: Joi.string().required().label("name").messages({
    "any.required": "Alert Name is required!",
  }),
  push_notification: Joi.number().label("push_notification").messages({
    "any.required": "push notification is required!",
  }),
  email_notification: Joi.number().label("email_notification").messages({
    "any.required": "email notification is required!",
  }),
  sms_notification: Joi.number().label("sms_notification").messages({
    "any.required": "sms notification is required!",
  }),
  alertcategory: Joi.string().label("alertcategory").messages({
    "any.required": "alert category is required!",
  }),
});

module.exports = alertSchema;
