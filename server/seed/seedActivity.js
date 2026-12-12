import { createHash } from 'node:crypto';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';
import Skill from '../models/Skill.js';
import { getReservedHours } from '../utils/bookingRules.js';

const emails = ['sara', 'karim', 'salma', 'omar', 'youssef'].map((name) => `${name}@twiza.ma`);
// Identifiants fixes : relancer le seed ne recrée pas les échanges ni les débits.
const demoId = (key) => new mongoose.Types.ObjectId(createHash('sha256').update(`twiza-activity-v1:${key}`).digest('hex').slice(0, 24));

export const seedActivity = async () => {
  if (process.env.NODE_ENV === 'production') return 0;
  const session = await mongoose.startSession();
  let created = 0;
  try {
    await session.withTransaction(async () => {
      created = 0;
      const users = await Promise.all(emails.map((email) => User.findOne({ email, isSuspended: false }).session(session)));
      if (users.some((user) => !user)) throw new Error('Créez les cinq membres de démonstration avant leur activité.');
      const offers = await Promise.all(users.map((user) => Skill.findOne({ owner: user._id, type: 'offer', status: 'active' }).session(session)));
      if (offers.some((offer) => !offer)) throw new Error('Chaque membre de démonstration doit avoir une offre active.');
      const now = new Date();
      const deltas = users.map(() => 0);

      // Six mois de services terminés, dans les deux sens pour chaque membre.
      for (let month = 5; month >= 0; month--) {
        for (let index = 0; index < users.length; index++) {
          const next = (index + 1) % users.length;
          const _id = demoId(`completed-${month}-${index}`);
          if (await Booking.exists({ _id }).session(session)) continue;
          const date = month === 0
            ? new Date(now.getTime() - (20 - index * 3) * 3600000)
            : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - month, 15, index * 3));
          const duration = month === 0 ? 0.5 + index * 0.5 : 0.5 + (month % 3) * 0.5;
          const end = new Date(date.getTime() + duration * 3600000);
          await Booking.create([{ _id, requester: users[index]._id, provider: users[next]._id,
            skill: offers[next]._id, date, duration, status: 'completed',
            message: 'Échange de démonstration réalisé et validé par le demandeur.', createdAt: date, updatedAt: end,
          }], { session });
          await Transaction.create([{ from: users[index]._id, to: users[next]._id, booking: _id,
            hours: duration, createdAt: end, updatedAt: end,
          }], { session });
          deltas[index] -= duration;
          deltas[next] += duration;
          created++;
        }
      }

      // Appliquer seulement les nouveaux transferts, sans réinitialiser les soldes existants.
      for (let index = 0; index < users.length; index++) {
        const reserved = await getReservedHours(users[index]._id, session);
        if (users[index].credits + deltas[index] < reserved) {
          throw new Error(`Crédits disponibles insuffisants pour la démo de ${users[index].email}. Aucune activité ajoutée.`);
        }
        if (deltas[index] !== 0) {
          await User.updateOne({ _id: users[index]._id }, { $inc: { credits: deltas[index], bookingVersion: 1 } }, { session });
        }
      }

      const examples = [
        { key: 'upcoming', status: 'accepted', days: 1, duration: 0.5 },
        { key: 'pending', status: 'pending', days: 2, duration: 0.5 },
        { key: 'ready', status: 'accepted', days: -1, duration: 0.5 },
        { key: 'refused', status: 'refused', days: -2, duration: 0.5 },
        { key: 'cancelled', status: 'cancelled', days: -3, duration: 0.5 },
      ];
      for (let index = 0; index < users.length; index++) {
        const next = (index + 1) % users.length;
        for (const example of examples) {
          const _id = demoId(`${example.key}-${index}`);
          if (await Booking.exists({ _id }).session(session)) continue;
          const date = new Date(now.getTime() + example.days * 86400000 + index * 3600000);
          const endDate = new Date(date.getTime() + example.duration * 3600000);
          if (['pending', 'accepted'].includes(example.status)) {
            const user = await User.findById(users[index]._id).session(session);
            const reserved = await getReservedHours(user._id, session);
            if (user.credits - reserved < example.duration) continue;
            const conflict = await Booking.exists({ provider: users[next]._id, status: 'accepted', date: { $lt: endDate }, endDate: { $gt: date } }).session(session);
            if (conflict) continue;
          }
          await Booking.create([{ _id, requester: users[index]._id, provider: users[next]._id,
            skill: offers[next]._id, date, duration: example.duration, status: example.status,
            message: example.key === 'ready'
              ? 'Démonstration : ce rendez-vous est déjà terminé. Cliquez sur « Valider le service » pour transférer les crédits immédiatement.'
              : 'Réservation de démonstration pour découvrir le calendrier, les propositions de créneaux et les différents statuts des échanges.',
            ...(example.key === 'pending' ? { proposedSlot: { date: new Date(date.getTime() + 86400000) } } : {}),
          }], { session });
          created++;
        }
      }
    });
  } finally {
    await session.endSession();
  }
  console.log(`Seed : ${created} réservation(s) de démonstration ajoutée(s), transferts et soldes synchronisés`);
  return created;
};
