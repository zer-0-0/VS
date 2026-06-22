import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import { ShieldCheck, Info } from 'lucide-react';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [postAuthRedirect, setPostAuthRedirect] = useState('shop');
  const { toast } = useAuth();

  const goToAuth = (page) => {
    setPostAuthRedirect(currentPage === 'checkout' ? 'checkout' : 'shop');
    setCurrentPage(page);
  };

  return (
    <div style={styles.appContainer}>
      {/* Toast Notification Popup */}
      {toast && (
        <div 
          className="toast"
          style={{
            ...styles.toast,
            backgroundColor: toast.type === 'error' ? 'var(--error)' : 'var(--text-primary)'
          }}
        >
          <Info size={16} />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Navigation */}
      <Navbar setCurrentPage={setCurrentPage} />

      {/* Cart Drawer */}
      <CartDrawer setCurrentPage={setCurrentPage} />

      {/* Routing Panel */}
      <div style={styles.mainContent}>
        {currentPage === 'home' && (
          <Home 
            setCurrentPage={setCurrentPage} 
            setSelectedProductId={setSelectedProductId} 
          />
        )}
        {currentPage === 'shop' && (
          <Shop 
            setCurrentPage={setCurrentPage} 
            setSelectedProductId={setSelectedProductId} 
          />
        )}
        {currentPage === 'product-detail' && (
          <ProductDetail 
            productId={selectedProductId} 
            setCurrentPage={setCurrentPage} 
          />
        )}
        {currentPage === 'checkout' && (
          <Checkout setCurrentPage={setCurrentPage} goToAuth={goToAuth} />
        )}
        {currentPage === 'login' && (
          <Login setCurrentPage={setCurrentPage} redirectTo={postAuthRedirect} />
        )}
        {currentPage === 'register' && (
          <Register setCurrentPage={setCurrentPage} redirectTo={postAuthRedirect} />
        )}
        {currentPage === 'admin-dashboard' && (
          <AdminDashboard setCurrentPage={setCurrentPage} />
        )}
      </div>

      {/* Footer Editorial */}
      <footer style={styles.footer}>
        <div className="container" style={styles.footerGrid}>
          <div style={styles.footerCol}>
            <span style={styles.footerLogo}>AURA</span>
            <p style={styles.footerDesc}>
              A design studio focused on quiet, functional objects for slower living spaces.
            </p>
          </div>
          <div style={styles.footerCol}>
            <h5 style={styles.footerHeading}>Shop</h5>
            <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('shop'); }} style={styles.footerLink}>Catalog</a>
            <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); }} style={styles.footerLink}>Featured Items</a>
          </div>
          <div style={styles.footerCol}>
            <h5 style={styles.footerHeading}>Studio</h5>
            <a href="#" onClick={(e) => e.preventDefault()} style={styles.footerLink}>Journal</a>
            <a href="#" onClick={(e) => e.preventDefault()} style={styles.footerLink}>Philosophy</a>
            <a href="#" onClick={(e) => e.preventDefault()} style={styles.footerLink}>Contact</a>
          </div>
          <div style={styles.footerCol}>
            <h5 style={styles.footerHeading}>Quality Assurance</h5>
            <div style={styles.qaTag}>
              <ShieldCheck size={14} style={{ marginRight: '6px' }} />
              <span>Certified Sustainable</span>
            </div>
          </div>
        </div>
        <div style={styles.footerBottom} className="container">
          <p>© {new Date().getFullYear()} AURA Objects Studio. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

const styles = {
  appContainer: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
  },
  mainContent: {
    flex: 1,
  },
  toast: {
    /* Style values are reinforced from .toast in index.css but keeping position absolute variables here */
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  footer: {
    backgroundColor: 'var(--bg-secondary)',
    borderTop: '1px solid var(--border-color)',
    padding: '4rem 0 2rem 0',
    marginTop: 'auto',
    transition: 'background-color 0.4s ease, border-color 0.4s ease',
  },
  footerGrid: {
    display: 'grid',
    gridTemplateColumns: '1.5fr 1fr 1fr 1fr',
    gap: '3rem',
    marginBottom: '3rem',
  },
  footerCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  footerLogo: {
    fontFamily: 'var(--font-serif)',
    fontSize: '1.25rem',
    fontWeight: '500',
    letterSpacing: '0.15em',
    color: 'var(--text-primary)',
  },
  footerDesc: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
  },
  footerHeading: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginBottom: '0.5rem',
  },
  footerLink: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    transition: 'var(--transition-ease)',
  },
  qaTag: {
    display: 'inline-flex',
    alignItems: 'center',
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-secondary)',
    fontWeight: '500',
    border: '1px solid var(--border-color)',
    padding: '0.35rem 0.75rem',
    width: 'fit-content',
  },
  footerBottom: {
    borderTop: '1px solid var(--border-color)',
    paddingTop: '1.5rem',
    fontSize: '0.75rem',
    color: 'var(--text-tertiary)',
  },
};

// CSS Injection for footer hover transitions
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    footer a:hover { color: var(--text-primary) !important; }
    @media (max-width: 768px) {
      footer div[style*="gridTemplateColumns"] {
        grid-template-columns: 1fr !important;
        gap: 2rem !important;
      }
    }
  `;
  document.head.appendChild(styleEl);
}
