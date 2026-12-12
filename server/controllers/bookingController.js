import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import Skill from '../models/Skill.js';
import { getReservedHours, getBookingEnd, bookingError } from '../utils/bookingRules.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createNotification } from '../utils/notify.js';

// POST /api/bookings
export const createBooking = asyncHandler(async (req, res) => {
  const { skill, date, duration, message } = req.body;

  if (!mongoose.isValidObjectId(skill)) {
    throw bookingError('Choisissez une offre de service');
  }

  // Le prestataire vient de l'annonce, jamais d'un identifiant saisi à la main.
  const offer = await Skill.findById(skill);
  if (!offer || offer.type !== 'offer' || offer.status !== 'active') {
    throw bookingError("Cette offre n'est plus disponible");
  }
  const provider = offer.owner;
  if (provider.toString() === req.user._id.toString()) {
    throw bookingError('Vous ne pouvez pas réserver votre propre service');
  }

  const bookingDate = new Date(date);
  if (!date || isNaN(bookingDate.getTime()) || bookingDate <= new Date()) {
    res.status(400);
    throw new Error('La date de réservation doit être dans le futur');
  }

  const dur = Number(duration);
  if (!Number.isFinite(dur) || dur < 0.5 || dur > 8 || !Number.isInteger(dur * 2)) {
    res.status(400);
    throw new Error('Choisissez une durée de 0,5 à 8 heures, par demi-heure');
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

  const session = await mongoose.startSession();
  let booking;
  try {
    await session.withTransaction(async () => {
      // Deux demandes du même membre ne doivent pas réserver les mêmes crédits.
      const requester = await User.findOneAndUpdate(
        { _id: req.user._id, isSuspended: false },
        { $inc: { bookingVersion: 1 } },
        { new: true, session }
      );
      if (!requester) throw bookingError('Compte indisponible', 403);
      const reserved = await getReservedHours(requester._id, session);
      if (requester.credits - reserved - dur < -3) {
        throw bookingError('Solde disponible insuffisant (limite : -3 crédits-temps)');
      }
      [booking] = await Booking.create([{
        requester: requester._id, provider, skill: offer._id,
        date: bookingDate, duration: dur, message: message || '', status: 'pending',
      }], { session });
    });
  } finally {
    await session.endSession();
  }

  // Notification au prestataire
  await createNotification({
    recipient: provider,
    type: 'booking_created',
    message: `${req.user.name} vous demande ${dur}h pour ${offer.title}`,
    link: '/dashboard?tab=incoming',
  });

  res.status(201).json(booking);
});

// Solde frais utilisé par le modal, y compris les autres demandes en cours.
export const getBookingBalance = asyncHandler(async (req, res) => {
  const reserved = await getReservedHours(req.user._id);
  res.json({ credits: req.user.credits, reserved, available: req.user.credits - reserved });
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

  const session = await mongoose.startSession();
  let updatedBooking;
  try {
    await session.withTransaction(async () => {
      // Une écriture commune au prestataire évite deux acceptations simultanées.
      await User.updateOne({ _id: req.user._id }, { $inc: { bookingVersion: 1 } }, { session });
      const current = await Booking.findById(booking._id).session(session);
      if (!current || current.status !== 'pending') {
        throw bookingError('Cette demande a déjà été traitée', 409);
      }
      if (current.proposedSlot) {
        throw bookingError('Le demandeur doit répondre au nouveau créneau proposé', 409);
      }
      if (new Date(current.date) <= new Date()) {
        throw bookingError('La date souhaitée est passée. Refusez cette demande pour libérer les crédits.');
      }
      const conflict = await Booking.findOne({
        _id: { $ne: current._id }, provider: current.provider, status: 'accepted',
        date: { $lt: getBookingEnd(current) }, endDate: { $gt: current.date },
      }).session(session);
      if (conflict) throw bookingError("Vous avez déjà un rendez-vous sur ce créneau", 409);
      current.status = 'accepted';
      updatedBooking = await current.save({ session });
    });
  } finally {
    await session.endSession();
  }

  // Notification au demandeur
  await createNotification({
    recipient: booking.requester,
    type: 'booking_accepted',
    message: `Votre réservation a été acceptée`,
    link: '/dashboard?tab=outgoing',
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

  // La condition de statut empêche d'écraser une acceptation concurrente.
  const updatedBooking = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'pending' }, { status: 'refused', proposedSlot: null }, { new: true }
  );
  if (!updatedBooking) throw bookingError('Cette demande a déjà été traitée', 409);

  // Notification au demandeur
  await createNotification({
    recipient: booking.requester,
    type: 'booking_refused',
    message: `Votre demande de réservation a été refusée`,
    link: '/dashboard?tab=outgoing',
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

  // Une demande en attente reste annulable ; un rendez-vous confirmé, avant son début.
  if (booking.status === 'pending' && !isRequester && !isAdmin) {
    throw bookingError('Utilisez Refuser pour décliner une demande reçue', 403);
  }
  if (booking.status === 'accepted' && new Date(booking.date) <= new Date()) {
    throw bookingError("Le rendez-vous a déjà commencé, il ne peut plus être annulé");
  }
  const updatedBooking = await Booking.findOneAndUpdate(
    { _id: booking._id, status: booking.status }, { status: 'cancelled', proposedSlot: null }, { new: true }
  );
  if (!updatedBooking) throw bookingError('Cette réservation a déjà été modifiée', 409);

  const otherUserId = isRequester ? booking.provider : booking.requester;
  await createNotification({
    recipient: otherUserId,
    type: 'booking_cancelled',
    message: `Une réservation a été annulée`,
    link: isRequester ? '/dashboard?tab=incoming' : '/dashboard?tab=outgoing',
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

  // Seul le bénéficiaire confirme le service et autorise le transfert.
  if (booking.requester.toString() !== req.user._id.toString()) {
    throw bookingError('Seul le demandeur peut confirmer la réalisation du service', 403);
  }

  if (booking.status === 'completed') {
    res.status(400);
    throw new Error('Cette réservation a déjà été clôturée (crédits déjà transférés)');
  }

  if (booking.status !== 'accepted') {
    res.status(400);
    throw new Error(`Seule une réservation acceptée peut être terminée (statut actuel : '${booking.status}')`);
  }

  // Attendre la fin de la durée convenue, pas seulement l'heure de début.
  if (getBookingEnd(booking) > new Date()) {
    res.status(400);
    throw new Error("Attendez la fin du créneau pour confirmer la réalisation du service");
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
      currentBooking.proposedSlot = null;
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
  await createNotification({
    recipient: finishedBooking.provider,
    type: 'booking_completed',
    message: `Réservation terminée ! Vous avez reçu ${finishedBooking.duration} crédit(s)-temps`,
    link: '/wallet',
  });
  await createNotification({
    recipient: finishedBooking.requester,
    type: 'booking_completed',
    message: `Service terminé ! N'hésitez pas à laisser un avis`,
    link: '/dashboard?tab=outgoing',
  });

  res.json({
    message: 'Réservation clôturée et crédits transférés avec succès',
    booking: finishedBooking,
    transaction: createdTransaction,
  });
});
