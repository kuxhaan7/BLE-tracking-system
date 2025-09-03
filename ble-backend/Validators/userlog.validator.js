const Joi = require("joi");

const userlogSchema = Joi.object({
  user_id: Joi.string().required().label("user_id").messages({
    "any.required": "User ID is required!",
  }),
  location: Joi.string().required().label("location").messages({
    "any.required": "Location is required!",
  }),
  reader: Joi.string().optional().label("reader").messages({
    "any.required": "Reader is required!",
  }),
  time: Joi.date().required().label("time").messages({
    "any.required": "Time is required!",
  }),
  duration: Joi.number().required().label("duration").messages({
    "any.required": "Duration is required!",
  }),
  is_restricted: Joi.boolean().required().label("is_restricted").messages({
    "any.required": "Is Restricted is required!",
  }),
  notified: Joi.boolean().required().label("notified").messages({
    "any.required": "Notified is required!",
  }),
  isActive: Joi.boolean().required().label("isActive").messages({
    "any.required": "Is Active is required!",
  }),

  created_at: Joi.date().required().label("created_at").messages({
    "any.required": "Created At is required!",
  }),
  updated_at: Joi.date().required().label("updated_at").messages({
    "any.required": "Updated At is required!",
  }),
});

module.exports = userlogSchema;
