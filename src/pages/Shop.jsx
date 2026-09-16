// pages/Shop.jsx
import { useCallback, useEffect, useState } from 'react';
import client from '../api/client';
import StatCard from '../components/StatCard/StatCard.jsx';
import PeriodTabs from '../components/PeriodTabs.jsx';
import Modal from '../components/Modal/Modal.jsx';

export default function Shop() {
  const [period, setPeriod] = useState('month');
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [status, setStatus] = useState('loading');
  const [modal, setModal] = useState(null); // 'product' | 'movement' | null

  const fetchAll = useCallback(async () => {
    setStatus('loading');
    try {
      const [summaryRes, productsRes, movementsRes] = await Promise.all([
        client.get('/shop/summary', { params: { period } }),
        client.get('/shop/products'),
        client.get('/shop/movements'),
      ]);
      setSummary(summaryRes.data);
      setProducts(productsRes.data);
      setMovements(movementsRes.data);
      setStatus('ready');
    } catch (err) {
      console.error('Failed to load shop data:', err);
      setStatus('error');
    }
  }, [period]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleArchiveProduct = async (product) => {
    const confirmed = window.confirm(
      `Remove "${product.name}" from the active list? Its past sales/cost history stays in your totals — nothing is deleted.`
    );
    if (!confirmed) return;

    try {
      await client.patch(`/shop/products/${product.id}/archive`);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to archive product.');
    }
  };

  const handleDeleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Permanently delete "${product.name}"? This also deletes ALL of its logged stock movements and their money. Use this only for a mistaken duplicate entry — this can't be undone.`
    );
    if (!confirmed) return;

    try {
      await client.delete(`/shop/products/${product.id}`);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete product.');
    }
  };

  const handleDeleteMovement = async (movement) => {
    const confirmed = window.confirm(
      `Delete this ${movement.movement_type === 'in' ? 'restock' : 'sale'} entry for "${movement.product_name}"? Its money is removed from your totals and the product's stock count is adjusted back. Use this for a duplicate/mistaken entry.`
    );
    if (!confirmed) return;

    try {
      await client.delete(`/shop/movements/${movement.id}`);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete movement.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>🛒 Shop</h1>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <PeriodTabs value={period} onChange={setPeriod} />
          <button className="btn" onClick={() => setModal('product')}>+ Add Product</button>
          <button className="btn btn-primary" onClick={() => setModal('movement')}>+ Log Stock Movement</button>
        </div>
      </div>

      {status === 'loading' && <p className="status-msg">Loading…</p>}
      {status === 'error' && <p className="status-msg status-msg--error">Couldn't load shop data.</p>}

      {status === 'ready' && summary && (
        <>
          <div className="stat-grid">
            <StatCard label="Revenue (sales)" value={summary.revenue} tone="positive" />
            <StatCard label="Cost (restocking)" value={summary.cost} />
            <StatCard label="Profit" value={summary.profit} tone={summary.profit >= 0 ? 'positive' : 'negative'} />
          </div>

          {summary.lowStock.length > 0 && (
            <div className="module-alert" style={{ marginBottom: '1.5rem' }}>
              ⚠ Low stock: {summary.lowStock.map((p) => `${p.name} (${p.stock_quantity})`).join(', ')}
            </div>
          )}

          <h2 className="section-title">Products</h2>
          <div className="card" style={{ overflowX: 'auto', marginBottom: '2rem' }}>
            <table>
              <thead>
                <tr><th>Name</th><th>Cost Price</th><th>Selling Price</th><th>Stock</th><th></th></tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{Number(p.cost_price).toFixed(2)} ETB</td>
                    <td>{Number(p.selling_price).toFixed(2)} ETB</td>
                    <td>{p.stock_quantity}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn"
                        style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem', marginRight: '0.4rem' }}
                        onClick={() => handleArchiveProduct(p)}
                        title="Remove from the active list; keeps its sales/cost history"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }}
                        onClick={() => handleDeleteProduct(p)}
                        title="Permanently delete this product AND its money history"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: '1.5rem' }}>No products yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <h2 className="section-title">Recent Stock Movements</h2>
          <div className="card" style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr><th>Date</th><th>Product</th><th>Type</th><th>Qty</th><th>Price</th><th>Note</th><th>Profit</th><th></th></tr>
              </thead>
              <tbody>
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td>{m.movement_date}</td>
                    <td>{m.product_name}</td>
                    <td>{m.movement_type === 'in' ? '📥 Restock' : '📤 Sale'}</td>
                    <td>{m.quantity}</td>
                    <td>{Number(m.price_at_time).toFixed(2)} ETB</td>
                    <td>{m.note || '—'}</td>
                    <td style={{ color: m.profit === null ? undefined : m.profit >= 0 ? 'var(--positive, #16a34a)' : 'var(--danger)' }}>
                      {m.profit === null ? '—' : `${m.profit.toFixed(2)} ETB`}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }}
                        onClick={() => handleDeleteMovement(m)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {movements.length === 0 && (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: '1.5rem' }}>No movements logged yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {modal === 'product' && (
        <AddProductModal onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchAll(); }} />
      )}
      {modal === 'movement' && (
        <AddMovementModal products={products} onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchAll(); }} />
      )}
    </div>
  );
}

function AddProductModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ name: '', cost_price: '', selling_price: '', stock_quantity: '0' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await client.post('/shop/products', form);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Add Product" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="span-2">
            <label>Product Name</label>
            <input name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div>
            <label>Cost Price (ETB)</label>
            <input name="cost_price" type="number" min="0" step="0.01" value={form.cost_price} onChange={handleChange} required />
          </div>
          <div>
            <label>Selling Price (ETB)</label>
            <input name="selling_price" type="number" min="0" step="0.01" value={form.selling_price} onChange={handleChange} required />
          </div>
          <div>
            <label>Starting Stock</label>
            <input name="stock_quantity" type="number" min="0" value={form.stock_quantity} onChange={handleChange} />
          </div>
        </div>
        {error && <p style={{ color: 'var(--danger)', fontSize: '0.82rem', marginTop: '0.8rem' }}>{error}</p>}
        <div className="modal__actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Add Product'}</button>
        </div>
      </form>
    </Modal>
  );
}

function AddMovementModal({ products, onClose, onSaved }) {
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    product_id: products[0]?.id || '',
    movement_type: 'out',
    quantity: '',
    movement_date: today,
    note: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await client.post('/shop/movements', form);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log movement.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Log Stock Movement" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="span-2">
            <label>Product</label>
            <select name="product_id" value={form.product_id} onChange={handleChange} required>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label>Type</label>
            <select name="movement_type" value={form.movement_type} onChange={handleChange}>
              <option value="out">Sale (stock out)</option>
              <option value="in">Restock (stock in)</option>
            </select>
          </div>
          <div>
            <label>Quantity</label>
            <input name="quantity" type="number" min="1" value={form.quantity} onChange={handleChange} required />
          </div>
          <div>
            <label>Date</label>
            <input name="movement_date" type="date" value={form.movement_date} onChange={handleChange} required />
          </div>
          <div>
            <label>Note (optional)</label>
            <input name="note" value={form.note} onChange={handleChange} />
          </div>
        </div>
        {error && <p style={{ color: 'var(--danger)', fontSize: '0.82rem', marginTop: '0.8rem' }}>{error}</p>}
        <div className="modal__actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving || products.length === 0}>
            {saving ? 'Saving…' : 'Log Movement'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
