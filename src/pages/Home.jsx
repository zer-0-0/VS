import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { ArrowRight, Mail } from 'lucide-react';

export default function Home({ setCurrentPage, setSelectedProductId }) {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    fetch('/api/products?featured=true')
      .then((res) => res.json())
      .then((data) => {
        setFeaturedProducts(data.slice(0, 3)); // show top 3
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching featured products:', err);
        setLoading(false);
      });
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <div className="animate-fade-in" style={styles.container}>
      {/* Hero Section */}
      <section style={styles.hero}>
        <div style={styles.heroOverlay} />
        <div style={styles.heroContent} className="animate-fade-in-up">
          <p style={styles.heroSubtitle}>Collection 2026</p>
          <h1 style={styles.heroTitle}>Objects of Quiet Purpose</h1>
          <p style={styles.heroText}>
            A curated collection of minimalist living objects. Handcrafted materials, refined geometry, and everlasting details.
          </p>
          <button 
            onClick={() => setCurrentPage('shop')} 
            className="btn-primary" 
            style={styles.heroBtn}
          >
            <span>Explore Catalog</span>
            <ArrowRight size={14} style={{ marginLeft: '8px' }} />
          </button>
        </div>
      </section>

      {/* Featured Section */}
      <section className="section-padding container">
        <div className="flex-between" style={styles.sectionHeader}>
          <div>
            <span style={styles.sectionSubtitle}>Selected Objects</span>
            <h2 style={styles.sectionTitle}>Featured Items</h2>
          </div>
          <button 
            onClick={() => setCurrentPage('shop')} 
            className="underline-hover" 
            style={styles.viewAllBtn}
          >
            View All Products
          </button>
        </div>

        {loading ? (
          <div style={styles.grid}>
            {[1, 2, 3].map((n) => (
              <div key={n} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="skeleton" style={{ width: '100%', aspectRatio: '1/1' }} />
                <div className="skeleton" style={{ width: '60%', height: '12px' }} />
                <div className="skeleton" style={{ width: '40%', height: '12px' }} />
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.grid}>
            {featuredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                setCurrentPage={setCurrentPage}
                setSelectedProductId={setSelectedProductId}
              />
            ))}
          </div>
        )}
      </section>

      {/* Philosophy / Editorial Section */}
      <section style={styles.philosophySection}>
        <div className="container" style={styles.philosophyContainer}>
          <div style={styles.philosophyTextCol}>
            <span style={styles.sectionSubtitle}>Our Philosophy</span>
            <h2 style={styles.philosophyTitle}>Designed for Slow Living</h2>
            <p style={styles.philosophyBody}>
              We believe in owning fewer things of better quality. Each piece in our catalogue is chosen for its organic texture, durability, and functional clarity. In a world full of noise, we seek to create small spaces of calm.
            </p>
            <p style={styles.philosophyBody}>
              From solid-turned timber to mouth-blown glass, our items carry the marks of their makers—honoring traditional craftsmanship inside the modern home.
            </p>
          </div>
          <div style={styles.philosophyImgCol}>
            <div style={styles.philosophyImgWrapper}>
              <img 
                src="/images/ceramic-vase.png" 
                alt="Minimalist design philosophy" 
                style={styles.philosophyImg} 
              />
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="section-padding" style={styles.newsletterBg}>
        <div className="container flex-center" style={{ flexDirection: 'column', textAlign: 'center' }}>
          <Mail size={32} style={styles.newsletterIcon} />
          <h2 style={styles.newsletterTitle}>Stay Connected</h2>
          <p style={styles.newsletterText}>
            Subscribe to receive editorial letters, product releases, and private access codes.
          </p>

          {subscribed ? (
            <div style={styles.successMessage} className="animate-fade-in">
              Thank you. You have been added to our private mailing list.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} style={styles.form}>
              <div style={styles.inputContainer}>
                <input 
                  type="email" 
                  placeholder="Enter your email address" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={styles.newsletterInput}
                />
                <button type="submit" style={styles.subscribeBtn} aria-label="Subscribe">
                  <ArrowRight size={18} />
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

const styles = {
  container: {
    width: '100%',
  },
  hero: {
    height: '80vh',
    minHeight: '500px',
    backgroundColor: '#eae7e0',
    backgroundImage: 'url("/images/oak-chair.png")',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(28, 27, 24, 0.25)', // Subtle darkening overlay
  },
  heroContent: {
    position: 'relative',
    zIndex: 10,
    color: '#faf9f6',
    maxWidth: '550px',
    padding: '0 4rem',
  },
  heroSubtitle: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.15em',
    fontWeight: '500',
    marginBottom: '1rem',
  },
  heroTitle: {
    fontSize: '3.5rem',
    fontFamily: 'var(--font-serif)',
    fontWeight: '400',
    lineHeight: 1.15,
    marginBottom: '1.5rem',
  },
  heroText: {
    fontSize: '0.95rem',
    lineHeight: 1.6,
    marginBottom: '2rem',
    opacity: 0.9,
  },
  heroBtn: {
    display: 'inline-flex',
    alignItems: 'center',
  },
  sectionHeader: {
    marginBottom: '3rem',
    alignItems: 'flex-end',
  },
  sectionSubtitle: {
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    color: 'var(--text-secondary)',
    fontWeight: '500',
    display: 'block',
    marginBottom: '0.5rem',
  },
  sectionTitle: {
    fontSize: '2rem',
    color: 'var(--text-primary)',
  },
  viewAllBtn: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '2.5rem 2rem',
  },
  philosophySection: {
    backgroundColor: 'var(--bg-secondary)',
    padding: '6rem 0',
    borderTop: '1px solid var(--border-color)',
    borderBottom: '1px solid var(--border-color)',
  },
  philosophyContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '4rem',
    alignItems: 'center',
  },
  philosophyTextCol: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  philosophyTitle: {
    fontSize: '2.25rem',
    marginBottom: '2rem',
    color: 'var(--text-primary)',
  },
  philosophyBody: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.7,
    marginBottom: '1.5rem',
  },
  philosophyImgCol: {
    display: 'flex',
    justifyContent: 'center',
  },
  philosophyImgWrapper: {
    width: '100%',
    maxWidth: '400px',
    aspectRatio: '1/1.2',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-primary)',
    overflow: 'hidden',
  },
  philosophyImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    opacity: 0.95,
  },
  newsletterBg: {
    backgroundColor: 'var(--bg-primary)',
  },
  newsletterIcon: {
    color: 'var(--text-primary)',
    marginBottom: '1.5rem',
    opacity: 0.7,
  },
  newsletterTitle: {
    fontSize: '2rem',
    marginBottom: '1rem',
    color: 'var(--text-primary)',
  },
  newsletterText: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    maxWidth: '450px',
    marginBottom: '2.5rem',
  },
  successMessage: {
    padding: '1rem 2rem',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    fontSize: '0.85rem',
    color: 'var(--success)',
    fontWeight: '500',
  },
  form: {
    width: '100%',
    maxWidth: '450px',
  },
  inputContainer: {
    display: 'flex',
    borderBottom: '1px solid var(--text-primary)',
    paddingBottom: '0.5rem',
  },
  newsletterInput: {
    flex: 1,
    padding: '0.5rem 0',
    fontSize: '0.9rem',
    backgroundColor: 'transparent',
    color: 'var(--text-primary)',
    outline: 'none',
  },
  subscribeBtn: {
    color: 'var(--text-primary)',
    padding: '0 0.5rem',
    display: 'flex',
    alignItems: 'center',
    transition: 'var(--transition-ease)',
  },
};

// Injection of responsive styling
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    @media (max-width: 768px) {
      .animate-fade-in h1 { font-size: 2.25rem !important; }
      .animate-fade-in section { padding: 3rem 0 !important; }
      .animate-fade-in .animate-fade-in-up { padding: 0 1.5rem !important; }
      .animate-fade-in div[style*="gridTemplateColumns"] {
        grid-template-columns: 1fr !important;
        gap: 2rem !important;
      }
      .animate-fade-in div[style*="philosophyContainer"] {
        grid-template-columns: 1fr !important;
        gap: 2rem !important;
      }
    }
  `;
  document.head.appendChild(styleEl);
}
