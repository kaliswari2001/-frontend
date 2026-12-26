import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../redux/authSlice";
import api from "../api/apiinstance";

function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    pname: "",
    price: "",
    quantity: "",
    image: "",
  });

  const token = localStorage.getItem("token");

  let decodedToken = null;

  try {
    decodedToken = token ? jwtDecode(token) : null;
  } catch (error) {
    decodedToken = null;
  }

  const axiosConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // RESET FORM
  const resetForm = () => {
    setFormData({
      pname: "",
      price: "",
      quantity: "",
      image: "",
    });
    setEditId(null);
  };

  // GET PRODUCTS
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        "/products/view",
        axiosConfig
      );

      setProducts(response.data.vproducts || []);
    } catch (error) {
      console.log(error);

      if (error.response?.status === 401) {
        alert("Session expired. Please login again.");
        localStorage.removeItem("token");
        dispatch(logout());
        navigate("/");
      } else if (
        error.response?.status === 400 ||
        error.response?.status === 404
      ) {
        setProducts([]);
      } else {
        alert(
          error.response?.data?.message ||
          "Failed to fetch products"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token || !decodedToken) {
      localStorage.removeItem("token");
      dispatch(logout());
      navigate("/");
      return;
    }

    fetchProducts();
  }, []);

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ADD / UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const productData = {
        pname: formData.pname,
        price: Number(formData.price),
        quantity: Number(formData.quantity),
        image: formData.image,
      };

      if (editId) {
        const response = await api.put(
          `/products/update/${editId}`,
          productData,
          axiosConfig
        );

        const updatedProduct =
          response.data.updateproduct ||
          response.data.updatedProduct;

        if (updatedProduct) {
          setProducts((prev) =>
            prev.map((product) =>
              product._id === editId
                ? updatedProduct
                : product
            )
          );
        } else {
          await fetchProducts();
        }

        alert("Product updated successfully");
      } else {
        const response = await api.post(
          "/products/save",
          productData,
          axiosConfig
        );

        const newProduct =
          response.data.addproduct ||
          response.data.newProduct;

        if (newProduct) {
          setProducts((prev) => [...prev, newProduct]);
        } else {
          await fetchProducts();
        }

        alert("Product added successfully");
      }

      resetForm();
    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.message ||
        "Product operation failed"
      );
    }
  };

  // EDIT PRODUCT
  const handleEdit = (product) => {
    setEditId(product._id);

    setFormData({
      pname: product.pname || "",
      price: product.price ?? "",
      quantity: product.quantity ?? "",
      image: product.image || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE PRODUCT
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(
        `/products/remove/${id}`,
        axiosConfig
      );

      setProducts((prev) =>
        prev.filter((product) => product._id !== id)
      );

      alert("Product deleted successfully");
    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.message ||
        "Product deletion failed"
      );
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    dispatch(logout());
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-slate-100">

      {/* NAVBAR */}
      <nav className="bg-gray-900 text-white px-6 py-5 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">

          <div>
            <h1 className="text-2xl font-bold tracking-wide">
              ShopKart Admin
            </h1>

            <p className="text-sm text-gray-300 mt-1">
              Welcome, {decodedToken?.username || "Admin"}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 px-5 py-2 rounded-lg font-semibold transition"
          >
            Logout
          </button>

        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-5 py-10">

        {/* PRODUCT FORM */}
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 mb-10">

          <div className="flex justify-between items-center mb-7">

            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {editId ? "Update Product" : "Add New Product"}
              </h2>

              <p className="text-gray-500 text-sm mt-1">
                Manage your ShopKart products
              </p>
            </div>

            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-red-500 font-semibold hover:text-red-700"
              >
                Cancel Edit
              </button>
            )}

          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Product Name
              </label>

              <input
                type="text"
                name="pname"
                value={formData.pname}
                onChange={handleChange}
                placeholder="Enter product name"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Price (₹)
              </label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Enter price"
                min="1"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Quantity
              </label>

              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                placeholder="Enter quantity"
                min="1"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Product Image URL
              </label>

              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="Paste image URL"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>

            {formData.image && (
              <div className="md:col-span-2">
                <p className="text-sm font-semibold text-gray-700 mb-2">
                  Image Preview
                </p>

                <img
                  src={formData.image}
                  alt="Product preview"
                  className="w-32 h-32 object-cover rounded-xl border"
                />
              </div>
            )}

            <div className="md:col-span-2 flex flex-wrap gap-3">

              <button
                type="submit"
                className="bg-purple-600 hover:bg-purple-700 text-white px-7 py-3 rounded-xl font-semibold transition"
              >
                {editId ? "Update Product" : "Add Product"}
              </button>

              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-7 py-3 rounded-xl font-semibold transition"
                >
                  Cancel
                </button>
              )}

            </div>

          </form>
        </div>

        {/* PRODUCT LIST */}
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">

          <div className="flex flex-wrap justify-between items-center mb-7 gap-3">

            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                All Products
              </h2>

              <p className="text-gray-500 text-sm mt-1">
                Your product collection
              </p>
            </div>

            <span className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-bold">
              {products.length} Products
            </span>

          </div>

          {loading ? (

            <div className="text-center py-12 text-gray-500">
              Loading products...
            </div>

          ) : products.length === 0 ? (

            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <p className="text-5xl mb-4">🛍️</p>

              <h3 className="text-lg font-semibold text-gray-700">
                No Products Available
              </h3>

              <p className="text-gray-500 text-sm mt-2">
                Add your first product using the form above.
              </p>
            </div>

          ) : (

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">

              {products.map((product) => (

                <div
                  key={product._id}
                  className="border border-gray-200 rounded-2xl overflow-hidden hover:shadow-xl transition bg-white"
                >

                  <div className="h-52 bg-gray-100 flex items-center justify-center overflow-hidden">

                    <img
                      src={product.image}
                      alt={product.pname}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />

                  </div>

                  <div className="p-5">

                    <h3 className="text-xl font-bold text-gray-800 mb-3">
                      {product.pname}
                    </h3>

                    <p className="text-2xl font-bold text-green-600 mb-2">
                      ₹{product.price}
                    </p>

                    <p className="text-sm text-gray-500 mb-5">
                      Available Quantity: {product.quantity}
                    </p>

                    <div className="flex gap-3">

                      <button
                        onClick={() => handleEdit(product)}
                        className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2.5 rounded-lg font-semibold transition"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(product._id)}
                        className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-lg font-semibold transition"
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

      </main>

    </div>
  );
}

export default Dashboard;