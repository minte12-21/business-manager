// pages/Login.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import PasswordInput from '../components/PasswordInput.jsx';
import './Login.css';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await client.post('/auth/login', form);
      localStorage.setItem('bm_token', data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>Business Manager</h1>
        <p>Sign in to manage your businesses.</p>

        <label htmlFor="username">Username</label>
        <input id="username" name="username" type="text" value={form.username} onChange={handleChange} required />

        <label htmlFor="password">Password</label>
        <PasswordInput id="password" name="password" value={form.password} onChange={handleChange} required />

        {error && <p className="login-card__error">{error}</p>}

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
