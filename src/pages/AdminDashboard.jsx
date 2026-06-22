import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import AdminProducts from './AdminProducts';
import AdminOrders from './AdminOrders';
import { LayoutDashboard, ShoppingCart, Package, AlertTriangle, LogOut, TrendingUp, DollarSign, ShieldCheck } from 'lucide-react';

export default function AdminDashboard({ setCurrentPage }) {
  const { token, user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'products', 'orders'
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = () => {
    setLoading(true);
    fetch('/api/admin/stats', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load stats');
        return res.json();
      })
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching admin statistics:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (activeTab === 'overview') {
      fetchStats();
    }
  }, [activeTab, token]);

  // Authorization gate
  if (!user || !user.isAdmin) {
    return (
      <div className="container section-padding text-center" style={{ minHeight: '60vh' }}>
        <h2 style={{ color: 'var(--error)' }}>Access Denied</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          You do not have permission to view this page.
        </p>
        <button onClick={() => setCurrentPage('home')} className="btn-primary">
          Back to Safety
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={styles.adminWrapper}>
      {/* Sidebar Navigation */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <LayoutDashboard size={20} style={{ marginRight: '8px' }} />
          <h2 style={styles.sidebarTitle}>Control Panel</h2>
        </div>
        <nav style={styles.sidebarNav}>
          <button 
            onClick={() => setActiveTab('overview')} 
            style={{
              ...styles.navBtn,
              ...(activeTab === 'overview' ? styles.activeNavBtn : {})
            }}
          >
            <TrendingUp size={16} style={{ marginRight: '10px' }} />
            <span>Overview</span>
          </button>
          <button 
            onClick={() => setActiveTab('products')} 
            style={{
              ...styles.navBtn,
              ...(activeTab === 'products' ? styles.activeNavBtn : {})
            }}
          >
            <Package size={16} style={{ marginRight: '10px' }} />
            <span>Products CRUD</span>
          </button>
          <button 
            onClick={() => setActiveTab('orders')} 
            style={{
              ...styles.navBtn,
              ...(activeTab === 'orders' ? styles.activeNavBtn : {})
            }}
          >
            <ShoppingCart size={16} style={{ marginRight: '10px' }} />
            <span>Orders Manager</span>
          </button>
        </nav>
        <div style={styles.sidebarFooter}>
          <button onClick={logout} style={styles.logoutBtn}>
            <LogOut size={16} style={{ marginRight: '10px' }} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={styles.mainContent}>
        {activeTab === 'overview' && (
          <div>
            <div className="flex-between" style={{ marginBottom: '2.5rem' }}>
              <div>
                <span style={styles.subheading}>Performance Metrics</span>
                <h1 style={styles.pageTitle}>Dashboard Overview</h1>
              </div>
              <button onClick={fetchStats} className="btn-secondary" style={styles.refreshBtn}>
                Refresh Data
              </button>
            </div>

            {loading || !stats ? (
              <div style={styles.loadingGrid}>
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="skeleton" style={{ height: '120px' }} />
                ))}
              </div>
            ) : (
              <>
                {/* Stats Cards Grid */}
                <div style={styles.statsGrid}>
                  <div style={styles.statCard}>
                    <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                      <span style={styles.statLabel}>Total Revenue</span>
                      <DollarSign size={16} style={styles.statIcon} />
                    </div>
                    <span style={styles.statValue}>${stats.totalRevenue.toFixed(2)}</span>
                  </div>
                  <div style={styles.statCard}>
                    <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                      <span style={styles.statLabel}>Orders Placed</span>
                      <ShoppingCart size={16} style={styles.statIcon} />
                    </div>
                    <span style={styles.statValue}>{stats.totalOrders}</span>
                  </div>
                  <div style={styles.statCard}>
                    <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                      <span style={styles.statLabel}>Catalog Count</span>
                      <Package size={16} style={styles.statIcon} />
                    </div>
                    <span style={styles.statValue}>{stats.totalProducts}</span>
                  </div>
                  <div style={{
                    ...styles.statCard, 
                    borderLeft: stats.lowStockAlerts.length > 0 ? '3px solid var(--warning)' : '1px solid var(--border-color)'
                  }}>
                    <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                      <span style={styles.statLabel}>Low Stock Items</span>
                      <AlertTriangle size={16} style={{ 
                        ...styles.statIcon, 
                        color: stats.lowStockAlerts.length > 0 ? 'var(--warning)' : 'var(--text-secondary)' 
                      }} />
                    </div>
                    <span style={styles.statValue}>{stats.lowStockAlerts.length}</span>
                  </div>
                </div>

                {/* Analytical Charts and Lists Section */}
                <div style={styles.chartsGrid}>
                  {/* Custom SVG Line Chart */}
                  <div style={styles.chartPanel}>
                    <h3 style={styles.panelTitle}>Sales Trend (Last 7 Days)</h3>
                    <div style={styles.chartWrapper}>
                      <svg viewBox="0 0 500 200" style={styles.svgChart}>
                        {/* Grid Lines */}
                        <line x1="40" y1="20" x2="480" y2="20" stroke="var(--border-color)" strokeWidth="0.5" />
                        <line x1="40" y1="70" x2="480" y2="70" stroke="var(--border-color)" strokeWidth="0.5" />
                        <line x1="40" y1="120" x2="480" y2="120" stroke="var(--border-color)" strokeWidth="0.5" />
                        <line x1="40" y1="170" x2="480" y2="170" stroke="var(--border-color)" strokeWidth="1" />

                        {/* Chart Line Path Calculation */}
                        {(() => {
                          const maxAmount = Math.max(...stats.chartData.map(d => d.amount), 100) * 1.15;
                          const points = stats.chartData.map((d, index) => {
                            const x = 50 + (index * 65);
                            const y = 170 - ((d.amount / maxAmount) * 140);
                            return { x, y, label: d.day, amount: d.amount };
                          });

                          const pathD = points.reduce((acc, p, idx) => 
                            acc + `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`, ''
                          );

                          return (
                            <>
                              {/* Glowing background under the line */}
                              <path 
                                d={`${pathD} L ${points[points.length - 1].x} 170 L ${points[0].x} 170 Z`}
                                fill="url(#chartGrad)"
                                opacity="0.1"
                              />
                              <defs>
                                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="var(--text-primary)" />
                                  <stop offset="100%" stopColor="var(--text-primary)" stopOpacity="0" />
                                </linearGradient>
                              </defs>

                              {/* Main Line */}
                              <path 
                                d={pathD} 
                                fill="none" 
                                stroke="var(--text-primary)" 
                                strokeWidth="2.5" 
                                strokeLinecap="round"
                              />

                              {/* Data Points */}
                              {points.map((p, idx) => (
                                <g key={idx} className="chart-dot-group">
                                  <circle 
                                    cx={p.x} 
                                    cy={p.y} 
                                    r="4" 
                                    fill="var(--bg-primary)" 
                                    stroke="var(--text-primary)" 
                                    strokeWidth="2.5" 
                                  />
                                  {/* Floating tooltip labels */}
                                  <text 
                                    x={p.x} 
                                    y={p.y - 10} 
                                    textAnchor="middle" 
                                    fontSize="8" 
                                    fontWeight="600" 
                                    fill="var(--text-primary)"
                                    className="chart-amount"
                                  >
                                    ${p.amount}
                                  </text>
                                  {/* X Axis label */}
                                  <text 
                                    x={p.x} 
                                    y="188" 
                                    textAnchor="middle" 
                                    fontSize="8" 
                                    fill="var(--text-secondary)"
                                  >
                                    {p.label}
                                  </text>
                                </g>
                              ))}
                            </>
                          );
                        })()}
                      </svg>
                    </div>
                  </div>

                  {/* Right Panel: Category Distribution and Low Stock alerts */}
                  <div style={styles.chartPanel}>
                    <h3 style={styles.panelTitle}>Category Revenue Distribution</h3>
                    <div style={styles.categoryStatsWrapper}>
                      {stats.categoryStats.length === 0 ? (
                        <p style={styles.noData}>No categories sold yet.</p>
                      ) : (
                        stats.categoryStats.map((item, idx) => {
                          const maxVal = Math.max(...stats.categoryStats.map(c => c.value), 1);
                          const percentage = (item.value / maxVal) * 100;
                          return (
                            <div key={idx} style={styles.catRow}>
                              <div className="flex-between" style={{ fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                                <span style={{ fontWeight: '500' }}>{item.category}</span>
                                <span style={{ color: 'var(--text-secondary)' }}>${item.value.toFixed(2)}</span>
                              </div>
                              <div style={styles.barBg}>
                                <div style={{ ...styles.barFill, width: `${percentage}%` }} />
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Lists: Recent Orders & Alerts */}
                <div style={styles.bottomSection}>
                  {/* Recent Activity */}
                  <div style={styles.listPanel}>
                    <h3 style={styles.panelTitle}>Recent Orders</h3>
                    <div style={styles.activityList}>
                      {stats.recentActivity.length === 0 ? (
                        <p style={styles.noData}>No recent activity.</p>
                      ) : (
                        stats.recentActivity.map((act) => (
                          <div key={act.id} className="flex-between" style={styles.activityRow}>
                            <div>
                              <p style={styles.activityText}>
                                <strong>{act.userName}</strong> purchased items ({act.id})
                              </p>
                              <span style={styles.activityTime}>
                                {new Date(act.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <p style={styles.activityAmount}>${act.total.toFixed(2)}</p>
                              <span style={{
                                ...styles.statusTag,
                                backgroundColor: 
                                  act.status === 'Delivered' ? 'rgba(63, 140, 103, 0.1)' :
                                  act.status === 'Processing' ? 'rgba(204, 132, 0, 0.1)' : 'rgba(28, 27, 24, 0.05)',
                                color:
                                  act.status === 'Delivered' ? 'var(--success)' :
                                  act.status === 'Processing' ? 'var(--warning)' : 'var(--text-secondary)'
                              }}>
                                {act.status}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Low Stock Panel */}
                  <div style={styles.listPanel}>
                    <h3 style={styles.panelTitle}>Inventory Alerts</h3>
                    <div style={styles.activityList}>
                      {stats.lowStockAlerts.length === 0 ? (
                        <div className="flex-center" style={{ flexDirection: 'column', height: '100px', color: 'var(--success)' }}>
                          <ShieldCheck size={24} style={{ marginBottom: '4px' }} />
                          <p style={{ fontSize: '0.8rem' }}>All products healthy</p>
                        </div>
                      ) : (
                        stats.lowStockAlerts.map((prod) => (
                          <div key={prod.id} className="flex-between" style={styles.activityRow}>
                            <div>
                              <p style={{ ...styles.activityText, fontWeight: '500' }}>{prod.name}</p>
                              <span style={styles.activityTime}>Product ID: {prod.id}</span>
                            </div>
                            <span style={styles.lowStockBadge}>
                              {prod.stock === 0 ? 'OUT' : `${prod.stock} left`}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'products' && (
          <AdminProducts token={token} />
        )}

        {activeTab === 'orders' && (
          <AdminOrders token={token} />
        )}
      </main>
    </div>
  );
}

const styles = {
  adminWrapper: {
    display: 'flex',
    minHeight: 'calc(100vh - 70px)',
  },
  sidebar: {
    width: '260px',
    backgroundColor: 'var(--bg-secondary)',
    borderRight: '1px solid var(--border-color)',
    padding: '2.5rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
  },
  sidebarHeader: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '3rem',
    color: 'var(--text-primary)',
  },
  sidebarTitle: {
    fontSize: '0.95rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },
  sidebarNav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.50rem',
    flex: 1,
  },
  navBtn: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.75rem 1rem',
    fontSize: '0.8rem',
    fontWeight: '500',
    color: 'var(--text-secondary)',
    borderRadius: '4px',
    textAlign: 'left',
    transition: 'var(--transition-ease)',
  },
  activeNavBtn: {
    backgroundColor: 'var(--accent-light)',
    color: 'var(--text-primary)',
    fontWeight: '600',
  },
  sidebarFooter: {
    borderTop: '1px solid var(--border-color)',
    paddingTop: '1.5rem',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    color: 'var(--error)',
    fontSize: '0.8rem',
    fontWeight: '500',
    padding: '0.5rem 1rem',
  },
  mainContent: {
    flex: 1,
    padding: '4rem 3rem',
    backgroundColor: 'var(--bg-primary)',
    overflowX: 'hidden',
  },
  subheading: {
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    color: 'var(--text-secondary)',
    fontWeight: '500',
    display: 'block',
    marginBottom: '0.5rem',
  },
  pageTitle: {
    fontSize: '2rem',
  },
  refreshBtn: {
    padding: '0.5rem 1.25rem',
    fontSize: '0.7rem',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1.5rem',
    marginBottom: '3rem',
  },
  statCard: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    padding: '1.75rem',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: 'var(--shadow-sm)',
  },
  statLabel: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-secondary)',
    fontWeight: '500',
  },
  statIcon: {
    color: 'var(--text-secondary)',
    opacity: 0.7,
  },
  statValue: {
    fontSize: '1.5rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginTop: '0.25rem',
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 0.8fr',
    gap: '2rem',
    marginBottom: '2.5rem',
  },
  chartPanel: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    padding: '2rem',
    boxShadow: 'var(--shadow-sm)',
  },
  panelTitle: {
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginBottom: '1.5rem',
  },
  chartWrapper: {
    width: '100%',
    height: '180px',
  },
  svgChart: {
    width: '100%',
    height: '100%',
    overflow: 'visible',
  },
  categoryStatsWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  catRow: {
    display: 'flex',
    flexDirection: 'column',
  },
  barBg: {
    height: '4px',
    backgroundColor: 'var(--border-color)',
    width: '100%',
    borderRadius: '2px',
  },
  barFill: {
    height: '100%',
    backgroundColor: 'var(--text-primary)',
    borderRadius: '2px',
    transition: 'width 1s cubic-bezier(0.25, 1, 0.5, 1)',
  },
  bottomSection: {
    display: 'grid',
    gridTemplateColumns: '1.1fr 0.9fr',
    gap: '2rem',
  },
  listPanel: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    padding: '2rem',
    boxShadow: 'var(--shadow-sm)',
  },
  activityList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  activityRow: {
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '0.75rem',
    alignItems: 'center',
  },
  activityText: {
    fontSize: '0.8rem',
    lineHeight: 1.4,
  },
  activityTime: {
    fontSize: '0.7rem',
    color: 'var(--text-secondary)',
  },
  activityAmount: {
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  statusTag: {
    fontSize: '0.65rem',
    fontWeight: '600',
    padding: '0.15rem 0.5rem',
    display: 'inline-block',
    marginTop: '0.25rem',
  },
  noData: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    textAlign: 'center',
    padding: '2rem 0',
  },
  lowStockBadge: {
    fontSize: '0.65rem',
    fontWeight: '600',
    backgroundColor: 'rgba(229, 92, 92, 0.1)',
    color: 'var(--error)',
    padding: '0.25rem 0.5rem',
  },
  loadingGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1.5rem',
  },
};

// Injection of dashboard animations
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    .chart-amount { opacity: 0; transition: opacity 0.25s ease; }
    .chart-dot-group:hover .chart-amount { opacity: 1; }
    .navBtn:hover { background-color: var(--border-color) !important; color: var(--text-primary) !important; }
    @media (max-width: 992px) {
      div[style*="adminWrapper"] { flex-direction: column !important; }
      aside[style*="sidebar"] { width: 100% !important; padding: 1.5rem !important; }
      aside[style*="sidebarNav"] { flex-direction: row !important; overflow-x: auto !important; }
      main[style*="mainContent"] { padding: 2rem 1.5rem !important; }
      div[style*="statsGrid"] { grid-template-columns: 1fr 1fr !important; }
      div[style*="chartsGrid"] { grid-template-columns: 1fr !important; }
      div[style*="bottomSection"] { grid-template-columns: 1fr !important; }
    }
  `;
  document.head.appendChild(styleEl);
}
