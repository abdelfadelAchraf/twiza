import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createNotification } from '../utils/notify.js';

// POST /api/reviews
export const createReview = asyncHandler(async (req, res) => {
  const { bookingId, rating, comment } = req.body;

  if (!bookingId) {
    res.status(400);
    throw new Error('L’identifiant de la réservation est obligatoire');
  }

  const numericRating = Number(rating);
  if (!numericRating || numericRating < 1 || numericRating > 5) {
    res.status(400);
    throw new Error('La note doit être un nombre compris entre 1 et 5');
  }

  const booking = await Booking.findById(bookingId).populate('skill', 'title');
  if (!booking) {
    res.status(404);
    throw new Error('Réservation introuvable');
  }

  if (booking.status !== 'completed') {
    res.status(400);
    throw new Error('Un avis ne peut être laissé que pour une réservation terminée');
  }

  const isRequester = booking.requester.toString() === req.user._id.toString();
  const isProvider = booking.provider.toString() === req.user._id.toString();

  if (!isRequester && !isProvider) {
    res.status(403);
    throw new Error('Accès interdit : vous n’avez pas participé à cette réservation');
  }

  const targetId = isRequester ? booking.provider : booking.requester;

  // Vérifier qu'un avis n'existe pas déjà
  const existingReview = await Review.findOne({
    author: req.user._id,
    booking: booking._id,
  });

  if (existingReview) {
    res.status(409);
    throw new Error('Vous avez déjà laissé un avis pour cette réservation');
  }

  const review = await Review.create({
    author: req.user._id,
    target: targetId,
    booking: booking._id,
    rating: numericRating,
    comment: comment || '',
  });

  // Recalcul de la réputation de l'utilisateur noté
  const stats = await Review.aggregate([
    { $match: { target: new mongoose.Types.ObjectId(targetId) } },
    { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  const avg = stats[0]?.avgRating ? Number(stats[0].avgRating.toFixed(1)) : numericRating;
  const count = stats[0]?.count || 1;

  await User.findByIdAndUpdate(targetId, {
    averageRating: avg,
    ratingCount: count,
  });

  // Notification pour la personne notée (scénario Twiza Étape 9)
  await createNotification({
    recipient: targetId,
    message: `${req.user.name} vous a laissé un avis (${numericRating} ⭐)`,
    type: 'review_received',
    link: '/dashboard',
  });

  const populated = await Review.findById(review._id)
    .populate('author', 'name city')
    .populate('target', 'name');

  res.status(201).json(populated);
});

// GET /api/reviews/user/:id
export const getUserReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ target: req.params.id })
    .populate('author', 'name city')
    .sort({ createdAt: -1 });

  res.json(reviews);
});

// GET /api/reviews/me (Avis que l'utilisateur connecté a laissés)
export const getMyReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ author: req.user._id })
    .populate('target', 'name')
    .sort({ createdAt: -1 });

  res.json(reviews);
});

// GET /api/reviews/booking/:id
export const getBookingReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ booking: req.params.id })
    .populate('author', 'name city')
    .populate('target', 'name');

  res.json(reviews);
});
