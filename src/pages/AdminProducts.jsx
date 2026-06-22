import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X, AlertTriangle } from 'lucide-react';

export default function AdminProducts({ token }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useAuth();
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    category: 'Furniture',
    image: '/images/oak-chair.png',
    stock: '',
    featured: false
  });

  // Inline edit and status states
  const [editingPriceId, setEditingPriceId] = useState(null);
  const [tempPrice, setTempPrice] = useState('');
  const [flashingProductId, setFlashingProductId] = useState(null);

  const fetchProducts = () => {
    setLoading(true);
    // Request adminView so we fetch all items, active and inactive
    fetch('/api/products', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching admin products:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleToggleActive = async (product) => {
    const newActiveState = product.active !== false ? false : true;
    
    // Optimistic update for instant snappy UI change
    setProducts(prevProducts =>
      prevProducts.map(p =>
        p.id === product.id ? { ...p, active: newActiveState } : p
      )
    );

    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ active: newActiveState })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update visibility');
      }
      showToast(
        newActiveState 
          ? `"${product.name}" is now on display for shoppers.` 
          : `"${product.name}" is now hidden from shoppers.`,
        'success'
      );
      fetchProducts();
    } catch (error) {
      showToast(error.message, 'error');
      fetchProducts();
    }
  };

  const handlePriceClick = (product) => {
    setEditingPriceId(product.id);
    setTempPrice(product.price.toString());
  };

  const handlePriceSave = async (product) => {
    const numericPrice = parseFloat(tempPrice);
    if (isNaN(numericPrice) || numericPrice < 0) {
      showToast('Please enter a valid positive price.', 'error');
      setEditingPriceId(null);
      return;
    }

    if (numericPrice === product.price) {
      setEditingPriceId(null);
      return;
    }

    setEditingPriceId(null);

    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ price: numericPrice })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update price');
      }

      showToast(`Updated price of "${product.name}" to $${numericPrice.toFixed(2)}.`, 'success');
      
      setFlashingProductId(product.id);
      setTimeout(() => {
        setFlashingProductId(null);
      }, 1000);

      fetchProducts();
    } catch (error) {
      showToast(error.message, 'error');
      fetchProducts();
    }
  };

  const handlePriceKeyDown = (e, product) => {
    if (e.key === 'Enter') {
      handlePriceSave(product);
    } else if (e.key === 'Escape') {
      setEditingPriceId(null);
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      price: '',
      description: '',
      category: 'Furniture',
      image: '/images/oak-chair.png', // Default seeded path
      stock: '',
      featured: false
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      description: product.description,
      category: product.category,
      image: product.image,
      stock: product.stock,
      featured: product.featured
    });
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
    const method = editingProduct ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Operation failed');
      }

      showToast(
        editingProduct ? 'Product updated successfully.' : 'Product created successfully.',
        'success'
      );
      setIsModalOpen(false);
      fetchProducts();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Deletion failed');
      }
      showToast('Product successfully deleted.', 'success');
      fetchProducts();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  return (
    <div>
      <div className="flex-between" style={styles.header}>
        <div>
          <h2 style={styles.tabTitle}>Manage Products</h2>
          <p style={styles.tabSubtitle}>Add, edit, or delete items from the store catalog.</p>
        </div>
        <button onClick={openAddModal} className="btn-primary" style={styles.addBtn}>
          <Plus size={16} style={{ marginRight: '6px' }} />
          <span>Add Product</span>
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '2rem' }}>
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="skeleton" style={{ height: '60px', width: '100%' }} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div style={styles.emptyState}>
          <p>No products found in catalog.</p>
        </div>
      ) : (
        <div style={styles.tableWrapper}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Inventory</th>
                <th>Featured</th>
                <th>On Display</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr 
                  key={product.id}
                  className={product.active === false ? 'inactive-row' : ''}
                  style={{ transition: 'opacity 0.4s ease' }}
                >
                  <td>
                    <div style={styles.productCell}>
                      <img src={product.image} alt={product.name} style={styles.tableThumb} />
                      <div>
                        <span style={styles.productName}>{product.name}</span>
                        <span style={styles.productId}>ID: {product.id}</span>
                      </div>
                    </div>
                  </td>
                  <td>{product.category}</td>
                  <td 
                    className={flashingProductId === product.id ? 'price-flash' : ''}
                    style={{ transition: 'background-color 0.4s ease' }}
                  >
                    {editingPriceId === product.id ? (
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={tempPrice}
                        onChange={(e) => setTempPrice(e.target.value)}
                        onBlur={() => handlePriceSave(product)}
                        onKeyDown={(e) => handlePriceKeyDown(e, product)}
                        autoFocus
                        style={styles.inlinePriceInput}
                      />
                    ) : (
                      <div 
                        onClick={() => handlePriceClick(product)} 
                        style={styles.priceClickable}
                        className="priceClickable"
                        title="Click to edit price"
                      >
                        ${product.price.toFixed(2)}
                      </div>
                    )}
                  </td>
                  <td>
                    <span style={{
                      fontWeight: '600',
                      color: product.stock < 5 ? 'var(--error)' : 'var(--text-primary)'
                    }}>
                      {product.stock} units
                    </span>
                    {product.stock < 5 && (
                      <AlertTriangle size={12} style={{ color: 'var(--error)', marginLeft: '4px', display: 'inline' }} />
                    )}
                  </td>
                  <td>{product.featured ? 'Yes' : 'No'}</td>
                  <td>
                    <label className="switch">
                      <input 
                        type="checkbox" 
                        checked={product.active !== false} 
                        onChange={() => handleToggleActive(product)}
                      />
                      <span className="slider"></span>
                    </label>
                  </td>
                  <td>
                    <div style={styles.actionsCell}>
                      <button 
                        onClick={() => openEditModal(product)} 
                        style={styles.editBtn} 
                        title="Edit product"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => handleDeleteProduct(product.id, product.name)} 
                        style={styles.deleteBtn} 
                        title="Delete product"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Product Modal Overlay */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={styles.modalContent}>
            <button onClick={() => setIsModalOpen(false)} style={styles.modalClose}>
              <X size={20} />
            </button>
            <h3 style={styles.modalTitle}>
              {editingProduct ? 'Edit Catalog Object' : 'Create Catalog Object'}
            </h3>
            
            <form onSubmit={handleFormSubmit} style={styles.modalForm}>
              <div className="form-group">
                <label className="form-label">Product Name</label>
                <input 
                  type="text" 
                  name="name" 
                  value={formData.name} 
                  onChange={handleInputChange} 
                  required 
                  className="form-input" 
                />
              </div>

              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Category</label>
                  <select 
                    name="category" 
                    value={formData.category} 
                    onChange={handleInputChange}
                    style={styles.modalSelect}
                  >
                    <option value="Furniture">Furniture</option>
                    <option value="Ceramics">Ceramics</option>
                    <option value="Lighting">Lighting</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Textiles">Textiles</option>
                    <option value="Kitchenware">Kitchenware</option>
                  </select>
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Price ($)</label>
                  <input 
                    type="number" 
                    name="price" 
                    step="0.01"
                    min="0"
                    value={formData.price} 
                    onChange={handleInputChange} 
                    required 
                    className="form-input" 
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Stock Level</label>
                  <input 
                    type="number" 
                    name="stock" 
                    min="0"
                    value={formData.stock} 
                    onChange={handleInputChange} 
                    required 
                    className="form-input" 
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Image Path</label>
                <select 
                  name="image" 
                  value={formData.image} 
                  onChange={handleInputChange}
                  style={styles.modalSelect}
                >
                  <option value="/images/oak-chair.png">Oak Lounge Chair (Pre-set)</option>
                  <option value="/images/ceramic-vase.png">Ceramic Vase (Pre-set)</option>
                  <option value="/images/brass-lamp.png">Brass Lamp (Pre-set)</option>
                  <option value="/images/desk-organizer.png">Desk Organizer (Pre-set)</option>
                  <option value="/images/linen-throw.png">Linen Throw (Pre-set)</option>
                  <option value="/images/glass-carafe.png">Glass Carafe (Pre-set)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Detailed Description</label>
                <textarea 
                  name="description" 
                  value={formData.description} 
                  onChange={handleInputChange} 
                  required 
                  rows="3" 
                  className="form-input" 
                  style={styles.textarea}
                />
              </div>

              <div style={styles.checkboxRow}>
                <input 
                  type="checkbox" 
                  id="featured"
                  name="featured" 
                  checked={formData.featured} 
                  onChange={handleInputChange} 
                  style={styles.checkbox}
                />
                <label htmlFor="featured" style={styles.checkboxLabel}>
                  Display as Featured Product on Homepage
                </label>
              </div>

              <button type="submit" className="btn-primary" style={styles.submitBtn}>
                <span>Save Changes</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  header: {
    marginBottom: '2.5rem',
    alignItems: 'flex-end',
  },
  tabTitle: {
    fontSize: '1.5rem',
    color: 'var(--text-primary)',
  },
  tabSubtitle: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  addBtn: {
    padding: '0.6rem 1.5rem',
    fontSize: '0.7rem',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  productCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  tableThumb: {
    width: '40px',
    height: '40px',
    objectFit: 'cover',
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
  },
  productName: {
    display: 'block',
    fontSize: '0.85rem',
    fontWeight: '500',
  },
  productId: {
    display: 'block',
    fontSize: '0.7rem',
    color: 'var(--text-secondary)',
  },
  actionsCell: {
    display: 'flex',
    gap: '0.75rem',
  },
  editBtn: {
    color: 'var(--text-secondary)',
    opacity: 0.7,
    transition: 'var(--transition-ease)',
  },
  deleteBtn: {
    color: 'var(--text-tertiary)',
    transition: 'var(--transition-ease)',
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem 0',
    color: 'var(--text-secondary)',
  },
  modalContent: {
    maxWidth: '550px',
  },
  modalTitle: {
    fontSize: '1.25rem',
    marginBottom: '2rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  modalForm: {
    display: 'flex',
    flexDirection: 'column',
  },
  formRow: {
    display: 'flex',
    gap: '1rem',
  },
  modalSelect: {
    width: '100%',
    padding: '0.85rem 0',
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'transparent',
    color: 'var(--text-primary)',
    outline: 'none',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
  textarea: {
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '2.5rem',
  },
  checkbox: {
    width: '14px',
    height: '14px',
    cursor: 'pointer',
    accentColor: 'var(--text-primary)',
  },
  checkboxLabel: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
  },
  submitBtn: {
    width: '100%',
    height: '46px',
  },
  inlinePriceInput: {
    width: '80px',
    borderBottom: '1px solid var(--text-primary)',
    padding: '2px 4px',
    fontSize: '0.85rem',
    outline: 'none',
    backgroundColor: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
  },
  priceClickable: {
    cursor: 'pointer',
    display: 'inline-block',
    borderBottom: '1px dotted transparent',
    paddingBottom: '2px',
    transition: 'var(--transition-ease)',
  },
};

// CSS hover injections
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    .editBtn:hover { color: var(--text-primary) !important; opacity: 1 !important; }
    .deleteBtn:hover { color: var(--error) !important; }
    .priceClickable:hover {
      border-bottom-color: var(--text-secondary) !important;
      color: var(--text-primary) !important;
    }
  `;
  document.head.appendChild(styleEl);
}
