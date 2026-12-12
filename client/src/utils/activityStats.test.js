import test from 'node:test';
import assert from 'node:assert/strict';
import { getBookingDistribution, getMonthlyActivity } from './activityStats.js';

const now = new Date('2026-02-10T12:00:00Z');

test('les mois sans transfert restent à zéro et le changement d’année est conservé', () => {
  const result = getMonthlyActivity([], 'sara', 3, now);
  assert.deepEqual(result.map((item) => item.key), ['2025-12', '2026-1', '2026-2']);
  assert.ok(result.every((item) => item.earned === 0 && item.spent === 0));
});

test('les crédits reçus et envoyés sont additionnés dans le bon sens', () => {
  const result = getMonthlyActivity([
    { to: { _id: 'sara' }, from: { _id: 'karim' }, hours: 2, createdAt: '2026-01-05' },
    { to: 'sara', from: 'karim', hours: 0.5, createdAt: '2026-01-07' },
    { to: 'karim', from: 'sara', hours: 1.5, createdAt: '2026-01-10' },
    { to: 'karim', from: 'youssef', hours: 9, createdAt: '2026-01-10' },
    { to: null, from: 'sara', hours: 1, createdAt: '2026-02-01' },
  ], 'sara', 3, now);
  assert.equal(result[1].earned, 2.5);
  assert.equal(result[1].spent, 1.5);
  assert.equal(result[2].spent, 1);
});

test('le mois est calculé à Casablanca et les données hors période sont ignorées', () => {
  const result = getMonthlyActivity([
    { to: 'sara', hours: 1, createdAt: '2025-12-31T23:30:00Z' },
    { to: 'sara', hours: 8, createdAt: '2025-11-01' },
    { to: 'sara', hours: 4, createdAt: '2026-02-20' },
    { to: 'sara', hours: 4, createdAt: 'invalide' },
    { to: 'sara', hours: -2, createdAt: '2026-01-01' },
  ], 'sara', 3, now);
  assert.equal(result[0].earned, 0);
  assert.equal(result[1].earned, 1);
  assert.equal(result[2].earned, 0);
  assert.equal(getMonthlyActivity([], 'sara', 12, now).length, 12);
});

test('la répartition distingue les demandes reçues et envoyées sans double comptage', () => {
  const bookings = [
    { provider: { _id: 'sara' }, requester: { _id: 'karim' }, status: 'pending' },
    { provider: 'karim', requester: 'sara', status: 'completed' },
    { provider: 'karim', requester: 'sara', status: 'refused' },
    { provider: 'karim', requester: 'youssef', status: 'accepted' },
  ];
  const total = (scope) => getBookingDistribution(bookings, 'sara', scope).reduce((sum, item) => sum + item.count, 0);
  assert.equal(total('all'), 3);
  assert.equal(total('incoming'), 1);
  assert.equal(total('outgoing'), 2);
  assert.equal(getBookingDistribution(bookings, 'sara', 'outgoing').find((item) => item.key === 'completed').count, 1);
});
