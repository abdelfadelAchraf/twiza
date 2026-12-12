export const CALENDAR_TIMEZONE = 'Africa/Casablanca';
const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: CALENDAR_TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit',
});

export const calendarDateKey = (value) => {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  const parts = dateFormatter.formatToParts(date);
  return ['year', 'month', 'day'].map((name) => parts.find((part) => part.type === name).value).join('-');
};

// Les dates de la grille sont des jours civils, indépendants du fuseau du navigateur.
export const shiftCalendarMonth = (month, offset) => {
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 + offset, 1)).toISOString().slice(0, 7);
};

export const getCalendarDays = (month) => {
  const first = new Date(`${month}-01T12:00:00Z`);
  const offset = (first.getUTCDay() + 6) % 7; // Semaine du lundi au dimanche.
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(first);
    day.setUTCDate(1 - offset + index);
    return day.toISOString().slice(0, 10);
  });
};

export const bookingEndDate = (booking) => new Date(
  booking.endDate || new Date(booking.date).getTime() + Number(booking.duration) * 3600000
);

export const bookingOnDate = (booking, dateKey) => {
  const start = calendarDateKey(booking.date);
  // Une séance qui finit exactement à minuit n'occupe pas le lendemain.
  const end = calendarDateKey(bookingEndDate(booking).getTime() - 1);
  return Boolean(start && end && start <= dateKey && dateKey <= end);
};

const idOf = (member) => typeof member === 'string' ? member : member?._id;
export const isCalendarProvider = (booking, userId) => idOf(booking.provider) === userId;

export const filterCalendarBookings = (bookings, userId, role = 'all', status = 'scheduled') =>
  bookings.filter((booking) => {
    const provider = isCalendarProvider(booking, userId);
    const requester = idOf(booking.requester) === userId;
    if (!provider && !requester) return false;
    if (role === 'provider' && !provider) return false;
    if (role === 'requester' && !requester) return false;
    if (status === 'scheduled') return ['pending', 'accepted'].includes(booking.status);
    return status === 'all' || booking.status === status;
  }).sort((a, b) => new Date(a.date) - new Date(b.date));
