const express = require('express');
const { getCart, addToCart, removeFromCart } = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validationMiddleware');
const { addToCartSchema } = require('../validators/cartValidator');

const router = express.Router();

router.route('/')
  .get(protect, getCart)
  .post(protect, validate(addToCartSchema), addToCart);

router.route('/:productId')
  .delete(protect, removeFromCart);

module.exports = router;