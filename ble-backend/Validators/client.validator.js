const Joi = require("joi");

const clientSchema = Joi.object({
  name: Joi.string().required().label("name").messages({
    "any.required": "Client Name is required!",
  }),
  locations: Joi.array().items(Joi.string()).optional(),
});

module.exports = clientSchema;
