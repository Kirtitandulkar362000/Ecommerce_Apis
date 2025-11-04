const asyncHandler = require("express-async-handler");
const AppError = require("../utils/errorHandler");
const CartModel = require("../models/CartModel");

exports.getCart = asyncHandler(async (req, res) => {
  const cartData = await CartModel.getCartByUserId(req.user.id);
  res.json(cartData);
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const cart = await CartModel.createCart(req.user.id);

  try {
    const cartItems = await CartModel.addToCart(cart, productId, quantity);
    const total = cartItems.reduce(
      (sum, item) => sum + parseFloat(item.total),
      0
    );

    res.status(201).json({
      cart: { id: cart.id, user_id: req.user.id },
      items: cartItems,
      total,
    });
  } catch (error) {
    throw new AppError(error.message || "Failed to add item to cart", 400);
  }
});

exports.removeFromCart = asyncHandler(async (req, res) => {
  try {
    const cartItems = await CartModel.removeFromCart(req.params.id);

    const total = cartItems.reduce(
      (sum, item) => sum + parseFloat(item.total),
      0
    );

    res.json({
      items: cartItems,
      total,
    });
  } catch (error) {
    throw new AppError(error.message || "Failed to remove item from cart", 400);
  }
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const cart = await CartModel.createCart(req.user.id);

  try {
    const cartItems = await CartModel.addToCart(cart.id, productId, quantity);
    const total = cartItems.reduce(
      (sum, item) => sum + parseFloat(item.total),
      0
    );

    res.status(201).json({
      cart: { id: cart.id, user_id: req.user.id },
      items: cartItems,
      total,
    });
  } catch (error) {
    throw new AppError(error.message, 400);
  }
});

exports.removeFromCart = asyncHandler(async (req, res) => {
  const cartData = await CartModel.getCartByUserId(req.user.id);

  if (!cartData.cart) {
    throw new AppError("Cart not found", 404);
  }

  const cartItems = await CartModel.removeFromCart(cartData.cart.id, req.params.productId);

  const total = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.total),
    0
  );

  res.json({
    cart: { id: cartData.cart.id, user_id: req.user.id },
    items: cartItems,
    total,
  });
});
