const Joi = require("joi");

const brandSchema = Joi.object({
    name: Joi.string().required().label('name').messages({

        'any.required': 'Brand Name is required!',
    }),
    client: Joi.string().required().label('client').messages({
        'any.required': 'Client Name is required!',
    }),


});

module.exports = brandSchema;