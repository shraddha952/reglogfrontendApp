
import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ShoppingBag,
  CalendarDays,
  CheckCircle,
  XCircle,
  Package,
  Truck,
  Home,
  MapPin
} from 'lucide-react';

import './MyOrder.css';

function MyOrders({ onBack }) {

  const [orderList, setOrderList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const API_URL = 'https://reglogbackendapp.onrender.com/api/orders';

  // Fetch logged-in user's orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');

      if (!token) {
        setError('Please login to view your orders.');
        return;
      }

      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Unable to fetch orders.');
      }

      const data = await response.json();

      setOrderList(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load orders when component opens
  useEffect(() => {
    fetchOrders();
  }, []);

  // Cancel order
  const handleCancelOrder = async (orderId) => {

    const confirmCancel = window.confirm(
      'Are you sure you want to cancel this order?'
    );

    if (!confirmCancel) return;

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('Please login again.');
      }

      const response = await fetch(
        `${API_URL}/${orderId}/cancel`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || 'Failed to cancel order.');
      }

      await fetchOrders();

      alert('Order cancelled successfully!');

    } catch (err) {
      alert(err.message);
    }
  };

  const trackingSteps = [
    { label: 'Order Placed', icon: ShoppingBag },
    { label: 'Shipped', icon: Package },
    { label: 'Out for Delivery', icon: Truck },
    { label: 'Delivered', icon: Home }
  ];

  const getTrackingProgress = (status) => {
    const progress = {
      Confirmed: 0,
      Shipped: 1,
      'Out for Delivery': 2,
      Delivered: 3
    };

    return progress[status] ?? 0;
  };

  return (
    <div className="my-orders-page">

      <header className="my-orders-header">
        <h2>🧸 Little Wonders</h2>

        <button onClick={onBack}>
          <ArrowLeft size={17} />
          Back to Home
        </button>
      </header>

      <main className="my-orders-container">

        <h1>My Orders 📦</h1>
        <p>Here are all your purchases!</p>

        {loading ? (

          <div className="empty-orders">
            <p>Loading your orders...</p>
          </div>

        ) : error ? (

          <div className="empty-orders">
            <p>{error}</p>
            <button onClick={fetchOrders}>
              Try Again
            </button>
          </div>

        ) : orderList.length === 0 ? (

          <div className="empty-orders">
            <ShoppingBag size={55} />
            <h2>No orders yet!</h2>
            <p>Your purchased toys will appear here.</p>
            <button onClick={onBack}>
              Start Shopping
            </button>
          </div>

        ) : (

          orderList.map(order => {

            const status = order.status || 'Confirmed';
            const isCancelled = status === 'Cancelled';
            const progress = getTrackingProgress(status);

            return (

              <div className="order-card" key={order.id}>

                {/* Order Header */}

                <div className="order-header">

                  <div>
                    <h3>Order #{order.orderId}</h3>

                    <p>
                      <CalendarDays size={15} />
                      {order.orderDate}
                    </p>
                  </div>

                  <span
                    className={`order-status ${
                      isCancelled ? 'cancelled' : ''
                    }`}
                  >
                    {isCancelled ? (
                      <XCircle size={16} />
                    ) : (
                      <CheckCircle size={16} />
                    )}

                    {status}
                  </span>

                </div>

                {/* Ordered Products */}

                <div className="ordered-products">

                  {(order.items || []).map((item, index) => (

                    <div
                      className="ordered-product"
                      key={`${item.id || index}-${index}`}
                    >

                      <img
                        src={item.image}
                        alt={item.name}
                      />

                      <div className="ordered-product-info">

                        <h4>{item.name}</h4>

                        <p>
                          Quantity: {item.quantity || 1}
                        </p>

                        <strong>
                          ₹{Number(item.price) * (item.quantity || 1)}
                        </strong>

                      </div>

                    </div>

                  ))}

                </div>

                {/* Order Tracking */}

                <div className="order-tracking">

                  <h4>
                    <MapPin size={17} />
                    Order Tracking
                  </h4>

                  {isCancelled ? (

                    <div className="tracking-step cancelled">
                      <div className="tracking-icon">
                        <XCircle size={20} />
                      </div>

                      <strong>Order Cancelled</strong>
                      <p>This order has been cancelled.</p>
                    </div>

                  ) : (

                    <div className="tracking-steps">

                      {trackingSteps.map((step, index) => {

                        const StepIcon = step.icon;
                        const completed = index <= progress;

                        return (

                          <div
                            className={`tracking-step ${
                              completed ? 'completed' : ''
                            }`}
                            key={step.label}
                          >

                            <div className="tracking-icon">
                              {completed ? (
                                <CheckCircle size={18} />
                              ) : (
                                <StepIcon size={18} />
                              )}
                            </div>

                            <strong>{step.label}</strong>

                          </div>

                        );
                      })}

                    </div>

                  )}

                </div>

                {/* Order Footer */}

                <div className="order-footer">

                  <div>
                    <p>Payment Method</p>
                    <strong>{order.payment}</strong>
                  </div>

                  <div>
                    <p>Total Amount</p>
                    <strong>₹{order.total}</strong>
                  </div>

                </div>

                {/* Cancel Order */}

                {!isCancelled && status !== 'Delivered' && (

                  <button
                    className="cancel-order-btn"
                    onClick={() => handleCancelOrder(order.id)}
                  >
                    <XCircle size={17} />
                    Cancel Order
                  </button>

                )}

              </div>
            );
          })
        )}

      </main>

    </div>
  );
}

export default MyOrders;
