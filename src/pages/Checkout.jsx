import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { CreditCard, ShoppingBag, CheckCircle, ArrowRight, ShieldCheck } from 'lucide-react';

export default function Checkout({ setCurrentPage, goToAuth }) {
  const { cartItems, cartSubtotal, shippingCost, cartTotal, placeOrder } = useCart();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    name: user ? user.name : '',
    email: user ? user.email : '',
    address: '',
    city: '',
    zipCode: '',
    country: '',
    cardNum: '4111 2222 3333 4444', // Seeded mock
    cardExpiry: '12/28',
    cardCvc: '123'
  });
  
  const [loading, setLoading] = useState(false);
  const [orderReceipt, setOrderReceipt] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!user) {
      goToAuth('login');
      return;
    }
    
    setLoading(true);
    const shippingAddress = {
      name: formData.name,
      email: formData.email,
      address: formData.address,
      city: formData.city,
      zipCode: formData.zipCode,
      country: formData.country
    };

    const result = await placeOrder(shippingAddress);
    setLoading(false);
    
    if (result.success) {
      setOrderReceipt(result.order);
    }
  };

  // 1. Successful Order Receipt View
  if (orderReceipt) {
    return (
      <div className="container section-padding flex-center animate-fade-in" style={{ flexDirection: 'column' }}>
        <div style={styles.receiptCard}>
          <div style={styles.receiptHeader}>
            <CheckCircle size={44} style={{ color: 'var(--success)', marginBottom: '1rem' }} />
            <h1 style={styles.receiptTitle}>Order Confirmed</h1>
            <p style={styles.receiptSubtitle}>Thank you for choosing AURA.</p>
            <span style={styles.receiptId}>Order ID: {orderReceipt.id}</span>
          </div>

          <div style={styles.receiptSection}>
            <h4 style={styles.sectionHeading}>Shipment Details</h4>
            <p style={styles.shipText}><strong>{orderReceipt.shippingAddress.name}</strong></p>
            <p style={styles.shipText}>{orderReceipt.shippingAddress.address}</p>
            <p style={styles.shipText}>
              {orderReceipt.shippingAddress.city}, {orderReceipt.shippingAddress.zipCode}
            </p>
            <p style={styles.shipText}>{orderReceipt.shippingAddress.country}</p>
          </div>

          <div style={styles.receiptSection}>
            <h4 style={styles.sectionHeading}>Purchased Items</h4>
            {orderReceipt.items.map(item => (
              <div key={item.productId} className="flex-between" style={styles.receiptItem}>
                <span style={styles.itemNameText}>
                  {item.name} <span style={{ color: 'var(--text-secondary)' }}>x{item.quantity}</span>
                </span>
                <span style={styles.itemPriceText}>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div style={{ ...styles.receiptSection, borderBottom: 'none', paddingBottom: 0 }}>
            <div className="flex-between" style={styles.receiptRow}>
              <span>Subtotal</span>
              <span>${orderReceipt.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex-between" style={styles.receiptRow}>
              <span>Shipping</span>
              <span>{orderReceipt.shipping === 0 ? 'Free' : `$${orderReceipt.shipping.toFixed(2)}`}</span>
            </div>
            <div className="flex-between" style={styles.receiptTotalRow}>
              <span>Total Paid</span>
              <span>${orderReceipt.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <button 
          onClick={() => setCurrentPage('home')} 
          className="btn-primary" 
          style={styles.homeBtn}
        >
          <span>Return Home</span>
        </button>
      </div>
    );
  }

  // 2. Empty Checkout state fallback
  if (cartItems.length === 0) {
    return (
      <div className="container section-padding text-center" style={{ minHeight: '60vh' }}>
        <ShoppingBag size={48} style={{ opacity: 0.3, marginBottom: '1.5rem' }} />
        <h2>Your Cart is Empty</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem' }}>
          Add objects to your cart to proceed with checkout.
        </p>
        <button onClick={() => setCurrentPage('shop')} className="btn-primary">
          Explore Catalog
        </button>
      </div>
    );
  }

  // 3. Checkout Form Page
  return (
    <div className="container section-padding animate-fade-in">
      <h1 style={styles.pageTitle}>Checkout</h1>
      
      <div style={styles.pageGrid}>
        {/* Shipping & Payment Form */}
        <form onSubmit={handleSubmitOrder} style={styles.formCol}>
          {!user && (
            <div style={styles.loginBanner}>
              <p style={{ fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                You must be logged in to complete your purchase.
              </p>
              <button
                type="button"
                onClick={() => goToAuth('login')}
                className="btn-secondary"
                style={{ padding: '0.5rem 1.25rem', fontSize: '0.7rem' }}
              >
                Log In Now
              </button>
            </div>
          )}

          {/* Shipping Address */}
          <div style={styles.formSection}>
            <h3 style={styles.sectionTitle}>1. Shipping Details</h3>
            <div style={styles.row}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Full Name</label>
                <input 
                  type="text" 
                  name="name" 
                  value={formData.name} 
                  onChange={handleInputChange} 
                  required 
                  className="form-input" 
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  name="email" 
                  value={formData.email} 
                  onChange={handleInputChange} 
                  required 
                  className="form-input" 
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Street Address</label>
              <input 
                type="text" 
                name="address" 
                value={formData.address} 
                onChange={handleInputChange} 
                required 
                className="form-input" 
              />
            </div>

            <div style={styles.row}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">City</label>
                <input 
                  type="text" 
                  name="city" 
                  value={formData.city} 
                  onChange={handleInputChange} 
                  required 
                  className="form-input" 
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Postal / Zip Code</label>
                <input 
                  type="text" 
                  name="zipCode" 
                  value={formData.zipCode} 
                  onChange={handleInputChange} 
                  required 
                  className="form-input" 
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Country</label>
                <input 
                  type="text" 
                  name="country" 
                  value={formData.country} 
                  onChange={handleInputChange} 
                  required 
                  className="form-input" 
                />
              </div>
            </div>
          </div>

          {/* Mock Payment Details */}
          <div style={styles.formSection}>
            <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
              <h3 style={styles.sectionTitle}>2. Payment Method</h3>
              <div style={styles.securedBadge}>
                <ShieldCheck size={14} style={{ marginRight: '4px', color: 'var(--success)' }} />
                <span>SECURED SECURE CHECKOUT</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Card Number</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  name="cardNum" 
                  value={formData.cardNum} 
                  onChange={handleInputChange} 
                  required 
                  className="form-input" 
                  style={{ paddingRight: '2.5rem' }}
                />
                <CreditCard size={16} style={styles.cardIcon} />
              </div>
            </div>

            <div style={styles.row}>
              <div className="form-group" style={{ flex: 2 }}>
                <label className="form-label">Expiration Date</label>
                <input 
                  type="text" 
                  name="cardExpiry" 
                  value={formData.cardExpiry} 
                  onChange={handleInputChange} 
                  required 
                  placeholder="MM/YY" 
                  className="form-input" 
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">CVC</label>
                <input 
                  type="text" 
                  name="cardCvc" 
                  value={formData.cardCvc} 
                  onChange={handleInputChange} 
                  required 
                  maxLength="3" 
                  className="form-input" 
                />
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading || !user} 
            className="btn-primary" 
            style={styles.submitBtn}
          >
            {loading ? (
              <span className="spinner" style={styles.btnSpinner} />
            ) : (
              <>
                <span>Complete Purchase (${cartTotal.toFixed(2)})</span>
                <ArrowRight size={14} style={{ marginLeft: '8px' }} />
              </>
            )}
          </button>
        </form>

        {/* Order Items Summary Column */}
        <div style={styles.summaryCol}>
          <div style={styles.summarySticky}>
            <h3 style={styles.summaryTitle}>Order Summary</h3>
            <div style={styles.itemsList}>
              {cartItems.map((item) => (
                <div key={item.productId} style={styles.summaryItem}>
                  <img src={item.image} alt={item.name} style={styles.itemThumb} />
                  <div style={styles.itemInfo}>
                    <h5 style={styles.itemTitle}>{item.name}</h5>
                    <p style={styles.itemMeta}>Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                  </div>
                  <span style={styles.itemTotal}>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div style={styles.billBox}>
              <div className="flex-between" style={styles.billRow}>
                <span>Subtotal</span>
                <span>${cartSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex-between" style={styles.billRow}>
                <span>Shipping</span>
                <span>{shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="flex-between" style={styles.billTotalRow}>
                <span>Total</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  pageTitle: {
    fontSize: '2.5rem',
    marginBottom: '3rem',
  },
  pageGrid: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 0.8fr',
    gap: '4rem',
    alignItems: 'start',
  },
  formCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2.5rem',
  },
  formSection: {
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '2.5rem',
  },
  sectionTitle: {
    fontSize: '1.1rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-primary)',
    fontWeight: '500',
    marginBottom: '2rem',
  },
  row: {
    display: 'flex',
    gap: '1.5rem',
  },
  securedBadge: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '0.65rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-secondary)',
  },
  cardIcon: {
    position: 'absolute',
    right: 0,
    bottom: '10px',
    color: 'var(--text-secondary)',
    opacity: 0.7,
  },
  submitBtn: {
    height: '52px',
    width: '100%',
  },
  btnSpinner: {
    width: '20px',
    height: '20px',
    border: '2px solid rgba(250, 249, 246, 0.3)',
    borderTopColor: '#faf9f6',
    borderRadius: '50%',
    animation: 'spin 0.6s linear infinite',
  },
  loginBanner: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  },
  summaryCol: {
    width: '100%',
  },
  summarySticky: {
    position: 'sticky',
    top: '100px',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    padding: '2.5rem',
  },
  summaryTitle: {
    fontSize: '1rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontWeight: '600',
    marginBottom: '1.5rem',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '1rem',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    marginBottom: '2rem',
    maxHeight: '300px',
    overflowY: 'auto',
  },
  summaryItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  itemThumb: {
    width: '50px',
    height: '50px',
    objectFit: 'cover',
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontFamily: 'var(--font-sans)',
    fontSize: '0.8rem',
    fontWeight: '500',
    lineHeight: 1.3,
  },
  itemMeta: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
  },
  itemTotal: {
    fontSize: '0.8rem',
    fontWeight: '500',
  },
  billBox: {
    borderTop: '1px solid var(--border-color)',
    paddingTop: '1.5rem',
  },
  billRow: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    marginBottom: '0.75rem',
  },
  billTotalRow: {
    borderTop: '1px solid var(--border-color)',
    paddingTop: '1rem',
    marginTop: '1rem',
    fontSize: '1.1rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  
  // Receipt Receipt styles
  receiptCard: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    width: '100%',
    maxWidth: '550px',
    padding: '3.5rem',
    boxShadow: 'var(--shadow-md)',
  },
  receiptHeader: {
    textAlign: 'center',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '2rem',
    marginBottom: '2rem',
  },
  receiptTitle: {
    fontSize: '1.75rem',
    marginBottom: '0.5rem',
  },
  receiptSubtitle: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    marginBottom: '0.5rem',
  },
  receiptId: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    backgroundColor: 'var(--bg-primary)',
    padding: '0.35rem 0.75rem',
    border: '1px solid var(--border-color)',
  },
  receiptSection: {
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '1.5rem',
    marginBottom: '1.5rem',
  },
  sectionHeading: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-secondary)',
    marginBottom: '0.75rem',
    fontWeight: '600',
  },
  shipText: {
    fontSize: '0.85rem',
    lineHeight: 1.5,
  },
  receiptItem: {
    fontSize: '0.85rem',
    marginBottom: '0.5rem',
  },
  itemNameText: {
    fontWeight: '500',
  },
  itemPriceText: {
    fontWeight: '600',
  },
  receiptRow: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    marginBottom: '0.5rem',
  },
  receiptTotalRow: {
    fontSize: '1rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '0.75rem',
    marginTop: '0.75rem',
  },
  homeBtn: {
    marginTop: '2.5rem',
    padding: '0.85rem 3rem',
  }
};

if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    @media (max-width: 992px) {
      .container.section-padding div[style*="gridTemplateColumns: 1.2fr 0.8fr"] {
        grid-template-columns: 1fr !important;
        gap: 3rem !important;
      }
      .container.section-padding div[style*="position: sticky"] {
        position: static !important;
      }
    }
  `;
  document.head.appendChild(styleEl);
}
