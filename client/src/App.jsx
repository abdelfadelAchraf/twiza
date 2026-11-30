import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import { GuestRoute, PrivateRoute } from './components/RouteGuards';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import PublicProfile from './pages/PublicProfile';
import Dashboard from './pages/Dashboard';
import Wallet from './pages/Wallet';
import NotFound from './pages/NotFound';
import Skills from './pages/Skills';
import SkillDetail from './pages/SkillDetail';
import CreateSkill from './pages/CreateSkill';
import EditSkill from './pages/EditSkill';
import About from './pages/About';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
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
  );
}
