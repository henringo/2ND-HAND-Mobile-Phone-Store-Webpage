import React, { createContext, useState, useContext, useEffect } from "react";
import { getCart } from "../services/services";

const CartContext = createContext();

export const useCart = () => {
  return useContext(CartContext);
};

export const CartProvider = ({ children }) => {
  const [cartItemLength, setCartItemLength] = useState(0);

  const fetchCart = async () => {
    try {
      const cartItems = await getCart();
      setCartItemLength(cartItems.length);
    } catch (error) {
      console.error("Error fetching cart items", error);
    }
  };

  return (
    <CartContext.Provider value={{ cartItemLength, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};
