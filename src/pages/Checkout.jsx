import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearCart } from "../redux/cartSlice";
import { useNavigate } from "react-router-dom";
import api from "../api/apiinstance";

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector((state) => state.cart.items);

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: ""
  });

  const [loading, setLoading] = useState(false);

  const totalPrice = cartItems.reduce(
    (total, item) =>
      total + Number(item.price) * item.cartQuantity,
    0
  );

  const handleChange = (e) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value
    });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      navigate("/home");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const orderData = {
        customerName: customer.name,
        phone: customer.phone,
        address: customer.address,
        products: cartItems.map((item) => ({
          productId: item._id,
          quantity: item.cartQuantity
        }))
      };

      const response = await api.post(
        "/orders/save",
        orderData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        alert("Order placed successfully!");

        dispatch(clearCart());
        navigate("/home");
      }
    }
    catch (error) {
      console.log(error);

      alert(
        error.response?.data?.message ||
        "Order placement failed!"
      );
    }
    finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow p-8">

        <h1 className="text-3xl font-bold text-blue-600 mb-6">
          Checkout
        </h1>

        <h2 className="text-xl font-bold mb-4">
          Customer Details
        </h2>

        <form onSubmit={handlePlaceOrder}>

          <input
            type="text"
            name="name"
            placeholder="Customer Name"
            value={customer.name}
            onChange={handleChange}
            required
            className="w-full border p-3 rounded-lg mb-4"
          />

          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={customer.phone}
            onChange={handleChange}
            pattern="[0-9]{10}"
            title="Enter a valid 10 digit phone number"
            required
            className="w-full border p-3 rounded-lg mb-4"
          />

          <textarea
            name="address"
            placeholder="Delivery Address"
            value={customer.address}
            onChange={handleChange}
            required
            className="w-full border p-3 rounded-lg mb-6"
          />

          <h2 className="text-xl font-bold mb-4">
            Order Summary
          </h2>

          {cartItems.map((item) => (
            <div
              key={item._id}
              className="flex justify-between border-b py-3"
            >
              <span>
                {item.pname} × {item.cartQuantity}
              </span>

              <span>
                ₹{Number(item.price) * item.cartQuantity}
              </span>
            </div>
          ))}

          <h2 className="text-2xl font-bold mt-6">
            Total: ₹{totalPrice}
          </h2>

          <button
            type="submit"
            disabled={cartItems.length === 0 || loading}
            className="w-full bg-green-600 text-white py-3 rounded-lg mt-6 hover:bg-green-700 disabled:bg-gray-400"
          >
            {loading ? "Placing Order..." : "Place Order"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/cart")}
            className="w-full bg-gray-500 text-white py-3 rounded-lg mt-3"
          >
            Back to Cart
          </button>

        </form>
      </div>
    </div>
  );
}

export default Checkout;