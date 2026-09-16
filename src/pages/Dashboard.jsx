// pages/Dashboard.jsx
import { useCallback, useEffect, useState } from 'react';
import client from '../api/client';
import StatCard from '../components/StatCard/StatCard.jsx';
import PeriodTabs from '../components/PeriodTabs.jsx';

export default function Dashboard() {
  const [period, setPeriod] = useState('month');
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');

  const fetchDashboard = useCallback(async () => {
    setStatus('loading');
    try {
      const { data: result } = await client.get('/dashboard', { params: { period } });
      setData(result);
      setStatus('ready');
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      setStatus('error');
    }
  }, [period]);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard Hello gule! manage everything</h1>
        
        <PeriodTabs value={period} onChange={setPeriod} />
      </div>

      {status === 'loading' && <p className="status-msg">Loading…</p>}
      {status === 'error' && <p className="status-msg status-msg--error">Couldn't load the dashboard.</p>}

      {status === 'ready' && data && (
        <>
          {/* Combined totals across all three businesses */}
          <div className="stat-grid">
            <StatCard label="Total Revenue" value={data.combined.revenue} tone="positive" />
            <StatCard label="Total Cost" value={data.combined.cost} />
            <StatCard
              label="Total Profit"
              value={data.combined.profit}
              tone={data.combined.profit >= 0 ? 'positive' : 'negative'}
            />
          </div>

          <h2 className="section-title">By Business</h2>
          <div className="module-grid">
            <div className="card">
              <h3>🛒 Shop</h3>
              <div className="module-row"><span>Revenue</span><strong>{data.shop.revenue.toLocaleString()} ETB</strong></div>
              <div className="module-row"><span>Cost</span><strong>{data.shop.cost.toLocaleString()} ETB</strong></div>
              <div className="module-row"><span>Profit</span><strong className={data.shop.profit >= 0 ? 'text-success' : 'text-danger'}>{data.shop.profit.toLocaleString()} ETB</strong></div>
              {data.shop.lowStock?.length > 0 && (
                <p className="module-alert">⚠ {data.shop.lowStock.length} product(s) low on stock</p>
              )}
            </div>

            <div className="card">
              <h3>🚗 Transportation</h3>
              <div className="module-row"><span>Revenue</span><strong>{data.transport.revenue.toLocaleString()} ETB</strong></div>
              <div className="module-row"><span>Cost</span><strong>{data.transport.cost.toLocaleString()} ETB</strong></div>
              <div className="module-row"><span>Profit</span><strong className={data.transport.profit >= 0 ? 'text-success' : 'text-danger'}>{data.transport.profit.toLocaleString()} ETB</strong></div>
              <div className="module-row"><span>Trips</span><strong>{data.transport.tripCount}</strong></div>
            </div>

            <div className="card">
              <h3>🖨️ Printing</h3>
              <div className="module-row"><span>Revenue</span><strong>{data.print.revenue.toLocaleString()} ETB</strong></div>
              <div className="module-row"><span>Cost</span><strong>{data.print.cost.toLocaleString()} ETB</strong></div>
              <div className="module-row"><span>Profit</span><strong className={data.print.profit >= 0 ? 'text-success' : 'text-danger'}>{data.print.profit.toLocaleString()} ETB</strong></div>
              <div className="module-row"><span>Jobs</span><strong>{data.print.jobCount}</strong></div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
