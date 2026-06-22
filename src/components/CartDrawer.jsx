import React from 'react';
import { useCart } from '../context/CartContext';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';

export default function CartDrawer({ setCurrentPage }) {
  const {
    cartItems,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
    shippingCost,
    cartTotal
  } = useCart();

  const handleCheckoutClick = () => {
    closeCart();
    setCurrentPage('checkout');
  };

  const freeShippingThreshold = 150;
  const remainingForFreeShipping = freeShippingThreshold - cartSubtotal;

  return (
    <>
      {/* Overlay backdrop */}
      <div 
        style={{
          ...styles.overlay,
          opacity: isCartOpen ? 1 : 0,
          pointerEvents: isCartOpen ? 'auto' : 'none'
        }} 
        onClick={closeCart}
      />

      {/* Slide-out Drawer Panel */}
      <div 
        style={{
          ...styles.drawer,
          transform: isCartOpen ? 'translateX(0)' : 'translateX(100%)'
        }}
      >
        {/* Drawer Header */}
        <div style={styles.header}>
          <div style={styles.titleContainer}>
            <ShoppingBag size={18} style={{ marginRight: '8px' }} />
            <h3 style={styles.title}>Shopping Cart</h3>
          </div>
          <button onClick={closeCart} style={styles.closeBtn} aria-label="Close cart">
            <X size={20} />
          </button>
        </div>

        {/* Dynamic Free Shipping Threshold Notice */}
        {cartItems.length > 0 && (
          <div style={styles.shippingNotice}>
            {remainingForFreeShipping > 0 ? (
              <p style={styles.shippingText}>
                You are <strong>${remainingForFreeShipping.toFixed(2)}</strong> away from free shipping.
              </p>
            ) : (
              <p style={{ ...styles.shippingText, color: 'var(--success)' }}>
                Your order qualifies for <strong>Free Shipping</strong>!
              </p>
            )}
            <div style={styles.progressBarBg}>
              <div 
                style={{
                  ...styles.progressBar,
                  width: `${Math.min((cartSubtotal / freeShippingThreshold) * 100, 100)}%`
                }}
              />
            </div>
          </div>
        )}

        {/* Cart items list */}
        <div style={styles.itemList}>
          {cartItems.length === 0 ? (
            <div style={styles.emptyState}>
              <ShoppingBag size={48} style={styles.emptyIcon} />
              <p style={styles.emptyText}>Your cart is currently empty.</p>
              <button 
                onClick={() => { closeCart(); setCurrentPage('shop'); }} 
                className="btn-secondary" 
                style={styles.shopBtn}
              >
                Browse Shop
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.productId} style={styles.itemCard}>
                <img src={item.image} alt={item.name} style={styles.itemImg} />
                <div style={styles.itemDetails}>
                  <div className="flex-between" style={{ alignItems: 'flex-start' }}>
                    <h4 style={styles.itemName}>{item.name}</h4>
                    <button 
                      onClick={() => removeFromCart(item.productId)} 
                      style={styles.deleteBtn}
                      title="Remove item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <p style={styles.itemPrice}>${item.price.toFixed(2)}</p>
                  
                  {/* Quantity Controls */}
                  <div style={styles.qtyContainer}>
                    <button 
                      onClick={() => updateQuantity(item.productId, item.quantity - 1, item.stock)}
                      style={styles.qtyBtn}
                    >
                      <Minus size={12} />
                    </button>
                    <span style={styles.qtyVal}>{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.productId, item.quantity + 1, item.stock)}
                      style={styles.qtyBtn}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary & Action */}
        {cartItems.length > 0 && (
          <div style={styles.footer}>
            <div className="flex-between" style={styles.footerRow}>
              <span style={styles.summaryLabel}>Subtotal</span>
              <span style={styles.summaryVal}>${cartSubtotal.toFixed(2)}</span>
            </div>
            <div className="flex-between" style={styles.footerRow}>
              <span style={styles.summaryLabel}>Shipping</span>
              <span style={styles.summaryVal}>
                {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}
              </span>
            </div>
            <div className="flex-between" style={{ ...styles.footerRow, ...styles.totalRow }}>
              <span style={styles.totalLabel}>Total</span>
              <span style={styles.totalVal}>${cartTotal.toFixed(2)}</span>
            </div>

            <button 
              onClick={handleCheckoutClick} 
              className="btn-primary" 
              style={styles.checkoutBtn}
            >
              <span>Proceed to Checkout</span>
            </button>
          </div>
        )}
      </div>
    </>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(28, 27, 24, 0.4)',
    backdropFilter: 'blur(4px)',
    zIndex: 1000,
    transition: 'opacity 0.4s ease',
  },
  drawer: {
    position: 'fixed',
    top: 0,
    right: 0,
    width: '450px',
    maxWidth: '100vw',
    height: '100vh',
    backgroundColor: 'var(--bg-primary)',
    boxShadow: 'var(--shadow-lg)',
    borderLeft: '1px solid var(--border-color)',
    zIndex: 1001,
    display: 'flex',
    flexDirection: 'column',
    transition: 'transform 0.45s cubic-bezier(0.25, 1, 0.5, 1)',
  },
  header: {
    padding: '1.5rem 2rem',
    borderBottom: '1px solid var(--border-color)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleContainer: {
    display: 'flex',
    alignItems: 'center',
    color: 'var(--text-primary)',
  },
  title: {
    fontSize: '1rem',
    fontWeight: '500',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  closeBtn: {
    color: 'var(--text-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.6,
    transition: 'var(--transition-ease)',
  },
  shippingNotice: {
    padding: '1rem 2rem',
    backgroundColor: 'var(--bg-secondary)',
    borderBottom: '1px solid var(--border-color)',
  },
  shippingText: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    marginBottom: '0.5rem',
  },
  progressBarBg: {
    height: '2px',
    backgroundColor: 'var(--accent-light)',
    width: '100%',
  },
  progressBar: {
    height: '100%',
    backgroundColor: 'var(--text-primary)',
    transition: 'width 0.5s ease-out',
  },
  itemList: {
    flex: 1,
    overflowY: 'auto',
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '60%',
    color: 'var(--text-secondary)',
  },
  emptyIcon: {
    opacity: 0.3,
    marginBottom: '1rem',
  },
  emptyText: {
    fontSize: '0.85rem',
    marginBottom: '1.5rem',
  },
  shopBtn: {
    fontSize: '0.7rem',
    padding: '0.6rem 1.5rem',
  },
  itemCard: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
  },
  itemImg: {
    width: '80px',
    height: '80px',
    objectFit: 'cover',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
  },
  itemDetails: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  itemName: {
    fontSize: '0.85rem',
    fontFamily: 'var(--font-sans)',
    fontWeight: '500',
    color: 'var(--text-primary)',
    lineHeight: 1.3,
  },
  itemPrice: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  qtyContainer: {
    display: 'flex',
    alignItems: 'center',
    border: '1px solid var(--border-color)',
    width: 'fit-content',
    marginTop: '0.5rem',
  },
  qtyBtn: {
    padding: '0.25rem 0.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text-secondary)',
    transition: 'var(--transition-ease)',
  },
  qtyVal: {
    padding: '0 0.75rem',
    fontSize: '0.75rem',
    fontWeight: '500',
  },
  deleteBtn: {
    color: 'var(--text-tertiary)',
    transition: 'var(--transition-ease)',
  },
  footer: {
    padding: '2rem',
    borderTop: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-primary)',
  },
  footerRow: {
    marginBottom: '0.75rem',
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
  totalRow: {
    borderTop: '1px solid var(--border-color)',
    paddingTop: '0.75rem',
    marginTop: '0.75rem',
    color: 'var(--text-primary)',
  },
  summaryLabel: {
    fontWeight: '400',
  },
  summaryVal: {
    fontWeight: '500',
  },
  totalLabel: {
    fontWeight: '500',
    fontSize: '1rem',
  },
  totalVal: {
    fontWeight: '600',
    fontSize: '1.1rem',
  },
  checkoutBtn: {
    width: '100%',
    marginTop: '1.25rem',
  },
};

// CSS Injection for hover overrides
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    .qtyBtn:hover { color: var(--text-primary) !important; background-color: var(--accent-light); }
    .deleteBtn:hover { color: var(--error) !important; }
  `;
  document.head.appendChild(styleEl);
}
