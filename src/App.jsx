import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import FeedbackForm from './FeedbackForm';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);

  return (
    <Routes>
      <Route path="/" element={<FeedbackForm />} />
      <Route path="/admin" element={<AdminLogin onLogin={() => setLoggedIn(true)} />} />
      <Route
        path="/admin/dashboard"
        element={loggedIn
          ? <AdminDashboard onLogout={setLoggedIn} />
          : <Navigate to="/admin" replace />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}