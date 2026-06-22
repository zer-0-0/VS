import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, ChevronDown, ChevronUp, Eye } from 'lucide-react';

export default function AdminOrders({ token }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const { showToast } = useAuth();

  const fetchOrders = () => {
    setLoading(true);
    fetch('/api/orders', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(data => {
        setOrders(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching admin orders:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update status');
      }

      showToast(`Order status updated to: ${newStatus}`, 'success');
      fetchOrders();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const toggleExpandOrder = (id) => {
    setExpandedOrderId(prev => (prev === id ? null : id));
  };

  return (
    <div>
      <div style={styles.header}>
        <h2 style={styles.tabTitle}>Manage Orders</h2>
        <p style={styles.tabSubtitle}>Review transactions, shipping details, and modify execution status.</p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '2rem' }}>
          {[1, 2, 3].map(n => (
            <div key={n} className="skeleton" style={{ height: '70px', width: '100%' }} />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div style={styles.emptyState}>
          <p>No transactions recorded yet.</p>
        </div>
      ) : (
        <div style={styles.tableWrapper}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <React.Fragment key={order.id}>
                  <tr>
                    <td>
                      <span style={styles.orderId}>{order.id}</span>
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={styles.customerCell}>
                        <span style={styles.custName}>{order.userName}</span>
                        <span style={styles.custEmail}>{order.userEmail}</span>
                      </div>
                    </td>
                    <td>
                      <span style={styles.amount}>${order.total.toFixed(2)}</span>
                    </td>
                    <td>
                      <select 
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        style={{
                          ...styles.statusSelect,
                          color: 
                            order.status === 'Delivered' ? 'var(--success)' : 
                            order.status === 'Processing' ? 'var(--warning)' : 
                            order.status === 'Cancelled' ? 'var(--error)' : 'var(--text-primary)'
                        }}
                      >
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <button 
                        onClick={() => toggleExpandOrder(order.id)} 
                        style={styles.expandBtn}
                        title="View details"
                      >
                        {expandedOrderId === order.id ? <ChevronUp size={16} /> : <Eye size={16} />}
                      </button>
                    </td>
                  </tr>

                  {/* Expanded Items & Address drawer */}
                  {expandedOrderId === order.id && (
                    <tr>
                      <td colSpan="6" style={styles.expandedRowCell}>
                        <div className="animate-fade-in" style={styles.detailCard}>
                          <div style={styles.detailGrid}>
                            {/* Address details */}
                            <div>
                              <h4 style={styles.detailTitle}>Shipping Destination</h4>
                              <p style={styles.addressText}><strong>{order.shippingAddress.name}</strong></p>
                              <p style={styles.addressText}>{order.shippingAddress.address}</p>
                              <p style={styles.addressText}>
                                {order.shippingAddress.city}, {order.shippingAddress.zipCode}
                              </p>
                              <p style={styles.addressText}>{order.shippingAddress.country}</p>
                            </div>

                            {/* Line items details */}
                            <div>
                              <h4 style={styles.detailTitle}>Items Summary ({order.items.reduce((acc, i) => acc + i.quantity, 0)})</h4>
                              <div style={styles.itemsList}>
                                {order.items.map(item => (
                                  <div key={item.productId} className="flex-between" style={styles.itemRow}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                      <img src={item.image} alt={item.name} style={styles.itemThumb} />
                                      <div>
                                        <span style={styles.itemName}>{item.name}</span>
                                        <span style={styles.itemMeta}>${item.price.toFixed(2)} each</span>
                                      </div>
                                    </div>
                                    <span style={styles.itemTotal}>
                                      Qty {item.quantity} — ${(item.price * item.quantity).toFixed(2)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const styles = {
  header: {
    marginBottom: '2.5rem',
  },
  tabTitle: {
    fontSize: '1.5rem',
    color: 'var(--text-primary)',
  },
  tabSubtitle: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  orderId: {
    fontFamily: 'monospace',
    fontWeight: '600',
    backgroundColor: 'var(--bg-secondary)',
    padding: '0.25rem 0.5rem',
    border: '1px solid var(--border-color)',
    fontSize: '0.75rem',
  },
  customerCell: {
    display: 'flex',
    flexDirection: 'column',
  },
  custName: {
    fontSize: '0.85rem',
    fontWeight: '500',
  },
  custEmail: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
  },
  amount: {
    fontWeight: '600',
    fontSize: '0.85rem',
  },
  statusSelect: {
    padding: '0.25rem 0.5rem',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-primary)',
    fontWeight: '600',
    fontSize: '0.75rem',
    cursor: 'pointer',
    outline: 'none',
    width: '120px',
  },
  expandBtn: {
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    transition: 'var(--transition-ease)',
  },
  expandedRowCell: {
    padding: '0 1rem 1.5rem 1rem',
    backgroundColor: 'rgba(28, 27, 24, 0.005)',
  },
  detailCard: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    padding: '2rem',
    boxShadow: 'inset var(--shadow-sm)',
  },
  detailGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.2fr',
    gap: '3rem',
    alignItems: 'start',
  },
  detailTitle: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-secondary)',
    marginBottom: '1rem',
    fontWeight: '600',
  },
  addressText: {
    fontSize: '0.8rem',
    lineHeight: 1.5,
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  itemRow: {
    borderBottom: '1px solid rgba(28,27,24,0.04)',
    paddingBottom: '0.5rem',
  },
  itemThumb: {
    width: '32px',
    height: '32px',
    objectFit: 'cover',
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
  },
  itemName: {
    display: 'block',
    fontSize: '0.8rem',
    fontWeight: '500',
  },
  itemMeta: {
    display: 'block',
    fontSize: '0.7rem',
    color: 'var(--text-secondary)',
  },
  itemTotal: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem 0',
    color: 'var(--text-secondary)',
  },
};

// Injection of hover classes
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    .expandBtn:hover { background-color: var(--accent-light) !important; color: var(--text-primary) !important; }
    @media (max-width: 768px) {
      div[style*="detailGrid"] { grid-template-columns: 1fr !important; gap: 1.5rem !important; }
    }
  `;
  document.head.appendChild(styleEl);
}
