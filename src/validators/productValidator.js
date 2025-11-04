const Joi = require('joi');

const productSchema = Joi.object({
  name: Joi.string().required().min(3).max(100),
  price: Joi.number().required().min(0),
  description: Joi.string().required(),
  stock: Joi.number().integer().min(0).required()
});

module.exports = {
  productSchema
};