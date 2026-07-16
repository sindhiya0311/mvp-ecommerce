import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { cartApi } from '../api/cartApi';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [totals, setTotals] = useState({ subtotal: 0, tax: 0, shipping: 0, couponDiscount: 0, grandTotal: 0 });
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart({ items: [] });
      return;
    }
    setLoading(true);
    try {
      const res = await cartApi.getCart();
      setCart(res.data.cart);
      setTotals(res.data.totals);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (productId, quantity = 1) => {
    try {
      const res = await cartApi.addItem(productId, quantity);
      setCart(res.data.cart);
      setTotals(res.data.totals);
      toast.success('Added to cart');
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  };

  const updateItem = async (itemId, quantity) => {
    const res = await cartApi.updateItem(itemId, quantity);
    setCart(res.data.cart);
    setTotals(res.data.totals);
  };

  const removeItem = async (itemId) => {
    const res = await cartApi.removeItem(itemId);
    setCart(res.data.cart);
    setTotals(res.data.totals);
    toast.success('Removed from cart');
  };

  const applyCoupon = async (code) => {
    const res = await cartApi.applyCoupon(code);
    setCart(res.data.cart);
    setTotals(res.data.totals);
    toast.success(`Coupon ${code.toUpperCase()} applied`);
  };

  const removeCoupon = async () => {
    const res = await cartApi.removeCoupon();
    setCart(res.data.cart);
    setTotals(res.data.totals);
  };

  const clearCart = async () => {
    const res = await cartApi.clearCart();
    setCart(res.data.cart);
    setTotals(res.data.totals);
  };

  const itemCount = cart.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        totals,
        loading,
        itemCount,
        addToCart,
        updateItem,
        removeItem,
        applyCoupon,
        removeCoupon,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
