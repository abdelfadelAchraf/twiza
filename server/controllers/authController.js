import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';

const authResponse = (user) => ({
  token: generateToken(user._id),
  user: user.toJSON(),
});

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, city } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Nom, email et mot de passe sont obligatoires');
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    res.status(409);
    throw new Error('Cet email est déjà utilisé');
  }

  const user = await User.create({ name, email, password, city });
  res.status(201).json(authResponse(user));
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Email et mot de passe sont obligatoires');
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Email ou mot de passe incorrect');
  }
  if (user.isSuspended) {
    res.status(403);
    throw new Error('Votre compte a été suspendu');
  }

  res.json(authResponse(user));
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.json(req.user);
});
