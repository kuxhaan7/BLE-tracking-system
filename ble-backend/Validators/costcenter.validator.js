const Joi = require("joi");

const costcenterSchema = Joi.object({
    name: Joi.string().required().label('name').messages({

        'any.required': 'Costcenter Name is required!',
    }),
    zone: Joi.string().required().label('zone').messages({

        'any.required': 'Zone Name is required!',
    }),


});

module.exports = costcenterSchema;