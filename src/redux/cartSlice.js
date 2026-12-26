import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",

  initialState: {
    items: []
  },

  reducers: {
    addToCart: (state, action) => {
      const existingItem = state.items.find(
        item => item._id === action.payload._id
      );

      if (existingItem) {
        existingItem.cartQuantity += 1;
      } else {
        state.items.push({
          ...action.payload,
          cartQuantity: 1
        });
      }
    },

    increaseQuantity: (state, action) => {
      const item = state.items.find(
        item => item._id === action.payload
      );

      if (item) {
        item.cartQuantity += 1;
      }
    },

    decreaseQuantity: (state, action) => {
      const item = state.items.find(
        item => item._id === action.payload
      );

      if (item && item.cartQuantity > 1) {
        item.cartQuantity -= 1;
      }
    },

    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        item => item._id !== action.payload
      );
    },

    clearCart: (state) => {
      state.items = [];
    }
  }
});

export const {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  clearCart
} = cartSlice.actions;

export default cartSlice.reducer;