import { Avatar, Button, Dropdown, Typography, Tag, message } from 'antd';
import {
  ClockCircleOutlined,
  LogoutOutlined,
  UserOutlined,
  DashboardOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';
import { COLORS } from '../theme';

const { Text } = Typography;

export default function AppLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isDashboard = location.pathname === '/dashboard';

  const userMenu = {
    items: [
      { key: 'dashboard', icon: <DashboardOutlined />, label: 'Tableau de bord' },
      { key: 'wallet', icon: <ClockCircleOutlined />, label: 'Mon portefeuille' },
      { key: 'profile', icon: <UserOutlined />, label: 'Mon profil' },
      { type: 'divider' },
      { key: 'logout', icon: <LogoutOutlined />, label: 'Déconnexion', danger: true },
    ],
    onClick: ({ key }) => {
      if (key === 'dashboard') navigate('/dashboard');
      if (key === 'wallet') navigate('/wallet');
      if (key === 'profile') navigate('/profile');
      if (key === 'logout') {
        logout();
        navigate('/');
        message.info('Vous êtes déconnecté');
      }
    },
  };

  const isAdmin = user?.role === 'admin';

  // Si on est sur le tableau de bord, on laisse Dashboard gérer son sidebar fixe et son layout complet
  if (isDashboard) {
    return <Outlet />;
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: COLORS.background,
        color: COLORS.text,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* NAVBAR CLASSIQUE BLANCHE & ÉPURÉE */}
      <header
        style={{
          background: '#FFFFFF',
          borderBottom: '1px solid #E5E7EB',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          padding: '0 24px',
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          {/* LOGO */}
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              textDecoration: 'none',
              color: COLORS.primary,
              fontWeight: 800,
              fontSize: 18,
              letterSpacing: '-0.02em',
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: COLORS.primary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontWeight: 900,
                fontSize: 16,
              }}
            >
              ⵣ
            </div>
            <span>Twiza</span>
          </Link>

          {/* LIENS DE NAVIGATION */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Link
              to="/"
              style={{
                color: location.pathname === '/' ? COLORS.primary : '#4B5563',
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: location.pathname === '/' ? 700 : 500,
              }}
            >
              Accueil
            </Link>
            <Link
              to="/skills"
              style={{
                color: location.pathname.startsWith('/skills') ? COLORS.primary : '#4B5563',
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: location.pathname.startsWith('/skills') ? 700 : 500,
              }}
            >
              Annonces
            </Link>
            <Link
              to="/about"
              style={{
                color: location.pathname === '/about' ? COLORS.primary : '#4B5563',
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: location.pathname === '/about' ? 700 : 500,
              }}
            >
              À propos
            </Link>
            {user && (
              <>
                <Link
                  to="/dashboard"
                  style={{
                    color: location.pathname === '/dashboard' ? COLORS.primary : '#4B5563',
                    textDecoration: 'none',
                    fontSize: 14,
                    fontWeight: location.pathname === '/dashboard' ? 700 : 500,
                  }}
                >
                  Tableau de bord
                </Link>
                <Link
                  to="/wallet"
                  style={{
                    color: location.pathname === '/wallet' ? COLORS.primary : '#4B5563',
                    textDecoration: 'none',
                    fontSize: 14,
                    fontWeight: location.pathname === '/wallet' ? 700 : 500,
                  }}
                >
                  Portefeuille
                </Link>
              </>
            )}
          </nav>
        </div>

        {/* ACTIONS UTILISATEUR OU BOUTONS CONNEXION */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {isAdmin && (
                <Tag color="gold" style={{ borderRadius: 6, margin: 0 }}>
                  <SafetyCertificateOutlined /> Admin
                </Tag>
              )}
              <NotificationDropdown />
              <Link
                to="/wallet"
                style={{
                  background: 'rgba(43, 63, 163, 0.08)',
                  color: COLORS.primary,
                  padding: '5px 12px',
                  borderRadius: 8,
                  fontWeight: 700,
                  fontSize: 13,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  border: '1px solid rgba(43, 63, 163, 0.15)',
                  textDecoration: 'none',
                }}
              >
                <ClockCircleOutlined /> {user.credits}h
              </Link>

              <Dropdown menu={userMenu} placement="bottomRight" trigger={['click']}>
                <Button
                  type="text"
                  style={{
                    padding: '4px 8px',
                    height: 'auto',
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Avatar
                    size={32}
                    style={{
                      backgroundColor: COLORS.primary,
                      color: '#FFFFFF',
                      fontWeight: 700,
                      borderRadius: 8,
                    }}
                  >
                    {user.name?.[0]?.toUpperCase()}
                  </Avatar>
                  <span style={{ fontWeight: 600, fontSize: 13, color: '#374151' }}>
                    {user.name?.split(' ')[0]}
                  </span>
                </Button>
              </Dropdown>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Button type="text" onClick={() => navigate('/login')} style={{ fontWeight: 600 }}>
                Connexion
              </Button>
              <Button
                type="primary"
                onClick={() => navigate('/register')}
                style={{
                  borderRadius: 8,
                  fontWeight: 600,
                  background: COLORS.primary,
                }}
              >
                Rejoindre Twiza
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* CONTENU PRINCIPAL */}
      <main style={{ flex: 1, padding: location.pathname === '/' ? 0 : '24px 16px' }}>
        <div style={{ maxWidth: location.pathname === '/' ? '100%' : 1100, margin: '0 auto' }}>
          <Outlet />
        </div>
      </main>

      {/* FOOTER CLAIR */}
      <footer
        style={{
          textAlign: 'center',
          padding: '24px 16px',
          background: '#FFFFFF',
          borderTop: '1px solid #E5E7EB',
          color: '#6B7280',
          fontSize: 13,
        }}
      >
        Twiza (ثويزا) © {new Date().getFullYear()} · Chaque heure compte · Plateforme d'échange de compétences
      </footer>
    </div>
  );
}
