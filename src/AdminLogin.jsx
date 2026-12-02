import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function AdminLogin({ onLogin }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const flash = location.state?.flash;

  useEffect(() => {
    if (flash) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [flash, location.pathname, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const response = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ username, password }),
    });

    if (!response.ok) {
      setError('Invalid username or password.');
      return;
    }

    onLogin();
    navigate('/admin/dashboard', { replace: true });
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Admin Login</h1>

      {flash && <p role="status">{flash}</p>}

      <label htmlFor="username">Username</label>
      <input
        id="username"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        required
      />

      <label htmlFor="password">Password</label>
      <input
        id="password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />

      {error && <p className="error">{error}</p>}
      <button type="submit">Log in</button>
    </form>
  );
}
