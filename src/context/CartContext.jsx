import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [popIndicator, setPopIndicator] = useState(false);
  const { token, showToast } = useAuth();

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('aura_cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error parsing cart items:', error);
      }
    }
  }, []);

  // Save cart to localStorage on changes
  useEffect(() => {
    localStorage.setItem('aura_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const toggleCart = () => setIsCartOpen(!isCartOpen);
  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const addToCart = (product, quantity = 1) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.productId === product.id);

      if (existingItem) {
        const newQty = existingItem.quantity + quantity;
        if (newQty > product.stock) {
          showToast(`Cannot add more. Limit is ${product.stock} items in stock.`, 'warning');
          return prevItems;
        }
        showToast(`Updated ${product.name} quantity in cart.`, 'success');
        return prevItems.map(item =>
          item.productId === product.id
            ? { ...item, quantity: newQty }
            : item
        );
      }

      if (quantity > product.stock) {
        showToast(`Cannot add. Only ${product.stock} items in stock.`, 'warning');
        return prevItems;
      }

      showToast(`Added ${product.name} to cart.`, 'success');
      return [
        ...prevItems,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: quantity,
          image: product.image,
          stock: product.stock // Track current stock limit
        }
      ];
    });

    // Trigger pop micro-animation on navbar cart indicator
    setPopIndicator(true);
    setTimeout(() => setPopIndicator(false), 300);
  };

  const removeFromCart = (productId) => {
    setCartItems(prevItems => prevItems.filter(item => item.productId !== productId));
    showToast('Item removed from cart.', 'info');
  };

  const updateQuantity = (productId, quantity, maxStock) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    if (quantity > maxStock) {
      showToast(`Cannot increase. Stock limit is ${maxStock}.`, 'warning');
      return;
    }
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.productId === productId
          ? { ...item, quantity: parseInt(quantity, 10) }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('aura_cart');
  };

  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCost = cartSubtotal > 150 || cartSubtotal === 0 ? 0 : 15; // Free shipping above $150
  const cartTotal = cartSubtotal + shippingCost;
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const placeOrder = async (shippingAddress) => {
    if (!token) {
      showToast('Please login to place an order.', 'warning');
      return { success: false, error: 'Login required' };
    }

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: cartItems,
          subtotal: cartSubtotal,
          shipping: shippingCost,
          total: cartTotal,
          shippingAddress
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to place order');
      }

      clearCart();
      showToast('Order placed successfully!', 'success');
      return { success: true, order: data };
    } catch (error) {
      showToast(error.message, 'error');
      return { success: false, error: error.message };
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartOpen,
        popIndicator,
        toggleCart,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        placeOrder,
        cartSubtotal,
        shippingCost,
        cartTotal,
        cartCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
