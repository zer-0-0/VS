import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, UserPlus } from 'lucide-react';

export default function Register({ setCurrentPage, redirectTo = 'shop' }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const success = await register(name, email, password);
    setSubmitting(false);
    if (success) {
      setCurrentPage(redirectTo);
    }
  };

  return (
    <div className="container section-padding flex-center animate-fade-in" style={{ minHeight: '75vh' }}>
      <div style={styles.card}>
        <div style={styles.header}>
          <UserPlus size={32} style={{ opacity: 0.8, marginBottom: '1rem' }} />
          <h1 style={styles.title}>Register</h1>
          <p style={styles.subtitle}>Create your profile to start ordering.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required 
              className="form-input" 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
              className="form-input" 
            />
          </div>

          <div className="form-group" style={{ marginBottom: '2.5rem' }}>
            <label className="form-label">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              className="form-input" 
            />
          </div>

          <button 
            type="submit" 
            disabled={submitting} 
            className="btn-primary" 
            style={styles.submitBtn}
          >
            {submitting ? (
              <span className="spinner" style={styles.spinner} />
            ) : (
              <>
                <span>Sign Up</span>
                <ArrowRight size={14} style={{ marginLeft: '8px' }} />
              </>
            )}
          </button>
        </form>

        <div style={styles.footer}>
          <span style={styles.footerText}>Already have an account?</span>
          <button 
            onClick={() => setCurrentPage('login')} 
            style={styles.loginLink}
            className="underline-hover"
          >
            Log In
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    width: '100%',
    maxWidth: '450px',
    padding: '3.5rem 3rem',
    boxShadow: 'var(--shadow-md)',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2rem',
    marginBottom: '0.5rem',
  },
  subtitle: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
  submitBtn: {
    width: '100%',
    height: '48px',
  },
  spinner: {
    width: '18px',
    height: '18px',
    border: '2px solid rgba(250, 249, 246, 0.3)',
    borderTopColor: '#faf9f6',
    borderRadius: '50%',
    animation: 'spin 0.6s linear infinite',
  },
  footer: {
    marginTop: '2.5rem',
    textAlign: 'center',
    display: 'flex',
    justifyContent: 'center',
    gap: '0.5rem',
    fontSize: '0.8rem',
  },
  footerText: {
    color: 'var(--text-secondary)',
  },
  loginLink: {
    color: 'var(--text-primary)',
    fontWeight: '600',
    fontSize: '0.8rem',
  },
};
