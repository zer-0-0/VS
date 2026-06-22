import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingBag, User, Sun, Moon, LogOut, Shield, Menu, X } from 'lucide-react';

export default function Navbar({ setCurrentPage }) {
  const { user, logout } = useAuth();
  const { toggleCart, cartCount, popIndicator } = useCart();
  const [isDark, setIsDark] = useState(localStorage.getItem('aura_theme') === 'dark');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isDark) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('aura_theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('aura_theme', 'light');
    }
  }, [isDark]);

  const handleNavClick = (page) => {
    setCurrentPage(page);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header style={styles.header}>
      <div className="container flex-between" style={styles.navContainer}>
        {/* Mobile Menu Toggle */}
        <button 
          style={styles.mobileToggle} 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Logo */}
        <a 
          href="#" 
          onClick={(e) => { e.preventDefault(); handleNavClick('home'); }} 
          style={styles.logo}
        >
          AURA
        </a>

        {/* Desktop Navigation Links */}
        <nav style={styles.navLinks}>
          <a 
            href="#" 
            onClick={(e) => { e.preventDefault(); handleNavClick('home'); }} 
            className="underline-hover"
            style={styles.link}
          >
            Home
          </a>
          <a 
            href="#" 
            onClick={(e) => { e.preventDefault(); handleNavClick('shop'); }} 
            className="underline-hover"
            style={styles.link}
          >
            Shop
          </a>
          {user && user.isAdmin && (
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); handleNavClick('admin-dashboard'); }} 
              className="underline-hover"
              style={{ ...styles.link, ...styles.adminLink }}
            >
              <Shield size={14} style={{ marginRight: '4px' }} />
              Admin
            </a>
          )}
        </nav>

        {/* Action Controls (Auth, Theme, Cart) */}
        <div style={styles.actions}>
          {/* Theme Toggle */}
          <button 
            onClick={() => setIsDark(!isDark)} 
            style={styles.actionBtn} 
            title="Toggle theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* User Profile / Login */}
          {user ? (
            <div style={styles.userSection}>
              <span style={styles.userName} onClick={() => handleNavClick(user.isAdmin ? 'admin-dashboard' : 'shop')}>
                {user.name.split(' ')[0]}
              </span>
              <button 
                onClick={logout} 
                style={styles.actionBtn} 
                title="Log out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => handleNavClick('login')} 
              style={styles.actionBtn} 
              title="Log in"
            >
              <User size={18} />
            </button>
          )}

          {/* Shopping Cart Drawer Trigger */}
          <button 
            onClick={toggleCart} 
            style={{...styles.actionBtn, ...styles.cartBtn}} 
            title="Open cart"
          >
            <ShoppingBag size={18} />
            <span 
              className={`flex-center ${popIndicator ? 'cart-pop' : ''}`} 
              style={styles.cartBadge}
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {isMobileMenuOpen && (
        <div style={styles.mobileMenu}>
          <a 
            href="#" 
            onClick={(e) => { e.preventDefault(); handleNavClick('home'); }} 
            style={styles.mobileMenuLink}
          >
            Home
          </a>
          <a 
            href="#" 
            onClick={(e) => { e.preventDefault(); handleNavClick('shop'); }} 
            style={styles.mobileMenuLink}
          >
            Shop
          </a>
          {user && user.isAdmin && (
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); handleNavClick('admin-dashboard'); }} 
              style={{ ...styles.mobileMenuLink, ...styles.adminMobileLink }}
            >
              <Shield size={14} style={{ marginRight: '6px' }} />
              Admin Dashboard
            </a>
          )}
          {user ? (
            <button 
              onClick={() => { logout(); setIsMobileMenuOpen(false); }} 
              style={{ ...styles.mobileMenuLink, ...styles.logoutMobileBtn }}
            >
              <LogOut size={14} style={{ marginRight: '6px' }} />
              Log Out ({user.name})
            </button>
          ) : (
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); handleNavClick('login'); }} 
              style={styles.mobileMenuLink}
            >
              Log In / Register
            </a>
          )}
        </div>
      )}
    </header>
  );
}

const styles = {
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 500,
    backgroundColor: 'var(--bg-glass)',
    backdropFilter: 'blur(8px)',
    borderBottom: '1px solid var(--border-color)',
    height: '70px',
    transition: 'background-color 0.4s ease, border-color 0.4s ease',
  },
  navContainer: {
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    position: 'relative',
  },
  logo: {
    fontFamily: 'var(--font-serif)',
    fontSize: '1.5rem',
    fontWeight: '500',
    letterSpacing: '0.15em',
    color: 'var(--text-primary)',
    position: 'absolute',
    left: '50%',
    transform: 'translateX(-50%)',
  },
  navLinks: {
    display: 'flex',
    gap: '2.5rem',
  },
  link: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    fontWeight: '500',
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
  },
  adminLink: {
    color: 'var(--text-primary)',
    fontWeight: '600',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
  },
  actionBtn: {
    color: 'var(--text-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    transition: 'var(--transition-ease)',
    position: 'relative',
  },
  cartBtn: {
    backgroundColor: 'var(--accent-light)',
  },
  cartBadge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
    backgroundColor: 'var(--text-primary)',
    color: 'var(--bg-primary)',
    fontSize: '0.6rem',
    fontWeight: '600',
    borderRadius: '50%',
    width: '18px',
    height: '18px',
    border: '2px solid var(--bg-primary)',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    borderRight: '1px solid var(--border-color)',
    paddingRight: '0.75rem',
  },
  userName: {
    fontSize: '0.75rem',
    fontWeight: '600',
    cursor: 'pointer',
    color: 'var(--text-primary)',
  },
  mobileToggle: {
    display: 'none',
    color: 'var(--text-primary)',
  },
  mobileMenu: {
    position: 'absolute',
    top: '70px',
    left: 0,
    width: '100%',
    backgroundColor: 'var(--bg-primary)',
    borderBottom: '1px solid var(--border-color)',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    boxShadow: 'var(--shadow-md)',
  },
  mobileMenuLink: {
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    fontWeight: '500',
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
  },
  adminMobileLink: {
    color: 'var(--text-primary)',
    fontWeight: '600',
  },
  logoutMobileBtn: {
    color: 'var(--error)',
    textAlign: 'left',
    marginTop: '0.5rem',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '1rem',
  },
  // Media Queries (handled via inline responsive checks if needed, but standard CSS class matches are better. We handle desktop hidden via JS responsive layout or CSS files)
};

// CSS Injection for responsive header hide/show
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    @media (max-width: 768px) {
      header nav { display: none !important; }
      header button[aria-label="Toggle menu"] { display: block !important; }
    }
  `;
  document.head.appendChild(styleEl);
}
