import { useState } from 'react';
import './FeedbackForm.css';

const initialForm = {
  name: '',
  email: '',
  feedback: ''
};

function FeedbackForm() {
  const [formData, setFormData] = useState(initialForm);

  const [status, setStatus] = useState({
    type: '',
    message: ''
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setStatus({
      type: '',
      message: ''
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleaned = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      feedback: formData.feedback.trim()
    };

    if (!cleaned.name || !cleaned.email || !cleaned.feedback) {
      setStatus({
        type: 'error',
        message: 'Complete all fields.'
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned.email)) {
      setStatus({
        type: 'error',
        message: 'Enter a valid email address.'
      });
      return;
    }

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(cleaned)
      });

      if (!response.ok) {
        throw new Error('The feedback could not be submitted.');
      }

      setFormData(initialForm);
      setStatus({
        type: 'success',
        message: 'Thank you! Your feedback was submitted.'
      });
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h1>We'd Love to Hear From You!</h1>

      <label htmlFor="name">Your Name</label>
      <input
        id="name"
        name="name"
        type="text"
        value={formData.name}
        onChange={handleChange}
        required
      />

      <br /><br />

      <label htmlFor="email">Your Email</label>
      <input
        id="email"
        name="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        required
      />

      <br /><br />

      <label htmlFor="feedback">Your Feedback</label>
      <textarea
        id="feedback"
        name="feedback"
        value={formData.feedback}
        onChange={handleChange}
        rows="5"
        required
      />

      <br /><br />
      <button type="submit">
  Submit Feedback
</button>

{status.message && (
  <p className={status.type} role={status.type === 'error' ? 'alert' : 'status'}>
    {status.message}
  </p>
)}

    </form>
  );
}

export default FeedbackForm;