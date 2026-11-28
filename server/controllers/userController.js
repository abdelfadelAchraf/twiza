import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

// GET /api/users/me
export const getMyProfile = asyncHandler(async (req, res) => {
  res.json(req.user);
});

// PUT /api/users/me  (seuls name, city et bio sont modifiables)
export const updateMyProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'city', 'bio'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });

  const updated = await req.user.save();
  res.json(updated);
});

// GET /api/users/:id  (profil public, sans email)
export const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(
    'name city bio averageRating ratingCount createdAt'
  );

  if (!user) {
    res.status(404);
    throw new Error('Utilisateur introuvable');
  }
  res.json(user);
});
