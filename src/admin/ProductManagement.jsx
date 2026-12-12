
import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  Package
} from 'lucide-react';
import './ProductManagement.css';

const API_URL = 'https://reglogbackendapp.onrender.com/api/products';

const emptyProduct = {
  name: '',
  description: '',
  price: '',
  category: '',
  image: '',
  stock: ''
};

function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('adminToken');

  const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  });

  const loadProducts = async () => {
    if (!token) {
      setMessage('Admin session not found. Please log in again.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: 'GET',
        headers: getHeaders()
      });

      if (!response.ok) {
        throw new Error(`Unable to load products (${response.status})`);
      }

      const data = await response.json();
      setProducts(Array.isArray(data) ? data : []);
      setMessage('');
    } catch (error) {
      setMessage(error.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  };

  const openAddForm = () => {
    setForm(emptyProduct);
    setEditingId(null);
    setShowForm(true);
    setMessage('');
  };

  const openEditForm = (product) => {
    setForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      category: product.category || '',
      image: product.image || '',
      stock: product.stock ?? ''
    });

    setEditingId(product.id);
    setShowForm(true);
    setMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const productData = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category.trim(),
      image: form.image.trim(),
      stock: Number(form.stock)
    };

    if (
      !productData.name ||
      !productData.category ||
      form.price === '' ||
      form.stock === ''
    ) {
      setMessage('Please fill all required fields.');
      return;
    }

    if (
      !Number.isFinite(productData.price) ||
      productData.price < 0 ||
      !Number.isInteger(productData.stock) ||
      productData.stock < 0
    ) {
      setMessage('Enter a valid price and stock quantity.');
      return;
    }

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: getHeaders(),
          body: JSON.stringify(productData)
        }
      );

      if (!response.ok) {
        throw new Error(`Unable to save product (${response.status})`);
      }

      setMessage(editingId ? 'Product updated successfully.' : 'Product added successfully.');
      setShowForm(false);
      setForm(emptyProduct);
      setEditingId(null);
      await loadProducts();
    } catch (error) {
      setMessage(error.message || 'Failed to save product.');
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });

      if (!response.ok) {
        throw new Error(`Unable to delete product (${response.status})`);
      }

      setMessage('Product deleted successfully.');
      await loadProducts();
    } catch (error) {
      setMessage(error.message || 'Failed to delete product.');
    }
  };

  return (
    <div className="pm-container">
      <div className="pm-header">
        <div>
          <h1>Product Management</h1>
          <p>Add, update and manage your store products.</p>
        </div>

        <div className="pm-header-actions">
          <button className="pm-refresh-btn" onClick={loadProducts}>
            <RefreshCw size={17} />
            Refresh
          </button>

          <button className="pm-add-btn" onClick={openAddForm}>
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      {message && (
        <div className="pm-message">
          {message}
        </div>
      )}

      {showForm && (
        <div className="pm-form-card">
          <div className="pm-form-heading">
            <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>

            <button
              type="button"
              className="pm-close-btn"
              onClick={() => {
                setShowForm(false);
                setForm(emptyProduct);
                setEditingId(null);
              }}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="pm-form-grid">
              <div className="pm-field">
                <label>Product Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                />
              </div>

              <div className="pm-field">
                <label>Category *</label>
                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  placeholder="Example: Toys"
                  required
                />
              </div>

              <div className="pm-field">
                <label>Price *</label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="Enter price"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="pm-field">
                <label>Stock Quantity *</label>
                <input
                  type="number"
                  name="stock"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="Enter stock"
                  min="0"
                  step="1"
                  required
                />
              </div>

              <div className="pm-field pm-full-width">
                <label>Image URL</label>
                <input
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="Paste product image URL"
                />
              </div>

              <div className="pm-field pm-full-width">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter product description"
                  rows="4"
                />
              </div>
            </div>

            <div className="pm-form-actions">
              <button
                type="button"
                className="pm-cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button type="submit" className="pm-save-btn">
                {editingId ? 'Update Product' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="pm-stats">
        <div className="pm-stat-card">
          <Package size={25} />
          <div>
            <h3>{products.length}</h3>
            <p>Total Products</p>
          </div>
        </div>
      </div>

      <div className="pm-table-card">
        <h2>All Products</h2>

        {loading ? (
          <p className="pm-empty">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="pm-empty">No products found. Click Add Product to create one.</p>
        ) : (
          <div className="pm-table-wrapper">
            <table className="pm-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td>
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="pm-product-image"
                        />
                      ) : (
                        <div className="pm-no-image">
                          <Package size={22} />
                        </div>
                      )}
                    </td>

                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>₹{Number(product.price).toFixed(2)}</td>
                    <td>{product.stock}</td>

                    <td>
                      <div className="pm-actions">
                        <button
                          className="pm-edit-btn"
                          title="Edit product"
                          onClick={() => openEditForm(product)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="pm-delete-btn"
                          title="Delete product"
                          onClick={() => deleteProduct(product.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductManagement;
