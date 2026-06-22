import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { Search, SlidersHorizontal } from 'lucide-react';

export default function Shop({ setCurrentPage, setSelectedProductId }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All', 'Furniture', 'Ceramics', 'Lighting', 'Accessories', 'Textiles', 'Kitchenware']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [loading, setLoading] = useState(true);

  // Debounced search can be added, but simple fetch on dependency change is perfect for local dev
  useEffect(() => {
    setLoading(true);
    const queryParams = new URLSearchParams();
    
    if (selectedCategory && selectedCategory !== 'All') {
      queryParams.append('category', selectedCategory);
    }
    if (searchQuery) {
      queryParams.append('search', searchQuery);
    }
    if (sortOrder) {
      queryParams.append('sort', sortOrder);
    }

    fetch(`/api/products?${queryParams.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching products:', err);
        setLoading(false);
      });
  }, [selectedCategory, searchQuery, sortOrder]);

  return (
    <div className="container section-padding animate-fade-in">
      {/* Header */}
      <div style={styles.header}>
        <span style={styles.subtitle}>Our Collection</span>
        <h1 style={styles.title}>All Objects</h1>
      </div>

      {/* Filter and Search Controls */}
      <div style={styles.controls}>
        {/* Search */}
        <div style={styles.searchWrapper}>
          <Search size={16} style={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Search our catalog..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        {/* Sort */}
        <div style={styles.sortWrapper}>
          <SlidersHorizontal size={14} style={{ marginRight: '8px', opacity: 0.7 }} />
          <select 
            value={sortOrder} 
            onChange={(e) => setSortOrder(e.target.value)}
            style={styles.sortSelect}
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div style={styles.categoriesContainer}>
        {categories.map((cat) => (
          <button 
            key={cat} 
            onClick={() => setSelectedCategory(cat)}
            style={{
              ...styles.categoryPill,
              backgroundColor: selectedCategory === cat ? 'var(--text-primary)' : 'transparent',
              color: selectedCategory === cat ? 'var(--bg-primary)' : 'var(--text-secondary)',
              borderColor: selectedCategory === cat ? 'var(--text-primary)' : 'var(--border-color)',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div style={styles.grid}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="skeleton" style={{ width: '100%', aspectRatio: '1/1' }} />
              <div className="skeleton" style={{ width: '60%', height: '12px' }} />
              <div className="skeleton" style={{ width: '40%', height: '12px' }} />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyText}>No objects found matching your filters.</p>
          <button 
            onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
            className="btn-secondary"
            style={{ padding: '0.6rem 1.5rem', fontSize: '0.7rem' }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div style={styles.grid}>
          {products.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              setCurrentPage={setCurrentPage}
              setSelectedProductId={setSelectedProductId}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  header: {
    marginBottom: '3rem',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.12em',
    color: 'var(--text-secondary)',
    fontWeight: '500',
    display: 'block',
    marginBottom: '0.5rem',
  },
  title: {
    fontSize: '2.5rem',
    color: 'var(--text-primary)',
  },
  controls: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '2rem',
    marginBottom: '2rem',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '1.5rem',
  },
  searchWrapper: {
    display: 'flex',
    alignItems: 'center',
    borderBottom: '1px solid var(--border-color)',
    width: '300px',
    maxWidth: '100%',
    paddingBottom: '0.25rem',
    transition: 'var(--transition-ease)',
  },
  searchIcon: {
    color: 'var(--text-secondary)',
    marginRight: '0.5rem',
  },
  searchInput: {
    flex: 1,
    fontSize: '0.85rem',
    outline: 'none',
    backgroundColor: 'transparent',
    color: 'var(--text-primary)',
  },
  sortWrapper: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  sortSelect: {
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    color: 'var(--text-primary)',
    fontWeight: '500',
    cursor: 'pointer',
  },
  categoriesContainer: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
    marginBottom: '3rem',
  },
  categoryPill: {
    padding: '0.45rem 1.25rem',
    fontSize: '0.7rem',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    border: '1px solid',
    borderRadius: '20px',
    transition: 'var(--transition-ease)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '3rem 2rem',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem 0',
    color: 'var(--text-secondary)',
  },
  emptyText: {
    fontSize: '0.9rem',
    marginBottom: '1rem',
  },
};

// CSS Injection for dynamic styling transitions
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    .searchWrapperFocus { border-bottom-color: var(--text-primary) !important; }
    @media (max-width: 768px) {
      .container.section-padding div[style*="justifyContent: space-between"] {
        flex-direction: column !important;
        align-items: flex-start !important;
        gap: 1.25rem !important;
      }
      .container.section-padding div[style*="gridTemplateColumns"] {
        grid-template-columns: 1fr !important;
        gap: 2.5rem !important;
      }
      .container.section-padding div[style*="width: 300px"] {
        width: 100% !important;
      }
    }
  `;
  document.head.appendChild(styleEl);
}
