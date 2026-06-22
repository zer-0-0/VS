import React from 'react';
import { useCart } from '../context/CartContext';
import { ShoppingBag, Star } from 'lucide-react';

export default function ProductCard({ product, setCurrentPage, setSelectedProductId }) {
  const { addToCart } = useCart();

  const handleCardClick = () => {
    setSelectedProductId(product.id);
    setCurrentPage('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddClick = (e) => {
    e.stopPropagation(); // Avoid navigating to details page
    if (product.stock > 0) {
      addToCart(product);
    }
  };

  const isOutOfStock = product.stock <= 0;

  return (
    <div 
      className="animate-fade-in-up" 
      onClick={handleCardClick} 
      style={styles.card}
    >
      <div style={styles.imgContainer} className="img-hover-trigger">
        <img 
          src={product.image} 
          alt={product.name} 
          style={styles.image} 
          className="product-card-image"
        />
        
        {/* Out of stock label */}
        {isOutOfStock && (
          <div style={styles.outOfStockBadge}>
            Out of Stock
          </div>
        )}

        {/* Hover action overlay */}
        {!isOutOfStock && (
          <div style={styles.overlay} className="card-hover-overlay">
            <button 
              onClick={handleAddClick} 
              className="btn-primary" 
              style={styles.addBtn}
            >
              <ShoppingBag size={14} style={{ marginRight: '8px' }} />
              <span>Add to Cart</span>
            </button>
          </div>
        )}
      </div>

      <div style={styles.info}>
        <div className="flex-between" style={styles.metaRow}>
          <span style={styles.category}>{product.category}</span>
          <div style={styles.rating}>
            <Star size={12} fill="currentColor" style={{ marginRight: '2px' }} />
            <span>{product.rating.toFixed(1)}</span>
          </div>
        </div>
        <h4 style={styles.name}>{product.name}</h4>
        <p style={styles.price}>${product.price.toFixed(2)}</p>
      </div>
    </div>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    cursor: 'pointer',
    backgroundColor: 'transparent',
    position: 'relative',
    transition: 'var(--transition-ease)',
  },
  imgContainer: {
    width: '100%',
    aspectRatio: '1 / 1',
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'var(--transition-slow)',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '100%',
    padding: '1rem',
    background: 'linear-gradient(to top, rgba(28,27,24,0.4) 0%, rgba(28,27,24,0) 100%)',
    display: 'flex',
    justifyContent: 'center',
    opacity: 0,
    transform: 'translateY(10px)',
    transition: 'var(--transition-ease)',
    pointerEvents: 'none',
  },
  addBtn: {
    fontSize: '0.65rem',
    padding: '0.6rem 1.25rem',
    width: '90%',
    pointerEvents: 'auto',
  },
  outOfStockBadge: {
    position: 'absolute',
    top: '1rem',
    left: '1rem',
    backgroundColor: 'rgba(28, 27, 24, 0.85)',
    color: 'var(--bg-primary)',
    fontSize: '0.65rem',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    padding: '0.35rem 0.75rem',
  },
  info: {
    padding: '1rem 0 0.5rem 0',
  },
  metaRow: {
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-secondary)',
    marginBottom: '0.25rem',
  },
  category: {
    fontWeight: '500',
  },
  rating: {
    display: 'flex',
    alignItems: 'center',
    color: 'var(--text-secondary)',
  },
  name: {
    fontFamily: 'var(--font-sans)',
    fontSize: '0.9rem',
    fontWeight: '500',
    color: 'var(--text-primary)',
    marginBottom: '0.25rem',
    lineHeight: 1.3,
  },
  price: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
};

// Injection of card CSS effects
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    .img-hover-trigger:hover .product-card-image {
      transform: scale(1.05);
    }
    .img-hover-trigger:hover .card-hover-overlay {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  `;
  document.head.appendChild(styleEl);
}
