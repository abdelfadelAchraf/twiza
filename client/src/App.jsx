import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Spin } from 'antd';
import AppLayout from './components/AppLayout';
import { GuestRoute, PrivateRoute } from './components/RouteGuards';

// Lazy loading des pages pour le découpage de bundle (Code Splitting)
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Profile = lazy(() => import('./pages/Profile'));
const PublicProfile = lazy(() => import('./pages/PublicProfile'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Wallet = lazy(() => import('./pages/Wallet'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Skills = lazy(() => import('./pages/Skills'));
const SkillDetail = lazy(() => import('./pages/SkillDetail'));
const CreateSkill = lazy(() => import('./pages/CreateSkill'));
const EditSkill = lazy(() => import('./pages/EditSkill'));
const About = lazy(() => import('./pages/About'));

// Composant de chargement pendant le téléchargement à la demande d'une page
const PageLoader = () => (
  <div style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
    <Spin size="large" />
  </div>
);

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          {/* Garder les anciennes notifications utilisables. */}
          <Route path="/dashboard/demandes" element={<Navigate to="/dashboard?tab=incoming" replace />} />
          <Route path="/dashboard/reservations" element={<Navigate to="/dashboard?tab=outgoing" replace />} />
          <Route path="/dashboard/portefeuille" element={<Navigate to="/wallet" replace />} />
          <Route path="/wallet" element={<PrivateRoute><Wallet /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/users/:id" element={<PublicProfile />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/skills/create" element={<PrivateRoute><CreateSkill /></PrivateRoute>} />
          <Route path="/skills/:id" element={<SkillDetail />} />
          <Route path="/skills/:id/edit" element={<PrivateRoute><EditSkill /></PrivateRoute>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
