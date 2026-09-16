// pages/Settings.jsx
import { useState } from 'react';
import client from '../api/client';
import PasswordInput from '../components/PasswordInput.jsx';

export default function Settings() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [status, setStatus] = useState(''); // '' | 'success' | 'error'
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('');
    setMessage('');

    if (form.newPassword !== form.confirmPassword) {
      setStatus('error');
      setMessage('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      const { data } = await client.put('/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setStatus('success');
      setMessage(data.message || 'Password updated successfully.');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>⚙️ Settings</h1>
      </div>

      <div className="card" style={{ maxWidth: 420 }}>
        <h2 className="section-title" style={{ marginTop: 0 }}>Change Password</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="span-2">
              <label>Current Password</label>
              <PasswordInput
                name="currentPassword"
                value={form.currentPassword}
                onChange={handleChange}
                required
              />
            </div>
            <div className="span-2">
              <label>New Password</label>
              <PasswordInput
                name="newPassword"
                value={form.newPassword}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>
            <div className="span-2">
              <label>Confirm New Password</label>
              <PasswordInput
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>
          </div>

          {message && (
            <p
              style={{
                color: status === 'success' ? 'var(--positive, #16a34a)' : 'var(--danger)',
                fontSize: '0.85rem',
                marginTop: '0.9rem',
              }}
            >
              {message}
            </p>
          )}

          <div className="modal__actions" style={{ justifyContent: 'flex-start', paddingLeft: 0 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Updating…' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
