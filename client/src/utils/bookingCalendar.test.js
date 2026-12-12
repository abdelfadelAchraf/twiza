import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarDateKey, shiftCalendarMonth, getCalendarDays, bookingOnDate, filterCalendarBookings } from './bookingCalendar.js';

test('la grille commence un lundi et couvre les changements de mois et les années bissextiles', () => {
  const days = getCalendarDays('2024-02');
  assert.equal(days.length, 42);
  assert.equal(days[0], '2024-01-29');
  assert.ok(days.includes('2024-02-29'));
  assert.equal(new Set(days).size, 42);
  assert.equal(shiftCalendarMonth('2026-12', 1), '2027-01');
  assert.equal(shiftCalendarMonth('2026-01', -1), '2025-12');
});

test('les rendez-vous sont placés au jour du Maroc et non au jour UTC', () => {
  assert.equal(calendarDateKey('2026-01-10T23:30:00Z'), '2026-01-11');
  const booking = { date: '2026-01-10T23:30:00Z', duration: 1 };
  assert.equal(bookingOnDate(booking, '2026-01-10'), false);
  assert.equal(bookingOnDate(booking, '2026-01-11'), true);
  assert.equal(bookingOnDate(booking, '2026-01-12'), false);
});

test('une séance traversant minuit apparaît sur les deux jours, mais une fin à minuit est exclusive', () => {
  const booking = { date: '2026-01-10T22:00:00Z', duration: 2 };
  assert.equal(bookingOnDate(booking, '2026-01-10'), true);
  assert.equal(bookingOnDate(booking, '2026-01-11'), true);
  assert.equal(bookingOnDate({ ...booking, duration: 1 }, '2026-01-11'), false);
  assert.equal(bookingOnDate({ ...booking, endDate: '2026-01-10T23:00:00Z' }, '2026-01-11'), false);
});

test('le calendrier filtre le rôle et distingue propositions, confirmations et historique', () => {
  const bookings = [
    { _id: '1', provider: { _id: 'sara' }, requester: { _id: 'karim' }, status: 'accepted', date: '2026-01-12T12:00:00Z' },
    { _id: '2', provider: 'karim', requester: 'sara', status: 'pending', date: '2026-01-11T12:00:00Z' },
    { _id: '3', provider: null, requester: 'sara', status: 'cancelled', date: '2026-01-10T12:00:00Z' },
    { _id: '4', provider: 'karim', requester: 'youssef', status: 'accepted', date: '2026-01-09T12:00:00Z' },
  ];
  assert.deepEqual(filterCalendarBookings(bookings, 'sara').map((item) => item._id), ['2', '1']);
  assert.deepEqual(filterCalendarBookings(bookings, 'sara', 'provider').map((item) => item._id), ['1']);
  assert.deepEqual(filterCalendarBookings(bookings, 'sara', 'requester', 'all').map((item) => item._id), ['3', '2']);
  assert.deepEqual(filterCalendarBookings(bookings, 'sara', 'all', 'accepted').map((item) => item._id), ['1']);
  assert.deepEqual(filterCalendarBookings([], 'sara'), []);
});
