import { useEffect, useState } from 'react';
import './AdminDashboard.css';

export default function AdminDashboard({ onLogout }) {
  const [feedback, setFeedback] = useState([]);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({ name: '', email: '', feedback: '' });
  const [error, setError] = useState('');

  async function loadFeedback() {
    setError('');
    const response = await fetch('/api/admin/feedback', { credentials: 'include' });

    if (response.status === 401 || response.status === 403) {
      onLogout();
      return;
    }

    if (!response.ok) {
      throw new Error('Could not load feedback.');
    }

    setFeedback(await response.json());
  }

  useEffect(() => {
    loadFeedback().catch((requestError) => setError(requestError.message));
  }, []);

  function beginEdit(item) {
    setEditing(item.id);
    setDraft({
      name: item.name,
      email: item.email,
      feedback: item.feedback,
    });
  }

  async function saveEdit(id) {
    const response = await fetch(`/api/admin/feedback/${id}`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    });

    if (!response.ok) {
      setError('Could not update feedback.');
      return;
    }

    setEditing(null);
    await loadFeedback();
  }

  async function deleteFeedback(id) {
    if (!window.confirm('Delete this feedback?')) return;

    const response = await fetch(`/api/admin/feedback/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      setError('Could not delete feedback.');
      return;
    }

    await loadFeedback();
  }

  async function logout() {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
    onLogout();
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <h1>Feedback Admin</h1>
        <button type="button" onClick={logout}>Log out</button>
      </header>

      {error && <p className="admin-error">{error}</p>}

      {feedback.length === 0 ? (
        <p>No feedback submissions.</p>
      ) : (
        <div className="feedback-list">
          {feedback.map((item) => (
            <article className="feedback-card" key={item.id}>
              {editing === item.id ? (
                <div className="feedback-editor">
                  <input
                    value={draft.name}
                    aria-label="Name"
                    onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                  />
                  <input
                    value={draft.email}
                    aria-label="Email"
                    onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                  />
                  <textarea
                    rows="4"
                    value={draft.feedback}
                    aria-label="Feedback"
                    onChange={(event) => setDraft({ ...draft, feedback: event.target.value })}
                  />
                  <div className="feedback-actions">
                    <button type="button" onClick={() => saveEdit(item.id)}>Save</button>
                    <button type="button" onClick={() => setEditing(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <h2>{item.name}</h2>
                  <p>{item.email}</p>
                  <p>{item.feedback}</p>
                  <div className="feedback-actions">
                    <button type="button" onClick={() => beginEdit(item)}>Edit</button>
                    <button type="button" onClick={() => deleteFeedback(item.id)}>Delete</button>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
