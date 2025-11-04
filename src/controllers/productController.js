const asyncHandler = require("express-async-handler");
const AppError = require("../utils/errorHandler");
const ProductModel = require("../models/ProductModel");

exports.getProducts = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const page = parseInt(req.query.page) || 1;
  const offset = (page - 1) * limit;
  const sortBy = req.query.sortBy || 'id';
  const sortOrder = req.query.sortOrder || 'ASC';

  // Validate sortBy to prevent SQL injection
  const allowedSortFields = ['id', 'name', 'price', 'stock', 'description'];
  const validSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'id';
  
  // Validate sortOrder
  const validSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'ASC';

  const { products, totalCount } = await ProductModel.getProducts(
    limit,
    offset,
    validSortBy,
    validSortOrder
  );

  res.json({
    products,
    page,
    pages: Math.ceil(totalCount / limit),
    total: totalCount,
  });
});

exports.getProductById = asyncHandler(async (req, res) => {
  const product = await ProductModel.getProductById(req.params.id);

  if (product) {
    res.json(product);
  } else {
    throw new AppError("Product not found", 404);
  }
});
exports.createProduct = asyncHandler(async (req, res) => {
  const productData = req.body;
  
  if (req.file) {
    productData.image = req.file.filename;
  }
  
  const product = await ProductModel.createProduct(productData);
  
  if (product.image) {
    product.imageUrl = `${req.protocol}://${req.get('host')}/uploads/products/${product.image}`;
  }
  
  res.status(201).json(product);
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const productData = req.body;
  
  if (req.file) {
    productData.image = req.file.filename;
  }
  
  const product = await ProductModel.updateProduct(req.params.id, productData);

  if (product) {
    if (product.image) {
      product.imageUrl = `${req.protocol}://${req.get('host')}/uploads/products/${product.image}`;
    }
    res.json(product);
  } else {
    throw new AppError("Product not found", 404);
  }
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  await ProductModel.deleteProduct(req.params.id);
  res.json({ message: "Product removed" });
});
