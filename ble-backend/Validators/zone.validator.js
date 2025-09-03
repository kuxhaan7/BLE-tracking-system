const Joi = require("joi");

const zoneSchema = Joi.object({
    name: Joi.string().required().label('name').messages({

        'any.required': 'Zone Name is required!',
    }),


});

module.exports = zoneSchema;