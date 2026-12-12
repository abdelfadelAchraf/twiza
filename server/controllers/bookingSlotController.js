import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { bookingError } from '../utils/bookingRules.js';
import { createNotification } from '../utils/notify.js';

const checkChangeAllowed = (booking) => {
  if (!['pending', 'accepted'].includes(booking.status)) {
    throw bookingError('Cette réservation ne peut plus être replanifiée', 409);
  }
  if (booking.status === 'accepted' && booking.date <= new Date()) {
    throw bookingError('Le rendez-vous confirmé a déjà commencé');
  }
};

const checkAvailable = async (booking, date, session = null) => {
  const end = new Date(date.getTime() + booking.duration * 3600000);
  const conflict = await Booking.findOne({
    _id: { $ne: booking._id }, provider: booking.provider, status: 'accepted',
    date: { $lt: end }, endDate: { $gt: date },
  }).session(session);
  if (conflict) throw bookingError('Le prestataire a déjà un rendez-vous sur ce créneau', 409);
};

// Le prestataire propose une date. La durée et les crédits restent inchangés.
export const proposeSlot = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw bookingError('Réservation introuvable', 404);
  if (booking.provider.toString() !== req.user._id.toString()) {
    throw bookingError('Seul le prestataire peut proposer un autre créneau', 403);
  }
  checkChangeAllowed(booking);
  if (booking.proposedSlot) throw bookingError('Une proposition attend déjà la réponse du demandeur', 409);
  const date = new Date(req.body.date);
  if (!req.body.date || !Number.isFinite(date.getTime()) || date <= new Date()) {
    throw bookingError('Choisissez une date et une heure futures');
  }
  if (date.getTime() === booking.date.getTime()) throw bookingError('Choisissez un créneau différent');
  await checkAvailable(booking, date);
  const updated = await Booking.findOneAndUpdate({
    _id: booking._id, status: booking.status, date: booking.date, proposedSlot: null,
  }, { proposedSlot: { _id: new mongoose.Types.ObjectId(), date, createdAt: new Date() } }, { new: true, runValidators: true });
  if (!updated) throw bookingError('La réservation a changé. Actualisez la page.', 409);
  await createNotification({
    recipient: booking.requester, type: 'info',
    message: 'Le prestataire propose un autre créneau. Acceptez-le ou refusez-le dans vos réservations.',
    link: '/dashboard?tab=outgoing',
  });
  res.json(updated);
});

// L'identifiant de proposition empêche de répondre à une ancienne proposition.
export const acceptSlot = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.body.proposalId)) throw bookingError('Proposition invalide');
  const session = await mongoose.startSession();
  let updated;
  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findById(req.params.id).session(session);
      if (!booking) throw bookingError('Réservation introuvable', 404);
      if (booking.requester.toString() !== req.user._id.toString()) {
        throw bookingError('Seul le demandeur peut accepter ce créneau', 403);
      }
      checkChangeAllowed(booking);
      if (booking.proposedSlot?._id.toString() !== req.body.proposalId) {
        throw bookingError('Cette proposition a déjà été traitée ou remplacée', 409);
      }
      const date = booking.proposedSlot.date;
      if (date <= new Date()) throw bookingError('Le créneau proposé est passé. Refusez-le pour demander une nouvelle proposition.');
      // Même verrou que l'acceptation classique : pas de double rendez-vous simultané.
      const provider = await User.findOneAndUpdate(
        { _id: booking.provider, isSuspended: false }, { $inc: { bookingVersion: 1 } }, { new: true, session }
      );
      if (!provider) throw bookingError('Ce prestataire est indisponible');
      await checkAvailable(booking, date, session);
      booking.date = date;
      booking.status = 'accepted';
      booking.proposedSlot = null;
      // Le hook du modèle recalcule endDate avec la durée initiale.
      updated = await booking.save({ session });
    });
  } finally {
    await session.endSession();
  }
  await createNotification({
    recipient: updated.provider, type: 'booking_accepted',
    message: 'Le demandeur a accepté votre nouveau créneau. Le rendez-vous est confirmé.',
    link: '/dashboard?tab=incoming',
  });
  res.json(updated);
});

export const declineSlot = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.body.proposalId)) throw bookingError('Proposition invalide');
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw bookingError('Réservation introuvable', 404);
  if (booking.requester.toString() !== req.user._id.toString()) {
    throw bookingError('Seul le demandeur peut refuser ce créneau', 403);
  }
  // Même expirée, la proposition peut être refusée sans annuler le rendez-vous initial.
  const updated = await Booking.findOneAndUpdate({
    _id: booking._id, status: { $in: ['pending', 'accepted'] }, 'proposedSlot._id': req.body.proposalId,
  }, { proposedSlot: null }, { new: true });
  if (!updated) throw bookingError('Cette proposition a déjà été traitée', 409);
  await createNotification({
    recipient: booking.provider, type: 'info',
    message: 'Le nouveau créneau a été refusé. La date initiale est conservée.',
    link: '/dashboard?tab=incoming',
  });
  res.json(updated);
});
