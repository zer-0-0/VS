import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { ArrowLeft, Star, ShoppingBag, Check, ShieldAlert } from 'lucide-react';

export default function ProductDetail({ productId, setCurrentPage }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [btnState, setBtnState] = useState('idle'); // 'idle', 'loading', 'added'
  const { addToCart } = useCart();

  useEffect(() => {
    if (!productId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        const found = data.find((p) => p.id === productId);
        setProduct(found);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching product detail:', err);
        setLoading(false);
      });
  }, [productId]);

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;

    setBtnState('loading');
    setTimeout(() => {
      addToCart(product);
      setBtnState('added');
      setTimeout(() => {
        setBtnState('idle');
      }, 1500);
    }, 600);
  };

  if (loading) {
    return (
      <div className="container section-padding flex-center" style={{ minHeight: '60vh' }}>
        <div style={styles.loadingWrapper}>
          <div className="skeleton" style={{ width: '100%', height: '300px', marginBottom: '1.5rem' }} />
          <div className="skeleton" style={{ width: '80%', height: '24px', marginBottom: '1rem' }} />
          <div className="skeleton" style={{ width: '40%', height: '18px' }} />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container section-padding text-center" style={{ minHeight: '60vh' }}>
        <ShieldAlert size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
        <h2>Product Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          The item you are looking for does not exist or has been removed.
        </p>
        <button onClick={() => setCurrentPage('shop')} className="btn-primary">
          Return to Shop
        </button>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="container section-padding animate-fade-in">
      {/* Back Button */}
      <button 
        onClick={() => setCurrentPage('shop')} 
        style={styles.backBtn} 
        className="underline-hover"
      >
        <ArrowLeft size={16} style={{ marginRight: '8px' }} />
        <span>Back to Shop</span>
      </button>

      {/* Main Grid */}
      <div style={styles.grid}>
        {/* Left Column: Image */}
        <div style={styles.imageCol}>
          <div style={styles.imgWrapper}>
            <img src={product.image} alt={product.name} style={styles.image} />
            {isOutOfStock && <div style={styles.outOfStockBadge}>Out of Stock</div>}
          </div>
        </div>

        {/* Right Column: Details */}
        <div style={styles.infoCol}>
          <span style={styles.category}>{product.category}</span>
          <h1 style={styles.name}>{product.name}</h1>
          
          <div style={styles.ratingRow}>
            <div style={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star} 
                  size={14} 
                  fill={star <= Math.round(product.rating) ? 'currentColor' : 'none'} 
                  style={{ marginRight: '2px' }} 
                />
              ))}
            </div>
            <span style={styles.reviewsCount}>({product.rating.toFixed(1)} rating)</span>
          </div>

          <p style={styles.price}>${product.price.toFixed(2)}</p>
          
          <p style={styles.description}>{product.description}</p>

          {/* Details & Specs Accordion/List */}
          <div style={styles.detailsBlock}>
            <h4 style={styles.specsTitle}>Details & Dimensions</h4>
            <ul style={styles.specsList}>
              <li style={styles.specItem}>
                <span style={styles.specName}>Origin:</span> 
                <span style={styles.specValue}>Sustainably crafted in Europe</span>
              </li>
              <li style={styles.specItem}>
                <span style={styles.specName}>Materials:</span> 
                <span style={styles.specValue}>Premium organic components</span>
              </li>
              <li style={styles.specItem}>
                <span style={styles.specName}>Care:</span> 
                <span style={styles.specValue}>Wipe with damp clean cloth</span>
              </li>
              <li style={styles.specItem}>
                <span style={styles.specName}>Inventory:</span> 
                <span style={styles.specValue}>
                  {isOutOfStock ? 'Out of stock' : `${product.stock} units available`}
                </span>
              </li>
            </ul>
          </div>

          {/* Interactive Button with state animations */}
          <button 
            onClick={handleAddToCart} 
            disabled={isOutOfStock || btnState === 'loading'} 
            className="btn-primary" 
            style={{
              ...styles.addToCartBtn,
              backgroundColor: isOutOfStock 
                ? 'var(--text-tertiary)' 
                : btnState === 'added' 
                ? 'var(--success)' 
                : 'var(--accent-primary)'
            }}
          >
            {btnState === 'idle' && (
              <>
                <ShoppingBag size={16} style={{ marginRight: '8px' }} />
                <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
              </>
            )}
            {btnState === 'loading' && (
              <span className="spinner" style={styles.spinner} />
            )}
            {btnState === 'added' && (
              <>
                <Check size={16} style={{ marginRight: '8px' }} />
                <span>Added to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    fontWeight: '600',
    color: 'var(--text-secondary)',
    marginBottom: '3rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '5rem',
    alignItems: 'start',
  },
  imageCol: {
    width: '100%',
  },
  imgWrapper: {
    width: '100%',
    aspectRatio: '1 / 1',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    position: 'relative',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  outOfStockBadge: {
    position: 'absolute',
    top: '1.5rem',
    left: '1.5rem',
    backgroundColor: 'rgba(28, 27, 24, 0.85)',
    color: 'var(--bg-primary)',
    fontSize: '0.7rem',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    padding: '0.4rem 0.85rem',
  },
  infoCol: {
    display: 'flex',
    flexDirection: 'column',
  },
  category: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.12em',
    color: 'var(--text-secondary)',
    fontWeight: '500',
    marginBottom: '0.5rem',
  },
  name: {
    fontSize: '2.5rem',
    color: 'var(--text-primary)',
    marginBottom: '0.75rem',
  },
  ratingRow: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  stars: {
    color: 'var(--text-primary)',
    display: 'flex',
  },
  reviewsCount: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    marginLeft: '0.5rem',
  },
  price: {
    fontSize: '1.5rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginBottom: '2rem',
  },
  description: {
    fontSize: '0.95rem',
    lineHeight: 1.7,
    color: 'var(--text-secondary)',
    marginBottom: '2.5rem',
  },
  detailsBlock: {
    borderTop: '1px solid var(--border-color)',
    paddingTop: '1.5rem',
    marginBottom: '2.5rem',
  },
  specsTitle: {
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginBottom: '1rem',
  },
  specsList: {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.50rem',
  },
  specItem: {
    fontSize: '0.8rem',
    display: 'flex',
    justifyContent: 'space-between',
    borderBottom: '1px solid rgba(28, 27, 24, 0.03)',
    paddingBottom: '0.5rem',
  },
  specName: {
    color: 'var(--text-secondary)',
  },
  specValue: {
    color: 'var(--text-primary)',
    fontWeight: '500',
  },
  addToCartBtn: {
    width: '100%',
    height: '52px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'var(--transition-ease)',
  },
  loadingWrapper: {
    width: '100%',
    maxWidth: '500px',
  },
  spinner: {
    width: '20px',
    height: '20px',
    border: '2px solid rgba(250, 249, 246, 0.3)',
    borderTopColor: '#faf9f6',
    borderRadius: '50%',
    animation: 'spin 0.6s linear infinite',
  },
};

// CSS Injection for spinner animation
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    .spinner {
      display: inline-block;
    }
    @media (max-width: 768px) {
      .container.section-padding div[style*="gridTemplateColumns"] {
        grid-template-columns: 1fr !important;
        gap: 2.5rem !important;
      }
    }
  `;
  document.head.appendChild(styleEl);
}
