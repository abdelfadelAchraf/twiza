import { useState } from 'react';
import { Alert, Button, Empty, Modal, Select, Skeleton, Space, Tag } from 'antd';
import { CalendarOutlined, LeftOutlined, RightOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import {
  CALENDAR_TIMEZONE, calendarDateKey, shiftCalendarMonth, getCalendarDays,
  bookingEndDate, bookingOnDate, isCalendarProvider, filterCalendarBookings,
} from '../utils/bookingCalendar';
import './bookingCalendar.css';
import BookingSlotProposal from './BookingSlotProposal';

const statuses = {
  pending: { label: 'En attente', color: 'gold' },
  accepted: { label: 'Confirmé', color: 'green' },
  completed: { label: 'Terminé', color: 'blue' },
  refused: { label: 'Refusé', color: 'red' },
  cancelled: { label: 'Annulé', color: 'default' },
};
const dayLabel = (day, options) => new Date(`${day}T12:00:00Z`).toLocaleDateString('fr-FR', { timeZone: 'UTC', ...options });
const timeLabel = (date) => new Date(date).toLocaleTimeString('fr-FR', { timeZone: CALENDAR_TIMEZONE, hour: '2-digit', minute: '2-digit' });
const fullDate = (date) => new Date(date).toLocaleString('fr-FR', { timeZone: CALENDAR_TIMEZONE, day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function BookingCalendar({ bookings, userId, loading, error, onRetry, onUpdated, onNavigate }) {
  const today = calendarDateKey(new Date());
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selectedDay, setSelectedDay] = useState(today);
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('scheduled');
  const [selectedId, setSelectedId] = useState(null);
  const visible = filterCalendarBookings(bookings, userId, role, status);
  const days = getCalendarDays(month);
  const dayBookings = visible.filter((booking) => bookingOnDate(booking, selectedDay));
  const selectedBooking = bookings.find((booking) => booking._id === selectedId);
  const monthBookings = visible.filter((booking) => days.some((day) => day.startsWith(month) && bookingOnDate(booking, day)));
  const upcoming = visible.filter((booking) => booking.status === 'accepted' && bookingEndDate(booking) > new Date()).slice(0, 3);

  const changeMonth = (offset) => {
    const next = shiftCalendarMonth(month, offset);
    setMonth(next);
    setSelectedDay(`${next}-01`);
  };
  const selectDay = (day) => {
    setSelectedDay(day);
    setMonth(day.slice(0, 7));
  };
  const otherMember = (booking) => isCalendarProvider(booking, userId) ? booking.requester : booking.provider;
  const statusTag = (booking) => <Tag color={statuses[booking.status]?.color}>{statuses[booking.status]?.label || booking.status}</Tag>;

  if (error) return <Alert type="error" showIcon message="Impossible de charger les rendez-vous" action={<Button onClick={onRetry}>Réessayer</Button>} />;
  if (loading) return <div className="booking-calendar-panel"><Skeleton active paragraph={{ rows: 10 }} /></div>;

  return <section className="booking-calendar" aria-label="Calendrier des rendez-vous">
    <div className="booking-calendar-intro"><div><h2><CalendarOutlined /> Mon agenda solidaire</h2><p>Vos services proposés et reçus, au même endroit. Horaires du Maroc (Africa/Casablanca).</p></div><Button onClick={() => selectDay(today)}>Aujourd’hui</Button></div>
    <div className="booking-calendar-filters">
      <Select aria-label="Mon rôle dans les rendez-vous" value={role} onChange={setRole} options={[{ value: 'all', label: 'Tous mes échanges' }, { value: 'provider', label: 'Je rends un service' }, { value: 'requester', label: 'Je reçois un service' }]} />
      <Select aria-label="Statut des rendez-vous" value={status} onChange={setStatus} options={[{ value: 'scheduled', label: 'En attente et confirmés' }, { value: 'all', label: 'Tous les statuts' }, ...Object.entries(statuses).map(([value, item]) => ({ value, label: item.label }))]} />
      <span>{monthBookings.length} réservation{monthBookings.length !== 1 ? 's' : ''} ce mois selon les filtres</span>
    </div>

    <div className="booking-calendar-layout">
      <div className="booking-calendar-panel">
        <div className="booking-calendar-month"><Button icon={<LeftOutlined />} aria-label="Mois précédent" onClick={() => changeMonth(-1)} /><h3 aria-live="polite">{dayLabel(`${month}-01`, { month: 'long', year: 'numeric' })}</h3><Button icon={<RightOutlined />} aria-label="Mois suivant" onClick={() => changeMonth(1)} /></div>
        <div className="booking-calendar-weekdays" aria-hidden="true">{['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day) => <span key={day}>{day}</span>)}</div>
        <div className="booking-calendar-days">
          {days.map((day) => {
            const events = visible.filter((booking) => bookingOnDate(booking, day));
            return <button key={day} type="button" className={`booking-calendar-day${day === selectedDay ? ' is-selected' : ''}${day === today ? ' is-today' : ''}${!day.startsWith(month) ? ' is-other-month' : ''}`} onClick={() => selectDay(day)} aria-pressed={day === selectedDay} aria-current={day === today ? 'date' : undefined} aria-label={`${dayLabel(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} : ${events.length} réservation(s)`}>
              <span className="booking-calendar-day-number">{Number(day.slice(-2))}</span>
              <span className="booking-calendar-events">{events.slice(0, 2).map((booking) => <span key={booking._id} className={`booking-calendar-event is-${booking.status}`} title={`${timeLabel(booking.date)} · ${booking.skill?.title || 'Service'} · ${statuses[booking.status]?.label}`}>
                <b>{calendarDateKey(booking.date) === day ? timeLabel(booking.date) : 'Suite'}</b> <span>{booking.skill?.title || 'Service'}</span>
              </span>)}{events.length > 2 && <span className="booking-calendar-more">+{events.length - 2} autre(s)</span>}</span>
              {events.length > 0 && <span className="booking-calendar-mobile-count">{events.length} RDV</span>}
            </button>;
          })}
        </div>
        <div className="booking-calendar-legend"><span><i className="is-accepted" />Confirmé</span><span><i className="is-pending" />En attente de réponse</span><small>Sélectionnez un jour pour voir ses rendez-vous.</small></div>
      </div>

      <aside className="booking-calendar-panel booking-calendar-agenda" aria-live="polite">
        <span className="booking-calendar-eyebrow">LE JOUR SÉLECTIONNÉ</span>
        <h3>{dayLabel(selectedDay, { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
        {!dayBookings.length ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Aucun rendez-vous pour ce jour avec ces filtres." /> : <div className="booking-calendar-day-list">{dayBookings.map((booking) => <article key={booking._id}>
          <div className="booking-calendar-event-time"><ClockCircleOutlined /> {timeLabel(booking.date)} – {timeLabel(bookingEndDate(booking))}{calendarDateKey(booking.date) !== calendarDateKey(bookingEndDate(booking)) && <small> · sur deux jours</small>}</div>
          <h4>{booking.skill?.title || 'Annonce indisponible'}</h4>
          <p>{isCalendarProvider(booking, userId) ? 'Vous aidez' : 'Vous êtes aidé par'} {otherMember(booking)?.name || 'un ancien membre'}</p>
          {statusTag(booking)}
          {booking.proposedSlot && <Tag color="gold">Autre créneau à valider</Tag>}
          <Button type="link" onClick={() => setSelectedId(booking._id)}>Voir le rendez-vous →</Button>
        </article>)}</div>}
        <div className="booking-calendar-upcoming"><h4>Prochains rendez-vous confirmés</h4>{upcoming.length ? upcoming.map((booking) => <button type="button" key={booking._id} onClick={() => { selectDay(calendarDateKey(booking.date)); setSelectedId(booking._id); }}><strong>{booking.skill?.title || 'Service'}</strong><span>{fullDate(booking.date)}</span></button>) : <p>Aucun rendez-vous confirmé à venir avec ces filtres.</p>}</div>
      </aside>
    </div>

    {/* Les actions métier restent dans les réservations pour conserver les mêmes règles. */}
    <Modal open={Boolean(selectedBooking)} onCancel={() => setSelectedId(null)} title="Détail du rendez-vous" footer={selectedBooking && <Button type="primary" onClick={() => onNavigate(isCalendarProvider(selectedBooking, userId) ? 'incoming' : 'outgoing')}>Gérer dans mes réservations</Button>}>
      {selectedBooking && <div className="booking-calendar-details">
        {statusTag(selectedBooking)}
        <h3>{selectedBooking.skill?.title || 'Annonce indisponible'}</h3>
        <p><strong>Votre rôle :</strong> {isCalendarProvider(selectedBooking, userId) ? 'Prestataire — vous rendez le service' : 'Demandeur — vous recevez le service'}</p>
        <p><strong>Avec :</strong> {otherMember(selectedBooking)?.name || 'Membre indisponible'}</p>
        <p><strong>Début :</strong> {fullDate(selectedBooking.date)}</p>
        <p><strong>Fin :</strong> {fullDate(bookingEndDate(selectedBooking))}</p>
        <p><strong>Durée convenue :</strong> {selectedBooking.duration} h · {selectedBooking.duration} crédit(s)</p>
        <p><strong>Message :</strong> {selectedBooking.message || 'Aucune précision ajoutée.'}</p>
        <BookingSlotProposal booking={selectedBooking} userId={userId} onUpdated={onUpdated} />
        {selectedBooking.status === 'pending' && <Alert type="info" showIcon message="Cette date est proposée : le prestataire doit encore l’accepter." />}
        <Space wrap style={{ marginTop: 16 }}>{selectedBooking.skill?._id && <Link to={`/skills/${selectedBooking.skill._id}`}>Voir l’annonce</Link>}{otherMember(selectedBooking)?._id && <Link to={`/users/${otherMember(selectedBooking)._id}`}>Voir le profil</Link>}</Space>
      </div>}
    </Modal>
  </section>;
}
