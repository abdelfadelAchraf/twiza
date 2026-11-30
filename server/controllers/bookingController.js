import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createNotification } from '../utils/notify.js';

// POST /api/bookings
export const createBooking = asyncHandler(async (req, res) => {
  const { provider, skill, date, duration, message } = req.body;

  if (!provider) {
    res.status(400);
    throw new Error('Le prestataire est obligatoire');
  }

  if (provider.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('Vous ne pouvez pas réserver votre propre service');
  }

  const bookingDate = new Date(date);
  if (!date || isNaN(bookingDate.getTime()) || bookingDate <= new Date()) {
    res.status(400);
    throw new Error('La date de réservation doit être dans le futur');
  }

  const dur = Number(duration);
  if (!duration || isNaN(dur) || dur <= 0) {
    res.status(400);
    throw new Error('La durée doit être supérieure à 0');
  }

  const providerUser = await User.findById(provider);
  if (!providerUser) {
    res.status(404);
    throw new Error('Prestataire introuvable');
  }

  if (providerUser.isSuspended) {
    res.status(400);
    throw new Error("Ce prestataire n'est pas disponible actuellement");
  }

  // Vérification de la limite de découvert (-3 heures)
  const requester = await User.findById(req.user._id);
  if (requester.credits - dur < -3) {
    res.status(400);
    throw new Error('Solde insuffisant pour effectuer cette réservation (limite autorisée : -3 crédits-temps)');
  }

  const booking = await Booking.create({
    requester: req.user._id,
    provider,
    skill: skill || undefined,
    date: bookingDate,
    duration: dur,
    message: message || '',
    status: 'pending',
  });

  // Notification au prestataire
  createNotification({
    recipient: provider,
    type: 'booking_created',
    message: `${requester.name} vous demande ${dur}h de service`,
    link: '/dashboard/demandes',
  });

  res.status(201).json(booking);
});

// GET /api/bookings/me
export const getMyBookings = asyncHandler(async (req, res) => {
  const { role, status } = req.query;

  const filter = {};
  if (role === 'requester') {
    filter.requester = req.user._id;
  } else if (role === 'provider') {
    filter.provider = req.user._id;
  } else {
    filter.$or = [{ requester: req.user._id }, { provider: req.user._id }];
  }

  if (status) {
    filter.status = status;
  }

  let query = Booking.find(filter)
    .populate('requester', 'name email city credits averageRating')
    .populate('provider', 'name email city credits averageRating')
    .sort({ date: -1 });

  if (mongoose.models.Skill) {
    query = query.populate('skill');
  }

  const bookings = await query;
  res.json(bookings);
});

// GET /api/bookings/:id
export const getBookingById = asyncHandler(async (req, res) => {
  let query = Booking.findById(req.params.id)
    .populate('requester', 'name email city credits averageRating')
    .populate('provider', 'name email city credits averageRating');

  if (mongoose.models.Skill) {
    query = query.populate('skill');
  }

  const booking = await query;
  if (!booking) {
    res.status(404);
    throw new Error('Réservation introuvable');
  }

  const isRequester = booking.requester._id.toString() === req.user._id.toString();
  const isProvider = booking.provider._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isRequester && !isProvider && !isAdmin) {
    res.status(403);
    throw new Error('Accès interdit : vous ne participez pas à cette réservation');
  }

  res.json(booking);
});

// PATCH /api/bookings/:id/accept
export const acceptBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Réservation introuvable');
  }

  if (booking.provider.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Accès interdit : seul le prestataire peut accepter cette réservation');
  }

  if (booking.status !== 'pending') {
    res.status(400);
    throw new Error(`Impossible d'accepter une réservation avec le statut '${booking.status}' (seul 'pending' est accepté)`);
  }

  // Vérifier qu'aucune autre réservation acceptée ne chevauche ce créneau pour ce prestataire
  const start = new Date(booking.date);
  const end = booking.endDate || new Date(start.getTime() + booking.duration * 3600 * 1000);

  const conflict = await Booking.findOne({
    _id: { $ne: booking._id },
    provider: booking.provider,
    status: 'accepted',
    date: { $lt: end },
    endDate: { $gt: start },
  });

  if (conflict) {
    res.status(409);
    throw new Error("Conflit d'horaire : vous avez déjà une réservation acceptée sur ce même créneau");
  }

  booking.status = 'accepted';
  const updatedBooking = await booking.save();

  // Notification au demandeur
  createNotification({
    recipient: booking.requester,
    type: 'booking_accepted',
    message: `Votre réservation a été acceptée`,
    link: '/dashboard/reservations',
  });

  res.json(updatedBooking);
});

// PATCH /api/bookings/:id/refuse
export const refuseBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Réservation introuvable');
  }

  if (booking.provider.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Accès interdit : seul le prestataire peut refuser cette réservation');
  }

  if (booking.status !== 'pending') {
    res.status(400);
    throw new Error(`Seule une réservation en attente peut être refusée (statut actuel : '${booking.status}')`);
  }

  booking.status = 'refused';
  const updatedBooking = await booking.save();

  // Notification au demandeur
  createNotification({
    recipient: booking.requester,
    type: 'booking_refused',
    message: `Votre demande de réservation a été refusée`,
    link: '/dashboard/reservations',
  });

  res.json(updatedBooking);
});

// PATCH /api/bookings/:id/cancel
export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Réservation introuvable');
  }

  const isRequester = booking.requester.toString() === req.user._id.toString();
  const isProvider = booking.provider.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isRequester && !isProvider && !isAdmin) {
    res.status(403);
    throw new Error("Accès interdit : vous n'êtes ni le demandeur ni le prestataire de cette réservation");
  }

  if (['cancelled', 'refused', 'completed'].includes(booking.status)) {
    res.status(400);
    throw new Error(`Impossible d'annuler une réservation avec le statut '${booking.status}'`);
  }

  // Vérifier que le créneau n'est pas déjà terminé (avant la fin)
  const end = booking.endDate || new Date(new Date(booking.date).getTime() + booking.duration * 3600 * 1000);
  if (new Date() >= end) {
    res.status(400);
    throw new Error("Impossible d'annuler une réservation dont le créneau est déjà terminé");
  }

  booking.status = 'cancelled';
  const updatedBooking = await booking.save();

  const otherUserId = isRequester ? booking.provider : booking.requester;
  createNotification({
    recipient: otherUserId,
    type: 'booking_cancelled',
    message: `Une réservation a été annulée`,
    link: isRequester ? '/dashboard/demandes' : '/dashboard/reservations',
  });

  res.json(updatedBooking);
});

// PATCH /api/bookings/:id/complete
export const completeBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Réservation introuvable');
  }

  const isRequester = booking.requester.toString() === req.user._id.toString();
  const isProvider = booking.provider.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isRequester && !isProvider && !isAdmin) {
    res.status(403);
    throw new Error('Accès interdit : seul le demandeur ou le prestataire peut clôturer cette réservation');
  }

  if (booking.status === 'completed') {
    res.status(400);
    throw new Error('Cette réservation a déjà été clôturée (crédits déjà transférés)');
  }

  if (booking.status !== 'accepted') {
    res.status(400);
    throw new Error(`Seule une réservation acceptée peut être terminée (statut actuel : '${booking.status}')`);
  }

  // Vérifier que la date est passée
  if (new Date(booking.date) > new Date()) {
    res.status(400);
    throw new Error("Impossible de clôturer une réservation dont la date n'est pas encore passée");
  }

  // Transfert atomique avec session Mongoose
  const session = await mongoose.startSession();
  let createdTransaction;
  let finishedBooking;

  try {
    await session.withTransaction(async () => {
      // Re-lecture avec session pour verrouillage / consistance
      const currentBooking = await Booking.findById(booking._id).session(session);
      if (!currentBooking) {
        const err = new Error('Réservation introuvable');
        err.statusCode = 404;
        throw err;
      }

      if (currentBooking.status === 'completed') {
        const err = new Error('Cette réservation a déjà été clôturée (crédits déjà transférés)');
        err.statusCode = 400;
        throw err;
      }

      if (currentBooking.status !== 'accepted') {
        const err = new Error(`Seule une réservation acceptée peut être terminée (statut actuel : '${currentBooking.status}')`);
        err.statusCode = 400;
        throw err;
      }

      const requester = await User.findById(currentBooking.requester).session(session);
      const provider = await User.findById(currentBooking.provider).session(session);

      if (!requester || !provider) {
        const err = new Error('Utilisateurs associés à la réservation introuvables');
        err.statusCode = 404;
        throw err;
      }

      // Vérifier le découvert autorisé pour le demandeur
      if (requester.credits - currentBooking.duration < -3) {
        const err = new Error('Solde insuffisant pour le demandeur (limite de découvert : -3 heures)');
        err.statusCode = 400;
        throw err;
      }

      // Débit / Crédit
      requester.credits -= currentBooking.duration;
      provider.credits += currentBooking.duration;
      await requester.save({ session });
      await provider.save({ session });

      // Enregistrement de la transaction
      const [tx] = await Transaction.create(
        [
          {
            from: currentBooking.requester,
            to: currentBooking.provider,
            hours: currentBooking.duration,
            booking: currentBooking._id,
          },
        ],
        { session }
      );

      // Clôture de la réservation
      currentBooking.status = 'completed';
      await currentBooking.save({ session });

      createdTransaction = tx;
      finishedBooking = currentBooking;
    });
  } catch (error) {
    res.status(error.statusCode || 400);
    throw error;
  } finally {
    await session.endSession();
  }

  // Notifications après succès de la clôture
  createNotification({
    recipient: finishedBooking.provider,
    type: 'booking_completed',
    message: `Réservation terminée ! Vous avez reçu ${finishedBooking.duration} crédit(s)-temps`,
    link: '/dashboard/portefeuille',
  });
  createNotification({
    recipient: finishedBooking.requester,
    type: 'booking_completed',
    message: `Service terminé ! N'hésitez pas à laisser un avis`,
    link: '/dashboard/reservations',
  });

  res.json({
    message: 'Réservation clôturée et crédits transférés avec succès',
    booking: finishedBooking,
    transaction: createdTransaction,
  });
});
