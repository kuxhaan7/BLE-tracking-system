const Joi = require("joi");

const bletagSchema = Joi.object({
  name: Joi.string().required().label("name").messages({
    "any.required": "Tag Name is required!",
  }),
  location: Joi.string().required().label("location").messages({
    "any.required": "Location Name is required!",
  }),
  mac: Joi.string().required().label("mac").messages({
    "any.required": "Mac Address is required!",
  }),
  tag_category: Joi.string().optional().label("tag_category").messages({
    "any.required": "Tag Category is required!",
  }),
});

module.exports = bletagSchema;
