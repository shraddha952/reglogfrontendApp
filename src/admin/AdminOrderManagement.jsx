
import { useEffect, useState } from 'react';
import {
  RefreshCw,
  Package,
  Eye,
  X,
  Search
} from 'lucide-react';
import './AdminOrderManagement.css';

const API_URL = 'https://reglogbackendapp.onrender.com/api/orders/admin';

const STATUSES = [
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled'
];

function AdminOrderManagement() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('adminToken');

  const loadOrders = async () => {
    if (!token) {
      setMessage('Admin session expired. Please login again.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/all`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to load orders (${response.status})`);
      }

      const data = await response.json();
      setOrders(Array.isArray(data) ? data : []);
      setMessage('');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    const result = orders.filter(order => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        String(order.orderId || order.id).toLowerCase().includes(searchText) ||
        (order.customerName || '').toLowerCase().includes(searchText) ||
        (order.email || '').toLowerCase().includes(searchText) ||
        (order.phone || '').includes(search);

      const matchesStatus =
        statusFilter === 'All' ||
        order.orderStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });

    setFilteredOrders(result);
  }, [orders, search, statusFilter]);

  const updateStatus = async (order, newStatus) => {
    if (newStatus === order.orderStatus) return;

    if (
      !window.confirm(
        `Change order ${order.orderId || order.id} to ${newStatus}?`
      )
    ) return;

    try {
      const response = await fetch(
        `${API_URL}/${order.id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status: newStatus })
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          typeof data === 'string'
            ? data
            : 'Unable to update order status.'
        );
      }

      setOrders(previous =>
        previous.map(item =>
          item.id === order.id
            ? { ...item, ...data }
            : item
        )
      );

      if (selectedOrder?.id === order.id) {
        setSelectedOrder(previous => ({ ...previous, ...data }));
      }

      setMessage('Order status updated successfully.');
    } catch (error) {
      setMessage(error.message);
      await loadOrders();
    }
  };

  const formatDate = date => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const money = amount =>
    `₹${Number(amount || 0).toFixed(2)}`;

  return (
    <div className="aom-container">

      <div className="aom-header">
        <div>
          <h1>Order Management</h1>
          <p>View and manage all customer orders.</p>
        </div>

        <button
          className="aom-refresh"
          onClick={loadOrders}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {message && (
        <div className="aom-message">
          {message}
          <button onClick={() => setMessage('')}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="aom-stats">
        <div className="aom-stat">
          <Package size={24} />
          <div>
            <h2>{orders.length}</h2>
            <p>Total Orders</p>
          </div>
        </div>

        <div className="aom-stat">
          <div>
            <h2>{orders.filter(o => o.orderStatus === 'Confirmed').length}</h2>
            <p>Confirmed</p>
          </div>
        </div>

        <div className="aom-stat">
          <div>
            <h2>{orders.filter(o => o.orderStatus === 'Processing').length}</h2>
            <p>Processing</p>
          </div>
        </div>

        <div className="aom-stat">
          <div>
            <h2>{orders.filter(o => o.orderStatus === 'Shipped').length}</h2>
            <p>Shipped</p>
          </div>
        </div>

        <div className="aom-stat">
          <div>
            <h2>{orders.filter(o => o.orderStatus === 'Delivered').length}</h2>
            <p>Delivered</p>
          </div>
        </div>
      </div>

      <div className="aom-toolbar">
        <div className="aom-search">
          <Search size={18} />
          <input
            placeholder="Search order, customer, email or phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="All">All Orders</option>
          {STATUSES.map(status => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div className="aom-table-card">
        <h2>All Customer Orders</h2>

        {loading ? (
          <p className="aom-empty">Loading orders...</p>
        ) : filteredOrders.length === 0 ? (
          <p className="aom-empty">No orders found.</p>
        ) : (
          <div className="aom-table-wrapper">
            <table className="aom-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Products</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map(order => (
                  <tr key={order.id}>
                    <td>LW{order.id}</td>
                    <td>
                      <strong>{order.customerName}</strong>
                      <small>{order.email}</small>
                    </td>
                    <td>{formatDate(order.orderDate)}</td>
                    <td>{order.items?.length || 0} items</td>
                    <td>{money(order.total)}</td>
                    <td>
                      {order.paymentMethod || order.payment || 'N/A'}
                    </td>
                    <td>
                      <span
                        className={`aom-status ${String(
                          order.orderStatus || order.status || ''
                        ).toLowerCase()}`}
                      >
                        {order.orderStatus || order.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="aom-view-btn"
                        onClick={() => setSelectedOrder(order)}
                        title="View order"
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div
          className="aom-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="aom-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="aom-modal-header">
              <div>
                <h2>Order LW{selectedOrder.id}</h2>
                <p>{formatDate(selectedOrder.orderDate)}</p>
              </div>

              <button onClick={() => setSelectedOrder(null)}>
                <X size={22} />
              </button>
            </div>

            <div className="aom-details">
              <h3>Customer Details</h3>
              <p><strong>Name:</strong> {selectedOrder.customerName}</p>
              <p><strong>Email:</strong> {selectedOrder.email}</p>
              <p><strong>Phone:</strong> {selectedOrder.phone}</p>
              <p>
                <strong>Address:</strong>{' '}
                {[
                  selectedOrder.address,
                  selectedOrder.city,
                  selectedOrder.pincode
                ].filter(Boolean).join(', ')}
              </p>
            </div>

            <div className="aom-details">
              <h3>Ordered Products</h3>

              {(selectedOrder.items || []).map((item, index) => (
                <div className="aom-product" key={index}>
                  {item.image ? (
                    <img src={item.image} alt={item.name} />
                  ) : (
                    <div className="aom-product-placeholder">
                      <Package size={22} />
                    </div>
                  )}

                  <div className="aom-product-info">
                    <strong>{item.name}</strong>
                    <p>Quantity: {item.quantity}</p>
                    <p>Price: {money(item.price)}</p>
                  </div>

                  <strong>
                    {money(Number(item.price) * Number(item.quantity))}
                  </strong>
                </div>
              ))}
            </div>

            <div className="aom-payment">
              <p>
                <strong>Payment Method:</strong>{' '}
                {selectedOrder.paymentMethod || 'N/A'}
              </p>
              <p>
                <strong>Payment Status:</strong>{' '}
                {selectedOrder.paymentStatus || 'N/A'}
              </p>
              <h3>Total: {money(selectedOrder.total)}</h3>
            </div>

            <div className="aom-update">
              <label>Update Order Status</label>

              <select
                value={selectedOrder.orderStatus || ''}
                disabled={
                  ['Cancelled', 'Delivered'].includes(
                    selectedOrder.orderStatus
                  )
                }
                onChange={e =>
                  updateStatus(selectedOrder, e.target.value)
                }
              >
                {STATUSES.map(status => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <button
              className="aom-close-modal"
              onClick={() => setSelectedOrder(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminOrderManagement;
