import { useState } from 'react';
import FeedbackForm from './FeedbackForm';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);

  if (window.location.pathname === '/admin') {
    return loggedIn
      ? <AdminDashboard onLogout={() => setLoggedIn(false)} />
      : <AdminLogin onLogin={() => setLoggedIn(true)} />;
  }

  return <FeedbackForm />;
}