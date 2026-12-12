// Regrouper les transferts par mois dans le fuseau utilisé par Twiza.
const monthFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Casablanca', year: 'numeric', month: '2-digit',
});
const monthParts = (date) => {
  const parts = monthFormatter.formatToParts(date);
  return {
    year: Number(parts.find((part) => part.type === 'year').value),
    month: Number(parts.find((part) => part.type === 'month').value),
  };
};
const memberId = (member) => typeof member === 'string' ? member : member?._id;

export const getMonthlyActivity = (transactions, userId, months = 6, now = new Date()) => {
  const current = monthParts(now);
  const periods = Array.from({ length: months }, (_, index) => {
    const date = new Date(Date.UTC(current.year, current.month - months + index, 1));
    return {
      key: `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}`,
      label: date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit', timeZone: 'UTC' }),
      earned: 0, spent: 0,
    };
  });

  for (const transaction of transactions) {
    const date = new Date(transaction.createdAt);
    const hours = Number(transaction.hours);
    if (!Number.isFinite(date.getTime()) || date > now || !Number.isFinite(hours) || hours <= 0) continue;
    const { year, month } = monthParts(date);
    const period = periods.find((item) => item.key === `${year}-${month}`);
    if (!period) continue;
    // Les crédits reçus correspondent aux heures de service rendues.
    if (memberId(transaction.to) === userId) period.earned += hours;
    else if (memberId(transaction.from) === userId) period.spent += hours;
  }
  return periods;
};

export const BOOKING_STATUSES = [
  { key: 'pending', label: 'En attente', color: '#E6A817' },
  { key: 'accepted', label: 'Confirmées', color: '#7C8DD6' },
  { key: 'completed', label: 'Terminées', color: '#2B3FA3' },
  { key: 'refused', label: 'Refusées', color: '#D88282' },
  { key: 'cancelled', label: 'Annulées', color: '#A9B2C3' },
];

export const getBookingDistribution = (bookings, userId, scope = 'all') => {
  const selected = bookings.filter((booking) => {
    const received = memberId(booking.provider) === userId;
    const sent = memberId(booking.requester) === userId;
    return scope === 'incoming' ? received : scope === 'outgoing' ? sent : received || sent;
  });
  return BOOKING_STATUSES.map((status) => ({
    ...status, count: selected.filter((booking) => booking.status === status.key).length,
  }));
};
