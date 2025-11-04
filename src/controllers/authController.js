const bcrypt = require('bcrypt');
const asyncHandler = require('express-async-handler');
const { generateToken } = require('../utils/jwtUtils');
const AppError = require('../utils/errorHandler');
const UserModel = require('../models/UserModel');

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const userData = { name, email, hashedPassword, role };
  const user = await UserModel.createUser(userData);

  if (user) {
    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user.id)
    });
  } else {
    throw new AppError('Invalid user data', 400);
  }
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await UserModel.getUserByEmail(email);

  if (user && (await bcrypt.compare(password, user.password))) {
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user.id)
    });
  } else {
    throw new AppError('Invalid email or password', 401);
  }
});

exports.getProfile = asyncHandler(async (req, res) => {
  res.json(req.user);
});