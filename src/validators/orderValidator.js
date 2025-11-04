const Joi = require('joi');
const OrderStatus = require('../enums/orderStatus');

const createOrderSchema = Joi.object({
  cartId: Joi.string().required()
});

const updateOrderStatusSchema = Joi.object({
  status: Joi.string().valid(
    OrderStatus.PENDING_PAYMENT,
    OrderStatus.PAID,
    OrderStatus.SHIPPED,
    OrderStatus.DELIVERED,
    OrderStatus.CANCELLED
  ).required()
});

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema
};