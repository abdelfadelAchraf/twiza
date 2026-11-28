import { Navigate, useLocation } from 'react-router-dom';
import { Spin } from 'antd';
import { useAuth } from '../context/AuthContext';

const FullScreenSpin = () => (
  <div style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
    <Spin size="large" />
  </div>
);

export function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenSpin />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;

  return children;
}

export function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenSpin />;
  if (user) return <Navigate to={location.state?.from?.pathname || '/profile'} replace />;

  return children;
}
