const Joi = require("joi");

const processSchema = Joi.object({
  client: Joi.string().required().label("client").messages({
    "any.required": "Client Name is required!",
  }),
  createdBy: Joi.string().required().label("createdBy").messages({
    "any.required": "User Name is required!",
  }),
  zone: Joi.string().required().label("zone").messages({
    "any.required": "Zone Name is required!",
  }),
  costcenter: Joi.string().required().label("costcenter").messages({
    "any.required": "Costcenter Name is required!",
  }),
  brand: Joi.string().required().label("costcenter").messages({
    "any.required": "Brand Name is required!",
  }),
  businessType: Joi.string().required().label("business_type").messages({
    "any.required": "Business Type Name is required!",
  }),
  date: Joi.date().required().label("date").messages({
    "any.required": "date Name is required!",
  }),

  projectedInward: Joi.number().required().label("projected_inward").messages({
    "any.required": "projectedInward Name is required!",
  }),
  projectedOutward: Joi.number()
    .required()
    .label("projected_outward")
    .messages({
      "any.required": "projectedOutward Name is required!",
    }),
  projectedReturn: Joi.number().required().label("projected_return").messages({
    "any.required": "projectedReturn Name is required!",
  }),
  projectedVas: Joi.number().required().label("projected_vas").messages({
    "any.required": "projectedVas Name is required!",
  }),

  projectedMpInward: Joi.number()
    .required()
    .label("projectedMpInward")
    .messages({
      "any.required": "projectedMpInward Name is required!",
    }),
  projectedMpOutward: Joi.number()
    .required()
    .label("projectedMpOutward")
    .messages({
      "any.required": "projectedMpOutward  Name is required!",
    }),
  projectedMpReturn: Joi.number()
    .required()
    .label("projectedMpReturn")
    .messages({
      "any.required": "projectedMpReturn  Name is required!",
    }),
  projectedMpVas: Joi.number().required().label("projectedMpVas").messages({
    "any.required": "projectedMpVas  Name is required!",
  }),
  projectedMpTotal: Joi.number().required().label("projectedMpTotal").messages({
    "any.required": "projectedMpTotal  Name is required!",
  }),
});

module.exports = processSchema;
