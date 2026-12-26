import { useDispatch, useSelector } from "react-redux";
import {
  removeFromCart,
  clearCart,
  increaseQuantity,
  decreaseQuantity
} from "../redux/cartSlice";

import { useNavigate } from "react-router-dom";

function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector((state) => state.cart.items);

  const totalPrice = cartItems.reduce(
    (total, item) =>
      total + Number(item.price) * item.cartQuantity,
    0
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-blue-600">
            My Cart
          </h1>

          <button
            onClick={() => navigate("/home")}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Continue Shopping
          </button>
        </div>

        {/* EMPTY CART */}
        {cartItems.length === 0 ? (
          <div className="bg-white p-10 rounded-xl text-center shadow">
            <p className="text-gray-500 mb-4">
              Your cart is empty.
            </p>

            <button
              onClick={() => navigate("/home")}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg"
            >
              Shop Now
            </button>
          </div>
        ) : (
          <>
            {/* CART PRODUCTS */}
            {cartItems.map((item) => (
              <div
                key={item._id}
                className="bg-white p-5 rounded-xl shadow mb-4 flex flex-wrap justify-between items-center gap-4"
              >

                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    {item.pname}
                  </h2>

                  <p className="text-green-600 font-bold">
                    ₹{item.price}
                  </p>
                </div>

                {/* QUANTITY */}
                <div className="flex items-center gap-3">

                  <button
                    onClick={() =>
                      dispatch(decreaseQuantity(item._id))
                    }
                    className="bg-gray-300 px-3 py-1 rounded"
                  >
                    −
                  </button>

                  <span className="font-bold">
                    {item.cartQuantity}
                  </span>

                  <button
                    onClick={() =>
                      dispatch(increaseQuantity(item._id))
                    }
                    className="bg-gray-300 px-3 py-1 rounded"
                  >
                    +
                  </button>

                </div>

                {/* SUBTOTAL */}
                <p className="font-bold">
                  Subtotal: ₹
                  {Number(item.price) * item.cartQuantity}
                </p>

                {/* REMOVE */}
                <button
                  onClick={() =>
                    dispatch(removeFromCart(item._id))
                  }
                  className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                >
                  Remove
                </button>

              </div>
            ))}

            {/* TOTAL */}
            <div className="bg-white p-6 rounded-xl shadow mt-6">

              <h2 className="text-2xl font-bold text-gray-800">
                Total Price: ₹{totalPrice}
              </h2>

              {/* CHECKOUT */}
              <button
                onClick={() => navigate("/checkout")}
                className="w-full bg-green-600 text-white px-5 py-3 rounded-lg mt-4 hover:bg-green-700"
              >
                Proceed to Checkout
              </button>

              {/* CLEAR CART */}
              <button
                onClick={() => dispatch(clearCart())}
                className="w-full bg-red-600 text-white px-5 py-3 rounded-lg mt-3 hover:bg-red-700"
              >
                Clear Cart
              </button>

            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default Cart;