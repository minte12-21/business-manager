// pages/Printing.jsx
import { useCallback, useEffect, useState } from 'react';
import client from '../api/client';
import StatCard from '../components/StatCard/StatCard.jsx';
import PeriodTabs from '../components/PeriodTabs.jsx';
import Modal from '../components/Modal/Modal.jsx';

export default function Printing() {
  const [period, setPeriod] = useState('month');
  const [summary, setSummary] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState('loading');
  const [modal, setModal] = useState(false);

  const fetchAll = useCallback(async () => {
    setStatus('loading');
    try {
      const [summaryRes, jobsRes] = await Promise.all([
        client.get('/print/summary', { params: { period } }),
        client.get('/print/jobs'),
      ]);
      setSummary(summaryRes.data);
      setJobs(jobsRes.data);
      setStatus('ready');
    } catch (err) {
      console.error('Failed to load printing data:', err);
      setStatus('error');
    }
  }, [period]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleDeleteJob = async (job) => {
    const confirmed = window.confirm(
      `Delete this job ("${job.description}" on ${job.job_date})? Its money is removed from your totals. Use this for a duplicate/mistaken entry.`
    );
    if (!confirmed) return;

    try {
      await client.delete(`/print/jobs/${job.id}`);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete job.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>🖨️ Printing</h1>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <PeriodTabs value={period} onChange={setPeriod} />
          <button className="btn btn-primary" onClick={() => setModal(true)}>+ Log Job</button>
        </div>
      </div>

      {status === 'loading' && <p className="status-msg">Loading…</p>}
      {status === 'error' && <p className="status-msg status-msg--error">Couldn't load printing data.</p>}

      {status === 'ready' && summary && (
        <>
          <div className="stat-grid">
            <StatCard label="Revenue" value={summary.revenue} tone="positive" />
            <StatCard label="Materials Cost" value={summary.cost} />
            <StatCard label="Profit" value={summary.profit} tone={summary.profit >= 0 ? 'positive' : 'negative'} />
          </div>

          <h2 className="section-title">Recent Jobs</h2>
          <div className="card" style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr><th>Date</th><th>Description</th><th>Customer</th><th>Materials Cost</th><th>Price Charged</th><th>Profit</th><th></th></tr>
              </thead>
              <tbody>
                {jobs.map((j) => (
                  <tr key={j.id}>
                    <td>{j.job_date}</td>
                    <td>{j.description}</td>
                    <td>{j.customer_name || '—'}</td>
                    <td>{Number(j.materials_cost).toFixed(2)} ETB</td>
                    <td>{Number(j.price_charged).toFixed(2)} ETB</td>
                    <td style={{ color: j.profit >= 0 ? 'var(--positive, #16a34a)' : 'var(--danger)' }}>
                      {Number(j.profit).toFixed(2)} ETB
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }}
                        onClick={() => handleDeleteJob(j)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {jobs.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: '1.5rem' }}>No jobs logged yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {modal && (
        <AddJobModal onClose={() => setModal(false)} onSaved={() => { setModal(false); fetchAll(); }} />
      )}
    </div>
  );
}

function AddJobModal({ onClose, onSaved }) {
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    description: '', customer_name: '', materials_cost: '', price_charged: '', job_date: today,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await client.post('/print/jobs', form);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log job.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Log Print Job" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="span-2">
            <label>Description</label>
            <input name="description" value={form.description} onChange={handleChange} required />
          </div>
          <div>
            <label>Customer (optional)</label>
            <input name="customer_name" value={form.customer_name} onChange={handleChange} />
          </div>
          <div>
            <label>Date</label>
            <input name="job_date" type="date" value={form.job_date} onChange={handleChange} required />
          </div>
          <div>
            <label>Materials Cost (ETB)</label>
            <input name="materials_cost" type="number" min="0" step="0.01" value={form.materials_cost} onChange={handleChange} required />
          </div>
          <div>
            <label>Price Charged (ETB)</label>
            <input name="price_charged" type="number" min="0" step="0.01" value={form.price_charged} onChange={handleChange} required />
          </div>
        </div>
        {error && <p style={{ color: 'var(--danger)', fontSize: '0.82rem', marginTop: '0.8rem' }}>{error}</p>}
        <div className="modal__actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Log Job'}</button>
        </div>
      </form>
    </Modal>
  );
}
