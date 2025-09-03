const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().min(3).required().min(3).max(25),
  phone: Joi.string()
    .required()
    .regex(/^[6-9]\d{9}$/)
    .message(
      "please enter a valid phone number, starts with: 6, 7, 8, 9, min digit: 10, max digit: 10"
    ),
  email: Joi.string().required().lowercase().email(),
  password: Joi.string().required().min(6),
  confirm_password: Joi.string().required().valid(Joi.ref("password")),
  role: Joi.string().optional(),
  image: Joi.string().allow("", null).optional(),
  role: Joi.string().optional(),
  zone: Joi.array().items(Joi.string()).optional(),
  locations: Joi.array().items(Joi.string()).optional(),
  clients: Joi.array().items(Joi.string()).optional(),
  department: Joi.string().optional(),
  restricted_access: Joi.array().items(Joi.string()).optional(),
  employee_code: Joi.string().optional(),
  device_token: Joi.string().optional(),
});

module.exports = registerSchema;
