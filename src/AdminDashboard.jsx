import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';

async function parseFeedbackPage(response) {
  if (!response.ok) {
    if (response.status === 502 || response.status === 503) {
      throw new Error('The backend is unavailable. Start Spring Boot on port 8080 and try again.');
    }
    throw new Error(`Could not load feedback (HTTP ${response.status}).`);
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('The backend returned an unreadable response.');
  }

  if (!Array.isArray(result?.content)) {
    throw new Error('The backend returned feedback in an unexpected format.');
  }

  return result;
}

export default function AdminDashboard({ onLogout }) {
  const [feedback, setFeedback] = useState([]);
  const [page, setPage] = useState({
    number: 0,
    totalPages: 0,
    totalElements: 0,
    first: true,
    last: true,
  });
  const [pageIndex, setPageIndex] = useState(0);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({ name: '', email: '', feedback: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const loadFeedback = useCallback(async (requestedPage = pageIndex) => {
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`/api/admin/feedback?page=${requestedPage}&size=10`, {
        credentials: 'include',
      });

      if (response.status === 401 || response.status === 403) {
        onLogout();
        navigate('/admin', {
          replace: true,
          state: { flash: 'Your admin session has ended. Please sign in again.' },
        });
        return;
      }

      const result = await parseFeedbackPage(response);
      setFeedback(result.content);
      setPage({
        number: result.number,
        totalPages: result.totalPages,
        totalElements: result.totalElements,
        first: result.first,
        last: result.last,
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [navigate, onLogout, pageIndex]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPage() {
      try {
        const response = await fetch(`/api/admin/feedback?page=${pageIndex}&size=10`, {
          credentials: 'include',
          signal: controller.signal,
        });

        if (response.status === 401 || response.status === 403) {
          onLogout();
          navigate('/admin', {
            replace: true,
            state: { flash: 'Your admin session has ended. Please sign in again.' },
          });
          return;
        }

        const result = await parseFeedbackPage(response);
        setError('');
        setFeedback(result.content);
        setPage({
          number: result.number,
          totalPages: result.totalPages,
          totalElements: result.totalElements,
          first: result.first,
          last: result.last,
        });
        setLoading(false);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message);
          setLoading(false);
        }
      }
    }

    fetchPage();
    return () => controller.abort();
  }, [navigate, onLogout, pageIndex]);

  function beginEdit(item) {
    setEditing(item.id);
    setDraft({
      name: item.name,
      email: item.email,
      feedback: item.feedback,
    });
  }

  async function saveEdit(id) {
    setSaving(true);
    setError('');
    setNotice('');

    try {
      const response = await fetch(`/api/admin/feedback/${id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });

      if (!response.ok) {
        throw new Error('Could not update feedback.');
      }

      setEditing(null);
      setNotice('Feedback updated.');
      await loadFeedback();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteFeedback(id) {
    if (!window.confirm('Delete this feedback?')) return;

    setError('');
    setNotice('');

    try {
      const response = await fetch(`/api/admin/feedback/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Could not delete feedback.');
      }

      setNotice('Feedback deleted.');
      await loadFeedback();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function logout() {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Could not log out. Please try again.');
      }

      onLogout();
      navigate('/admin', {
        replace: true,
        state: { flash: 'You have been logged out.' },
      });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <p className="admin-kicker">ADMINISTRATION</p>
          <h1>Feedback inbox</h1>
          <p className="admin-intro">Review and manage the latest submissions.</p>
        </div>
        <button className="logout-button" type="button" onClick={logout}>Log out</button>
      </header>

      <section className="feedback-overview" aria-label="Submission summary">
        <strong>{page.totalElements}</strong>
        <span>{page.totalElements === 1 ? 'submission' : 'submissions'}</span>
        <span className="overview-caption">Sorted newest first</span>
      </section>

      {error && <p className="admin-message admin-error" role="alert">{error}</p>}
      {notice && <p className="admin-message admin-notice" role="status">{notice}</p>}

      {loading ? (
        <p className="admin-loading" role="status">Loading submissions...</p>
      ) : error ? null : page.totalElements === 0 ? (
        <p className="admin-empty">No feedback submissions yet.</p>
      ) : (
        <div className="feedback-list">
          {feedback.map((item) => (
            <article className="feedback-card" key={item.id}>
              {editing === item.id ? (
                <div className="feedback-editor">
                  <label className="editor-field">
                    Name
                    <input
                      value={draft.name}
                      onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                    />
                  </label>
                  <label className="editor-field">
                    Email
                    <input
                      type="email"
                      value={draft.email}
                      onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                    />
                  </label>
                  <label className="editor-field">
                    Feedback
                    <textarea
                      rows="4"
                      value={draft.feedback}
                      onChange={(event) => setDraft({ ...draft, feedback: event.target.value })}
                    />
                  </label>
                  <div className="feedback-actions">
                    <button type="button" onClick={() => saveEdit(item.id)} disabled={saving}>
                      {saving ? 'Saving...' : 'Save changes'}
                    </button>
                    <button className="button-secondary" type="button" onClick={() => setEditing(null)} disabled={saving}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="feedback-card-header">
                    <div className="feedback-author">
                      <h2>{item.name}</h2>
                      <a href={`mailto:${item.email}`}>{item.email}</a>
                    </div>
                    <time className="feedback-date" dateTime={item.createdAt}>
                      {new Date(item.createdAt).toLocaleString()}
                    </time>
                  </div>
                  <p className="feedback-message">{item.feedback}</p>
                  <div className="feedback-actions">
                    <button type="button" onClick={() => beginEdit(item)}>Edit</button>
                    <button className="button-danger" type="button" onClick={() => deleteFeedback(item.id)}>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      )}

      {page.totalPages > 1 && (
        <nav className="pagination" aria-label="Feedback pages">
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setPageIndex((current) => current - 1);
            }}
            disabled={page.first}
          >
            Previous
          </button>
          <span>
            Page <strong>{page.number + 1}</strong> of {page.totalPages}
          </span>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setPageIndex((current) => current + 1);
            }}
            disabled={page.last}
          >
            Next
          </button>
        </nav>
      )}
    </main>
  );
}
