import { Avatar, Button, Dropdown, Layout, Menu, Typography } from 'antd';
import { ClockCircleOutlined, LogoutOutlined, UserOutlined } from '@ant-design/icons';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';
import Logo from './Logo';
import AccentButton from './AccentButton';

const { Header, Content, Footer } = Layout;

export default function AppLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { key: '/', label: <Link to="/">Accueil</Link> },
    ...(user
      ? [
          { key: '/profile', label: <Link to="/profile">Mon profil</Link> },
          { key: 'skills', label: 'Annonces', disabled: true },
          { key: 'bookings', label: 'Réservations', disabled: true },
          { key: 'wallet', label: 'Portefeuille', disabled: true },
        ]
      : []),
  ];

  const selectedKeys = ['/', '/profile'].includes(location.pathname) ? [location.pathname] : [];

  const userMenu = {
    items: [
      { key: 'profile', icon: <UserOutlined />, label: 'Mon profil' },
      { key: 'logout', icon: <LogoutOutlined />, label: 'Déconnexion', danger: true },
    ],
    onClick: ({ key }) => {
      if (key === 'profile') navigate('/profile');
      if (key === 'logout') {
        logout();
        navigate('/');
      }
    },
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Logo />

        <Menu
          theme="dark"
          mode="horizontal"
          items={menuItems}
          selectedKeys={selectedKeys}
          style={{ flex: 1, minWidth: 0, borderBottom: 'none' }}
        />

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ color: COLORS.accent, fontWeight: 600, whiteSpace: 'nowrap' }}>
              <ClockCircleOutlined /> {user.credits}h
            </span>
            <Dropdown menu={userMenu} placement="bottomRight" trigger={['click']}>
              <Button type="text" style={{ color: '#fff', height: 'auto', padding: '4px 8px' }}>
                <Avatar size="small" style={{ background: COLORS.accent, color: COLORS.text }}>
                  {user.name?.[0]?.toUpperCase()}
                </Avatar>
                <span style={{ marginLeft: 8 }}>{user.name?.split(' ')[0]}</span>
              </Button>
            </Dropdown>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <Button type="text" style={{ color: '#fff' }} onClick={() => navigate('/login')}>
              Connexion
            </Button>
            <AccentButton onClick={() => navigate('/register')}>Rejoindre</AccentButton>
          </div>
        )}
      </Header>

      <Content style={{ padding: 24 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <Outlet />
        </div>
      </Content>

      <Footer style={{ textAlign: 'center' }}>
        <Typography.Text type="secondary">
          Twiza © {new Date().getFullYear()} · Chaque heure compte
        </Typography.Text>
      </Footer>
    </Layout>
  );
}
