import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { jwtDecode } from "jwt-decode";

import api from "../api/apiinstance";
import { addToCart } from "../redux/cartSlice";
import { logout } from "../redux/authSlice";

function Home() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [products, setProducts] = useState([]);

  const cartItems = useSelector((state) => state.cart.items);

  const token = localStorage.getItem("token");
  const decodedToken = token ? jwtDecode(token) : null;

  const axiosConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // GET PRODUCTS
  const fetchProducts = async () => {
    try {
      const response = await api.get("/products/view", axiosConfig);
      setProducts(response.data.vproducts);
    } catch (error) {
      console.log(error);

      if (error.response?.status === 404) {
        setProducts([]);
      } else {
        alert(error.response?.data?.message || "Failed to fetch products");
      }
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ADD TO CART
  const handleAddToCart = (product) => {
    dispatch(addToCart(product));
    alert("Product added to cart!");
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    dispatch(logout());
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* NAVBAR */}
      <nav className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-600">
          ShopKart
        </h1>

        <p className="text-sm text-gray-500">
          Welcome, {decodedToken?.username}
        </p>

        <div className="flex items-center gap-4">

          {/* CART BUTTON */}
          <button
            onClick={() => navigate("/cart")}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            🛒 Cart ({cartItems.length})
          </button>

          {/* LOGOUT BUTTON */}
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
          >
            Logout
          </button>

        </div>
      </nav>

      {/* HERO */}
      <section className="bg-blue-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold mb-3">
            Discover Our Products
          </h2>

          <p className="text-blue-100 text-lg">
            Find the best products at the best prices.
          </p>
        </div>
      </section>

      {/* PRODUCTS */}
      <main className="max-w-7xl mx-auto px-6 py-10">

        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          All Products
        </h2>

        {products.length === 0 ? (
          <div className="bg-white rounded-xl p-10 text-center text-gray-500 shadow">
            No products available.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

            {products.map((product) => (
              <div
                key={product._id}
                className="bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden"
              >

                {/* PRODUCT IMAGE */}
                <div className="h-48 bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-400 text-5xl">
                    🛍️
                  </span>
                </div>

                {/* PRODUCT DETAILS */}
                <div className="p-5">

                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    {product.pname}
                  </h3>

                  <p className="text-gray-500 text-sm leading-6 mb-4">
                    ₹{product.price}
                  </p>

                  <div className="flex justify-between items-center">

                    <span className="text-xl font-bold text-green-600">
                      {product.quantity}
                    </span>

                    <button
                      onClick={() => handleAddToCart(product)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                    >
                      Add to Cart
                    </button>

                  </div>
                </div>
              </div>
            ))}

          </div>
        )}
      </main>
    </div>
  );
}

export default Home;