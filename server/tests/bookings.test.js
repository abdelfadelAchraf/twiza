import { before, after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Skill from '../models/Skill.js';
import Booking from '../models/Booking.js';
import Transaction from '../models/Transaction.js';
import Review from '../models/Review.js';
import Notification from '../models/Notification.js';
import generateToken from '../utils/generateToken.js';
import { seedDemo } from '../seed/seedDemo.js';
import { seedSkills } from '../seed/seedSkills.js';
import { seedActivity } from '../seed/seedActivity.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'twiza-local-booking-tests-only';
const { default: app } = await import('../server.js');

// Base locale unique : aucune lecture ni suppression des données de l'application.
const dbName = `twiza_test_${randomUUID().replaceAll('-', '')}`;
let server;
let baseUrl;
let requester;
let provider;
let other;
let offer;
const future = () => new Date(Date.now() + 86400000).toISOString();

before(async () => {
  await mongoose.connect('mongodb://127.0.0.1:27017/?directConnection=true', {
    dbName, serverSelectionTimeoutMS: 5000,
  });
  await Promise.all([User.init(), Skill.init(), Booking.init(), Transaction.init(), Review.init(), Notification.init()]);
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

beforeEach(async () => {
  await Promise.all([User, Skill, Booking, Transaction, Review, Notification].map((model) => model.deleteMany({})));
  [requester, provider, other] = await User.create(['Demandeur', 'Prestataire', 'Autre membre'].map((name, i) => ({
    name, email: `member${i}@test.local`, password: 'test-password',
  })));
  offer = await Skill.create({
    title: 'Cours de français', description: 'Conversation', category: 'langues', type: 'offer', owner: provider._id,
  });
});

async function api(user, method, path, body) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: { Authorization: `Bearer ${generateToken(user._id)}`, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: response.status, body: await response.json() };
}

const reserve = (user = requester, overrides = {}) => api(user, 'POST', '/bookings', {
  skill: offer._id, date: future(), duration: 2, ...overrides,
});
const action = (user, id, name) => api(user, 'PATCH', `/bookings/${id}/${name}`);
const balance = async () => (await api(requester, 'GET', '/bookings/balance')).body;

const newSlotDate = () => new Date(Date.now() + 3 * 86400000).toISOString();
const propose = (user, booking, date = newSlotDate()) => api(user, 'PATCH', `/bookings/${booking._id}/propose-slot`, { date });
const respondToSlot = (user, booking, accept = true, proposalId = booking.proposedSlot._id) =>
  api(user, 'PATCH', `/bookings/${booking._id}/${accept ? 'accept-slot' : 'decline-slot'}`, { proposalId });

test('un nouveau créneau attend le demandeur et conserve la durée et les crédits', async () => {
  const booking = (await reserve()).body;
  const date = newSlotDate();
  const proposed = await propose(provider, booking, date);
  assert.equal(proposed.status, 200);
  assert.equal(proposed.body.date, booking.date);
  assert.equal(proposed.body.status, 'pending');
  assert.equal(proposed.body.proposedSlot.date, date);
  assert.equal((await action(provider, booking._id, 'accept')).status, 409);
  assert.equal((await respondToSlot(provider, proposed.body)).status, 403);
  const accepted = await respondToSlot(requester, proposed.body);
  assert.equal(accepted.status, 200);
  assert.equal(accepted.body.status, 'accepted');
  assert.equal(accepted.body.date, date);
  assert.equal(accepted.body.duration, 2);
  assert.equal(new Date(accepted.body.endDate) - new Date(date), 2 * 3600000);
  assert.equal(accepted.body.proposedSlot, null);
  assert.deepEqual(await balance(), { credits: 2, reserved: 2, available: 0 });
  assert.equal(await Transaction.countDocuments(), 0);
  assert.ok(await Notification.exists({ recipient: provider._id, type: 'booking_accepted' }));
  assert.equal((await respondToSlot(requester, proposed.body)).status, 409);
});

test('le refus conserve un rendez-vous confirmé et une ancienne réponse ne traite pas une nouvelle proposition', async () => {
  const booking = (await reserve()).body;
  await action(provider, booking._id, 'accept');
  const first = (await propose(provider, booking)).body;
  assert.equal((await propose(provider, booking)).status, 409);
  assert.equal((await respondToSlot(other, first, false)).status, 403);
  const declined = await respondToSlot(requester, first, false);
  assert.equal(declined.status, 200);
  assert.equal(declined.body.date, booking.date);
  assert.equal(declined.body.status, 'accepted');
  const second = (await propose(provider, booking)).body;
  assert.notEqual(first.proposedSlot._id, second.proposedSlot._id);
  assert.equal((await respondToSlot(requester, first)).status, 409);
  assert.equal((await respondToSlot(requester, first, false)).status, 409);
  assert.equal((await respondToSlot(requester, second)).status, 200);
});

test('seul le prestataire propose une nouvelle date future avant le début du service confirmé', async () => {
  const booking = (await reserve()).body;
  assert.equal((await propose(requester, booking)).status, 403);
  assert.equal((await propose(other, booking)).status, 403);
  assert.equal((await propose(provider, booking, 'invalide')).status, 400);
  assert.equal((await propose(provider, booking, new Date(0).toISOString())).status, 400);
  assert.equal((await propose(provider, booking, booking.date)).status, 400);
  await action(provider, booking._id, 'accept');
  await Booking.updateOne({ _id: booking._id }, { date: new Date(Date.now() - 3600000) });
  assert.equal((await propose(provider, booking)).status, 400);
});

test('la disponibilité est vérifiée de nouveau lorsque le demandeur accepte', async () => {
  const booking = (await reserve()).body;
  const date = newSlotDate();
  const proposed = (await propose(provider, booking, date)).body;
  const conflict = (await reserve(other, { date })).body;
  await action(provider, conflict._id, 'accept');
  assert.equal((await respondToSlot(requester, proposed)).status, 409);
  const unchanged = await Booking.findById(booking._id);
  assert.equal(unchanged.date.toISOString(), booking.date);
  assert.equal(unchanged.status, 'pending');
  assert.ok(unchanged.proposedSlot);
  assert.equal((await respondToSlot(requester, proposed, false)).status, 200);
  assert.equal((await propose(provider, booking, date)).status, 409);
});

test('deux nouveaux créneaux simultanés ne confirment pas le même horaire', async () => {
  const first = (await reserve()).body;
  const second = (await reserve(other)).body;
  const date = newSlotDate();
  const a = (await propose(provider, first, date)).body;
  const b = (await propose(provider, second, date)).body;
  const results = await Promise.all([respondToSlot(requester, a), respondToSlot(other, b)]);
  assert.deepEqual(results.map((result) => result.status).sort(), [200, 409]);
  assert.equal(await Booking.countDocuments({ status: 'accepted' }), 1);
});

test('une proposition expirée ou annulée ne peut plus être acceptée', async () => {
  const booking = (await reserve()).body;
  const proposed = (await propose(provider, booking)).body;
  await Booking.updateOne({ _id: booking._id }, { 'proposedSlot.date': new Date(0) });
  assert.equal((await respondToSlot(requester, proposed)).status, 400);
  assert.equal((await respondToSlot(requester, proposed, false)).status, 200);
  const next = (await propose(provider, booking)).body;
  await action(requester, booking._id, 'cancel');
  assert.equal((await respondToSlot(requester, next)).status, 409);
  assert.equal((await propose(provider, booking)).status, 409);
  assert.equal((await Booking.findById(booking._id)).proposedSlot, null);
  assert.equal((await balance()).reserved, 0);
});

test('une demande concerne une offre active, une date future et une durée par demi-heure', async () => {
  assert.equal((await reserve(requester, { skill: undefined })).status, 400);
  assert.equal((await reserve(provider)).status, 400);
  assert.equal((await reserve(requester, { duration: 0.7 })).status, 400);
  assert.equal((await reserve(requester, { date: new Date(0).toISOString() })).status, 400);
  offer.status = 'paused';
  await offer.save();
  assert.equal((await reserve()).status, 400);
  offer.status = 'active';
  offer.type = 'request';
  await offer.save();
  assert.equal((await reserve()).status, 400);
  offer.type = 'offer';
  await offer.save();
  const created = await reserve();
  assert.equal(created.status, 201);
  assert.equal(created.body.provider, provider.id);
  assert.equal(created.body.status, 'pending');
  const notification = await Notification.findOne({ recipient: provider._id });
  assert.equal(notification.link, '/dashboard?tab=incoming');
});

test('réserver et accepter ne débitent rien ; annuler ou refuser libère les heures', async () => {
  const first = (await reserve()).body;
  const second = (await reserve()).body;
  assert.deepEqual(await balance(), { credits: 2, reserved: 4, available: -2 });
  assert.equal((await reserve()).status, 400);
  assert.equal((await action(provider, first._id, 'accept')).status, 200);
  assert.equal(await Transaction.countDocuments(), 0);
  assert.equal((await action(provider, first._id, 'cancel')).status, 200);
  assert.equal((await action(provider, second._id, 'refuse')).status, 200);
  assert.deepEqual(await balance(), { credits: 2, reserved: 0, available: 2 });
});

test('deux demandes simultanées ne réservent pas les mêmes crédits', async () => {
  const results = await Promise.all([reserve(requester, { duration: 3 }), reserve(requester, { duration: 3 })]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 400]);
  assert.equal((await balance()).reserved, 3);
});

test('deux rendez-vous qui se chevauchent ne peuvent pas être acceptés ensemble', async () => {
  const date = future();
  const first = (await reserve(requester, { date })).body;
  const second = (await reserve(other, { date })).body;
  const results = await Promise.all([
    action(provider, first._id, 'accept'), action(provider, second._id, 'accept'),
  ]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  assert.equal(await Booking.countDocuments({ status: 'accepted' }), 1);
});

test('seul le demandeur confirme après la fin : un transfert puis deux avis', async () => {
  const booking = (await reserve()).body;
  assert.equal((await action(other, booking._id, 'accept')).status, 403);
  await action(provider, booking._id, 'accept');
  assert.equal((await action(provider, booking._id, 'complete')).status, 403);
  assert.equal((await action(requester, booking._id, 'complete')).status, 400);
  // Faire avancer le scénario sans attendre réellement deux heures.
  const stored = await Booking.findById(booking._id);
  stored.date = new Date(Date.now() - 3600000);
  await stored.save();
  assert.equal((await action(requester, booking._id, 'complete')).status, 400);
  assert.equal((await action(requester, booking._id, 'cancel')).status, 400);
  stored.date = new Date(Date.now() - 3 * 3600000);
  await stored.save();
  const results = await Promise.all([
    action(requester, booking._id, 'complete'), action(requester, booking._id, 'complete'),
  ]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 400]);
  assert.equal(await Transaction.countDocuments(), 1);
  assert.equal((await User.findById(requester._id)).credits, 0);
  assert.equal((await User.findById(provider._id)).credits, 4);
  assert.equal((await balance()).reserved, 0);
  for (const user of [requester, provider]) {
    const review = await api(user, 'POST', '/reviews', { bookingId: booking._id, rating: 5, comment: 'Merci !' });
    assert.equal(review.status, 201);
  }
  assert.equal((await api(requester, 'POST', '/reviews', { bookingId: booking._id, rating: 5 })).status, 409);
});

test('une demande expirée reste annulable et ne peut plus être acceptée', async () => {
  const booking = (await reserve()).body;
  await Booking.updateOne({ _id: booking._id }, { date: new Date(0), endDate: new Date(3600000) });
  assert.equal((await action(provider, booking._id, 'accept')).status, 400);
  assert.equal((await action(requester, booking._id, 'cancel')).status, 200);
  assert.equal((await balance()).reserved, 0);
});

test('un échec pendant le transfert annule aussi le débit et le crédit', async () => {
  const booking = await Booking.create({
    requester: requester._id, provider: provider._id, skill: offer._id,
    duration: 2, date: new Date(Date.now() - 3 * 3600000), status: 'accepted',
  });
  // Simuler une panne d'enregistrement de l'historique, après modification des soldes.
  const originalCreate = Transaction.create;
  Transaction.create = async () => { throw new Error('Panne simulée'); };
  try {
    assert.equal((await action(requester, booking.id, 'complete')).status, 400);
  } finally {
    Transaction.create = originalCreate;
  }
  assert.equal((await User.findById(requester._id)).credits, 2);
  assert.equal((await User.findById(provider._id)).credits, 2);
  assert.equal((await Booking.findById(booking._id)).status, 'accepted');
  assert.equal(await Transaction.countDocuments(), 0);
});

test('le seed crée 49 annonces et préserve les modifications lors du second passage', async () => {
  await seedDemo();
  assert.equal(await Skill.countDocuments({ seedKey: { $exists: true } }), 49);
  const sample = await Skill.findOne({ seedKey: 'twiza-langues-1' });
  sample.title = 'Titre personnalisé';
  await sample.save();
  const updatedAt = sample.updatedAt.getTime();
  await seedDemo();
  assert.equal(await Skill.countDocuments({ seedKey: { $exists: true } }), 49);
  const preserved = await Skill.findById(sample._id);
  assert.equal(preserved.title, 'Titre personnalisé');
  assert.equal(preserved.updatedAt.getTime(), updatedAt);
});

test('les détails et cinq suggestions sont publics, actifs et de la même catégorie', async () => {
  await seedDemo();
  const sample = await Skill.findOne({ seedKey: 'twiza-informatique-1' });
  const detail = await fetch(`${baseUrl}/skills/${sample.id}`);
  assert.equal(detail.status, 200);
  const detailData = await detail.json();
  assert.equal(detailData.owner.email, undefined);
  assert.equal(detailData.owner.password, undefined);
  let response = await fetch(`${baseUrl}/skills/${sample.id}/similar`);
  assert.equal(response.status, 200);
  let suggestions = await response.json();
  assert.equal(suggestions.length, 5);
  assert.ok(suggestions.every((item) => item._id !== sample.id && item.category === 'informatique' && item.type === 'offer' && item.status === 'active'));
  // Une offre masquée est remplacée par la demande de la même catégorie.
  const hiddenId = suggestions[0]._id;
  await Skill.updateOne({ _id: hiddenId }, { status: 'paused' });
  response = await fetch(`${baseUrl}/skills/${sample.id}/similar`);
  suggestions = await response.json();
  assert.equal(suggestions.length, 5);
  assert.ok(suggestions.every((item) => item._id !== hiddenId && item._id !== sample.id && item.category === 'informatique'));
  assert.equal(suggestions[4].type, 'request');
  assert.equal((await fetch(`${baseUrl}/skills/${new mongoose.Types.ObjectId()}/similar`)).status, 404);
});

test('le seed d’activité remplit les graphiques et permet une validation immédiate sans doublons', async () => {
  await seedDemo({ activity: true });
  assert.equal(await Booking.countDocuments(), 55);
  assert.equal(await Transaction.countDocuments(), 30);
  const sara = await User.findOne({ email: 'sara@twiza.ma' });
  assert.equal(sara.credits, 4);
  assert.ok((await Booking.find()).every((booking) => Number.isInteger(booking.duration * 2)));
  const members = await User.find({ email: { $in: ['sara', 'karim', 'salma', 'omar', 'youssef'].map((name) => `${name}@twiza.ma`) } });
  assert.equal(members.reduce((sum, member) => sum + member.credits, 0), 10);
  assert.equal((await User.findById(requester._id)).credits, 2);
  const transfers = await Transaction.find({ $or: [{ from: sara._id }, { to: sara._id }] });
  assert.equal(transfers.length, 12);
  assert.ok(transfers.every((transfer) => transfer.createdAt <= new Date()));
  assert.equal(new Set(transfers.map((transfer) => transfer.createdAt.toISOString().slice(0, 7))).size, 6);
  const ready = await Booking.findOne({ requester: sara._id, status: 'accepted', endDate: { $lt: new Date() } });
  assert.equal((await action(sara, ready.id, 'complete')).status, 200);
  assert.equal((await User.findById(sara._id)).credits, 3.5);
  assert.equal(await seedActivity(), 0);
  assert.equal(await Booking.countDocuments(), 55);
  assert.equal(await Transaction.countDocuments(), 31);
  assert.equal((await User.findById(sara._id)).credits, 3.5);
  assert.equal((await Booking.findById(ready._id)).status, 'completed');
});

test('le seed d’activité annule tous les transferts si un solde est insuffisant', async () => {
  await seedDemo();
  await User.updateOne({ email: 'karim@twiza.ma' }, { credits: 0 });
  await assert.rejects(seedActivity(), /Crédits disponibles insuffisants/);
  assert.equal(await Booking.countDocuments(), 0);
  assert.equal(await Transaction.countDocuments(), 0);
  assert.equal((await User.findOne({ email: 'sara@twiza.ma' })).credits, 2);
});

test('les suggestions restent vides sans correspondance et le seed est désactivé en production', async () => {
  const response = await fetch(`${baseUrl}/skills/${offer.id}/similar`);
  assert.deepEqual(await response.json(), []);
  const previousEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    assert.equal(await seedSkills(), 0);
    assert.equal(await seedActivity(), 0);
  }
  finally { process.env.NODE_ENV = previousEnv; }
  assert.equal(await Skill.countDocuments(), 1);
});
