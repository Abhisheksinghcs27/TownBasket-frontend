import React, { createContext, useContext, useState, useEffect } from 'react';
import { PRODUCTS } from '../data/dummy';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';

type CartItem = {
  product: any;
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
  addToCart: (product: any) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, change: number) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      cartService.getCart(token).then(res => {
        if (res.data?.items) {
          // Sync items from server (assuming format matches)
          // For now, let's keep local state primary and just use the backend for persistence
        }
      }).catch(err => console.error("Error fetching cart:", err));
    }
  }, [token]);

  const addToCart = async (product: any) => {
    setItems((prev) => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    
    if (token) {
      try {
        await cartService.addToCart(token, {
          productId: product.id || product._id,
          quantity: 1,
          shopId: product.shopId || product.store
        });
      } catch (err) {
        console.error("Failed to add to cart API", err);
      }
    }
  };

  const removeFromCart = async (productId: string) => {
    setItems(prev => prev.filter(item => item.product.id !== productId));
    if (token) {
      try {
        await cartService.removeCartItem(token, productId);
      } catch (err) {
        console.error("Failed to remove from cart API", err);
      }
    }
  };

  const updateQuantity = (productId: string, change: number) => {
    setItems(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + change;
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const clearCart = async () => {
    setItems([]);
    if (token) {
      try {
        await cartService.clearCart(token);
      } catch (err) {
        console.error("Failed to clear cart API", err);
      }
    }
  };

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  
  const subtotal = items.reduce((sum, item) => {
    let price = 0;
    if (typeof item.product.price === 'string') {
      price = parseFloat(item.product.price.replace('$', ''));
    } else {
      price = item.product.price || 0;
    }
    return sum + (price * item.quantity);
  }, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, subtotal }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
