const express = require('express');
const { getProducts, getProductById, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validationMiddleware');
const { productSchema } = require('../validators/productValidator');
const UserRoles = require('../enums/userRoles');
const upload = require('../config/multerConfig');

const router = express.Router();

router.route('/')
  .get(getProducts)
  .post(protect, authorize(UserRoles.ADMIN), upload.single('image'), validate(productSchema), createProduct);

router.route('/:id')
  .get(getProductById)
  .put(protect, authorize(UserRoles.ADMIN), upload.single('image'), validate(productSchema), updateProduct)
  .delete(protect, authorize(UserRoles.ADMIN), deleteProduct);

module.exports = router;