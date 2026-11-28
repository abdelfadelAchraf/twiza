import { Link } from 'react-router-dom';
import { COLORS } from '../theme';

export default function Logo({ size = 30 }) {
  return (
    <Link
      to="/"
      style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}
      aria-label="Twiza, accueil"
    >
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <g fill="none" stroke={COLORS.accent} strokeWidth="2" strokeLinejoin="round">
          <rect x="8.5" y="8.5" width="15" height="15" />
          <rect x="8.5" y="8.5" width="15" height="15" transform="rotate(45 16 16)" />
        </g>
        <circle cx="16" cy="16" r="2.4" fill={COLORS.accent} />
      </svg>
      <span style={{ color: '#fff', fontSize: 22, fontWeight: 600, letterSpacing: 0.5 }}>
        Twiza
      </span>
    </Link>
  );
}
