import { useState } from 'react';
import { Alert, Button, Card, Empty, Select, Skeleton } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined, BarChartOutlined } from '@ant-design/icons';
import { getBookingDistribution, getMonthlyActivity } from '../utils/activityStats';
import './overviewCharts.css';

const hours = (value) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(value);

function MonthlyChart({ periods }) {
  const width = 640;
  const height = 260;
  const left = 40;
  const top = 28;
  const chartHeight = 178;
  const chartWidth = width - left - 12;
  const maximum = Math.max(1, Math.ceil(Math.max(...periods.flatMap((item) => [item.earned, item.spent]))));
  const groupWidth = chartWidth / periods.length;
  const barWidth = Math.min(22, groupWidth / 3);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="overview-bar-chart" role="img" aria-label="Heures gagnées et dépensées par mois. Les valeurs sont indiquées sur les barres.">
      {[0, 1, 2, 3, 4].map((step) => {
        const value = maximum * step / 4;
        const y = top + chartHeight - chartHeight * step / 4;
        return <g key={step}>
          <line x1={left} x2={width - 12} y1={y} y2={y} stroke="#E9EDF5" strokeDasharray={step ? '3 4' : undefined} />
          <text x={left - 9} y={y + 4} textAnchor="end" fill="#8992A5" fontSize="11">{hours(value)}</text>
        </g>;
      })}
      <text x="8" y="14" fill="#8992A5" fontSize="11">h</text>
      {periods.map((period, index) => {
        const center = left + groupWidth * (index + 0.5);
        return <g key={period.key} tabIndex={0} role="img" aria-label={`${period.label} : ${hours(period.earned)} heures gagnées, ${hours(period.spent)} heures dépensées`}>
          <title>{period.label} : +{hours(period.earned)} h / −{hours(period.spent)} h</title>
          {['earned', 'spent'].map((key, position) => {
            const value = period[key];
            const barHeight = value / maximum * chartHeight;
            const x = center + (position ? 3 : -barWidth - 3);
            return <g key={key}>
              <rect x={x} y={top + chartHeight - barHeight} width={barWidth} height={barHeight} rx="4" fill={position ? '#E6A817' : '#2B3FA3'} />
              {value > 0 && <text x={x + barWidth / 2} y={top + chartHeight - barHeight - 7} textAnchor="middle" fontSize="10" fill="#566079">{hours(value)}</text>}
            </g>;
          })}
          <text x={center} y={top + chartHeight + 24} textAnchor="middle" fill="#778197" fontSize="11">{period.label}</text>
        </g>;
      })}
    </svg>
  );
}

function BookingChart({ distribution }) {
  const total = distribution.reduce((sum, item) => sum + item.count, 0);
  let offset = 0;
  return <div className="overview-booking-chart">
    <svg viewBox="0 0 180 180" role="img" aria-label={`${total} réservations. ${distribution.map((item) => `${item.label} : ${item.count}`).join('. ')}`}>
      <circle cx="90" cy="90" r="66" fill="none" stroke="#EEF1F7" strokeWidth="20" />
      {total > 0 && distribution.map((item) => {
        const start = offset;
        const percentage = item.count / total * 100;
        offset += percentage;
        return item.count > 0 && <circle key={item.key} cx="90" cy="90" r="66" fill="none" stroke={item.color} strokeWidth="20" pathLength="100" strokeDasharray={`${percentage} ${100 - percentage}`} strokeDashoffset={-start} transform="rotate(-90 90 90)" />;
      })}
      <text x="90" y="88" textAnchor="middle" fill="#17213E" fontWeight="800" fontSize="30">{total}</text>
      <text x="90" y="110" textAnchor="middle" fill="#7B8498" fontSize="11">réservation{total !== 1 ? 's' : ''}</text>
    </svg>
    <ul className="overview-status-list">
      {distribution.map((item) => <li key={item.key}><span><i style={{ background: item.color }} />{item.label}</span><strong>{item.count}</strong></li>)}
    </ul>
    {!total && <p className="overview-chart-note">Vos réservations apparaîtront ici dès votre premier échange.</p>}
  </div>;
}

export default function OverviewCharts({ bookings, transactions, userId, bookingsLoading, transactionsLoading, bookingsError, transactionsError, onRetryBookings, onRetryTransactions, onNavigate }) {
  const [months, setMonths] = useState(6);
  const [scope, setScope] = useState('all');
  const periods = getMonthlyActivity(transactions, userId, months);
  const earned = periods.reduce((sum, item) => sum + item.earned, 0);
  const spent = periods.reduce((sum, item) => sum + item.spent, 0);
  const distribution = getBookingDistribution(bookings, userId, scope);

  return <section className="overview-charts" aria-labelledby="overview-activity-title">
    <div className="overview-section-heading"><div><span>MON ACTIVITÉ TWIZA</span><h2 id="overview-activity-title">Vos échanges en un coup d’œil</h2><p>Du temps donné, du temps reçu et des rencontres qui comptent.</p></div></div>
    <div className="overview-chart-grid">
      <Card className="overview-chart-card">
        <div className="overview-chart-heading"><div><h3><BarChartOutlined /> Les heures partagées</h3><p>Transferts réalisés · mois courant inclus</p></div><Select aria-label="Période des échanges" value={months} onChange={setMonths} options={[{ value: 3, label: '3 derniers mois' }, { value: 6, label: '6 derniers mois' }, { value: 12, label: '12 derniers mois' }]} /></div>
        {transactionsError ? <Alert type="error" showIcon message="Historique indisponible" description="Les statistiques ne peuvent pas être calculées pour le moment." action={<Button size="small" onClick={onRetryTransactions}>Réessayer</Button>} /> : transactionsLoading ? <Skeleton active paragraph={{ rows: 6 }} /> : <>
          <div className="overview-hours-totals"><div><span><ArrowUpOutlined /> Heures gagnées</span><strong>{hours(earned)} <small>h</small></strong></div><div><span><ArrowDownOutlined /> Heures dépensées</span><strong>{hours(spent)} <small>h</small></strong></div></div>
          {earned || spent ? <MonthlyChart periods={periods} /> : <div className="overview-empty-chart"><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Aucun transfert sur cette période." /><p>Les heures seront comptabilisées après la confirmation d’un service.</p></div>}
          <div className="overview-chart-footer"><div className="overview-chart-legend"><span><i style={{ background: '#2B3FA3' }} />Gagnées</span><span><i style={{ background: '#E6A817' }} />Dépensées</span></div><Button type="link" onClick={() => onNavigate('wallet')}>Voir le portefeuille →</Button></div>
        </>}
      </Card>
      <Card className="overview-chart-card">
        <div className="overview-chart-heading"><div><h3>Vos réservations</h3><p>Tous les statuts · depuis votre inscription</p></div></div>
        <Select className="overview-booking-filter" aria-label="Réservations à afficher" value={scope} onChange={setScope} options={[{ value: 'all', label: 'Tous mes échanges' }, { value: 'incoming', label: 'Demandes reçues' }, { value: 'outgoing', label: 'Demandes envoyées' }]} />
        {bookingsError ? <Alert type="error" showIcon message="Réservations indisponibles" action={<Button size="small" onClick={onRetryBookings}>Réessayer</Button>} /> : bookingsLoading ? <Skeleton active paragraph={{ rows: 6 }} /> : <BookingChart distribution={distribution} />}
        <div className="overview-chart-footer"><Button type="link" onClick={() => onNavigate('incoming')}>Demandes reçues</Button><Button type="link" onClick={() => onNavigate('outgoing')}>Mes réservations →</Button></div>
      </Card>
    </div>
  </section>;
}
