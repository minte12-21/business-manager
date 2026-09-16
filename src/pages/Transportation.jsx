// pages/Transportation.jsx
import { useCallback, useEffect, useState } from 'react';
import client from '../api/client';
import StatCard from '../components/StatCard/StatCard.jsx';
import PeriodTabs from '../components/PeriodTabs.jsx';
import Modal from '../components/Modal/Modal.jsx';

export default function Transportation() {
  const [period, setPeriod] = useState('month');
  const [summary, setSummary] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [trips, setTrips] = useState([]);
  const [status, setStatus] = useState('loading');
  const [modal, setModal] = useState(null); // 'vehicle' | 'trip' | null

  const fetchAll = useCallback(async () => {
    setStatus('loading');
    try {
      const [summaryRes, vehiclesRes, tripsRes] = await Promise.all([
        client.get('/transport/summary', { params: { period } }),
        client.get('/transport/vehicles'),
        client.get('/transport/trips'),
      ]);
      setSummary(summaryRes.data);
      setVehicles(vehiclesRes.data);
      setTrips(tripsRes.data);
      setStatus('ready');
    } catch (err) {
      console.error('Failed to load transportation data:', err);
      setStatus('error');
    }
  }, [period]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleArchiveVehicle = async (vehicle) => {
    const confirmed = window.confirm(
      `Remove "${vehicle.plate_number}" from the active list? Its past trip history stays in your totals — nothing is deleted.`
    );
    if (!confirmed) return;

    try {
      await client.patch(`/transport/vehicles/${vehicle.id}/archive`);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to archive vehicle.');
    }
  };

  const handleDeleteVehicle = async (vehicle) => {
    const confirmed = window.confirm(
      `Permanently delete "${vehicle.plate_number}"? This also deletes ALL of its logged trips and their money. Use this only for a mistaken duplicate entry — this can't be undone.`
    );
    if (!confirmed) return;

    try {
      await client.delete(`/transport/vehicles/${vehicle.id}`);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete vehicle.');
    }
  };

  const handleDeleteTrip = async (trip) => {
    const confirmed = window.confirm(
      `Delete this trip for "${trip.plate_number}" on ${trip.trip_date}? Its money is removed from your totals. Use this for a duplicate/mistaken entry.`
    );
    if (!confirmed) return;

    try {
      await client.delete(`/transport/trips/${trip.id}`);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete trip.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>🚗 Transportation</h1>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <PeriodTabs value={period} onChange={setPeriod} />
          <button className="btn" onClick={() => setModal('vehicle')}>+ Add Vehicle</button>
          <button className="btn btn-primary" onClick={() => setModal('trip')}>+ Log Trip</button>
        </div>
      </div>

      {status === 'loading' && <p className="status-msg">Loading…</p>}
      {status === 'error' && <p className="status-msg status-msg--error">Couldn't load transportation data.</p>}

      {status === 'ready' && summary && (
        <>
          <div className="stat-grid">
            <StatCard label="Revenue (fares)" value={summary.revenue} tone="positive" />
            <StatCard label="Cost (fuel + driver)" value={summary.cost} />
            <StatCard label="Profit" value={summary.profit} tone={summary.profit >= 0 ? 'positive' : 'negative'} />
          </div>
          <div className="stat-grid" style={{ marginTop: '-0.5rem' }}>
            <StatCard label="Fuel Cost" value={summary.fuelCost} suffix="ETB" />
            <StatCard label="Driver Pay" value={summary.driverPay} suffix="ETB" />
            <StatCard label="Total Passengers" value={summary.totalPassengers} suffix="" />
          </div>

          <h2 className="section-title">Vehicles</h2>
          <div className="card" style={{ overflowX: 'auto', marginBottom: '2rem' }}>
            <table>
              <thead><tr><th>Plate Number</th><th>Model</th><th></th></tr></thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v.id}>
                    <td>{v.plate_number}</td>
                    <td>{v.model || '—'}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn"
                        style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem', marginRight: '0.4rem' }}
                        onClick={() => handleArchiveVehicle(v)}
                        title="Remove from the active list; keeps its trip history"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }}
                        onClick={() => handleDeleteVehicle(v)}
                        title="Permanently delete this vehicle AND its trip history"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {vehicles.length === 0 && (
                  <tr><td colSpan={3} style={{ textAlign: 'center', padding: '1.5rem' }}>No vehicles yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <h2 className="section-title">Recent Trips</h2>
          <div className="card" style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr><th>Date</th><th>Vehicle</th><th>Driver</th><th>Passengers</th><th>Fare/Person</th><th>Fuel</th><th>Driver Pay</th><th>Profit</th><th></th></tr>
              </thead>
              <tbody>
                {trips.map((t) => (
                  <tr key={t.id}>
                    <td>{t.trip_date}</td>
                    <td>{t.plate_number}</td>
                    <td>{t.driver_name || '—'}</td>
                    <td>{t.passengers}</td>
                    <td>{Number(t.fare_per_passenger).toFixed(2)} ETB</td>
                    <td>{Number(t.fuel_cost).toFixed(2)} ETB</td>
                    <td>{Number(t.driver_pay).toFixed(2)} ETB</td>
                    <td style={{ color: t.profit >= 0 ? 'var(--positive, #16a34a)' : 'var(--danger)' }}>
                      {Number(t.profit).toFixed(2)} ETB
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }}
                        onClick={() => handleDeleteTrip(t)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {trips.length === 0 && (
                  <tr><td colSpan={9} style={{ textAlign: 'center', padding: '1.5rem' }}>No trips logged yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {modal === 'vehicle' && (
        <AddVehicleModal onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchAll(); }} />
      )}
      {modal === 'trip' && (
        <AddTripModal vehicles={vehicles} onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchAll(); }} />
      )}
    </div>
  );
}

function AddVehicleModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ plate_number: '', model: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await client.post('/transport/vehicles', form);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add vehicle.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Add Vehicle" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div>
            <label>Plate Number</label>
            <input name="plate_number" value={form.plate_number} onChange={handleChange} required />
          </div>
          <div>
            <label>Model (optional)</label>
            <input name="model" value={form.model} onChange={handleChange} />
          </div>
        </div>
        {error && <p style={{ color: 'var(--danger)', fontSize: '0.82rem', marginTop: '0.8rem' }}>{error}</p>}
        <div className="modal__actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Add Vehicle'}</button>
        </div>
      </form>
    </Modal>
  );
}

function AddTripModal({ vehicles, onClose, onSaved }) {
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    vehicle_id: vehicles[0]?.id || '',
    driver_name: '',
    trip_date: today,
    distance_km: '',
    passengers: '',
    fare_per_passenger: '',
    fuel_cost: '',
    driver_pay: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await client.post('/transport/trips', form);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log trip.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Log Trip" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="span-2">
            <label>Vehicle</label>
            <select name="vehicle_id" value={form.vehicle_id} onChange={handleChange} required>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plate_number}</option>)}
            </select>
          </div>
          <div>
            <label>Driver Name</label>
            <input name="driver_name" value={form.driver_name} onChange={handleChange} />
          </div>
          <div>
            <label>Date</label>
            <input name="trip_date" type="date" value={form.trip_date} onChange={handleChange} required />
          </div>
          <div>
            <label>Distance (km)</label>
            <input name="distance_km" type="number" min="0" step="0.1" value={form.distance_km} onChange={handleChange} />
          </div>
          <div>
            <label>Passengers</label>
            <input name="passengers" type="number" min="0" value={form.passengers} onChange={handleChange} required />
          </div>
          <div>
            <label>Fare per Passenger (ETB)</label>
            <input name="fare_per_passenger" type="number" min="0" step="0.01" value={form.fare_per_passenger} onChange={handleChange} required />
          </div>
          <div>
            <label>Fuel Cost (ETB)</label>
            <input name="fuel_cost" type="number" min="0" step="0.01" value={form.fuel_cost} onChange={handleChange} required />
          </div>
          <div>
            <label>Driver Pay (ETB)</label>
            <input name="driver_pay" type="number" min="0" step="0.01" value={form.driver_pay} onChange={handleChange} required />
          </div>
        </div>
        {error && <p style={{ color: 'var(--danger)', fontSize: '0.82rem', marginTop: '0.8rem' }}>{error}</p>}
        <div className="modal__actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving || vehicles.length === 0}>
            {saving ? 'Saving…' : 'Log Trip'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
