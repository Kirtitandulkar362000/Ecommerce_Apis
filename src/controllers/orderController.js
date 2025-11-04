const asyncHandler = require('express-async-handler');
const AppError = require('../utils/errorHandler');
const UserRoles = require('../enums/userRoles');
const OrderModel = require('../models/OrderModel');
const CartModel = require('../models/CartModel');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = asyncHandler(async (req, res) => {
  // Get user cart
  const cartData = await CartModel.getCartByUserId(req.user.id);
  
  if (!cartData.cart) {
    throw new AppError('Cart is empty', 400);
  }
  
  try {
    // Create order (atomic transaction handled in stored procedure)
    const orderData = await OrderModel.createOrder(req.user.id, req.body);
    res.status(201).json(orderData);
  } catch (error) {
    throw new AppError(error.message, 400);
  }
});

// @desc    Process payment for order
// @route   POST /api/orders/:id/pay
// @access  Private
exports.processPayment = asyncHandler(async (req, res) => {
  // Mock payment processing
  const transactionId = `txn_${Date.now()}`;
  const amount = req.body.amount || 100.00;
  
  try {
    // Process payment (atomic transaction handled in stored procedure)
    const payment = await OrderModel.processPayment(req.params.id, transactionId, amount);
    res.json(payment);
  } catch (error) {
    throw new AppError(error.message, 400);
  }
});

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
exports.getUserOrders = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const page = parseInt(req.query.page) || 1;
  
  const orderData = await OrderModel.getUserOrders(req.user.id, limit, page);
  
  res.json({
    orders: orderData.orders,
    page: orderData.page,
    pages: orderData.pages,
    total: orderData.total
  });
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = asyncHandler(async (req, res) => {
  // Check if admin or order owner
  const userId = req.user.role === UserRoles.ADMIN ? null : req.user.id;
  
  const orderData = await OrderModel.getOrderById(req.params.id, userId);
  
  if (!orderData.order) {
    throw new AppError('Order not found', 404);
  }
  
  res.json(orderData);
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  
  try {
    // Update order status (atomic transaction handled in stored procedure)
    const order = await OrderModel.updateOrderStatus(req.params.id, status);
    res.json(order);
  } catch (error) {
    throw new AppError(error.message, 400);
  }
});

// @desc    Get all orders (admin only)
// @route   GET /api/orders/admin
// @access  Private/Admin
exports.getAllOrders = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const page = parseInt(req.query.page) || 1;
  const status = req.query.status || null;
  
  const orderData = await OrderModel.getAllOrders(status, limit, page);
  
  res.json({
    orders: orderData.orders,
    page: orderData.page,
    pages: orderData.pages,
    total: orderData.total
  });
});