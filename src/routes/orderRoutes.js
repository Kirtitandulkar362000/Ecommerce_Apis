const express = require('express');
const { 
  createOrder, 
  processPayment, 
  getUserOrders, 
  getOrderById, 
  updateOrderStatus, 
  getAllOrders 
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validationMiddleware');
const { createOrderSchema, updateOrderStatusSchema } = require('../validators/orderValidator');
const UserRoles = require('../enums/userRoles');

const router = express.Router();

// User routes
router.route('/')
  .post(protect, validate(createOrderSchema), createOrder)
  .get(protect, getUserOrders);

router.route('/:id')
  .get(protect, getOrderById);

router.route('/:id/pay')
  .post(protect, processPayment);

router.route('/:id/status')
  .put(protect, authorize(UserRoles.ADMIN), validate(updateOrderStatusSchema), updateOrderStatus);

// Admin routes
router.route('/admin')
  .get(protect, authorize(UserRoles.ADMIN), getAllOrders);

module.exports = router;