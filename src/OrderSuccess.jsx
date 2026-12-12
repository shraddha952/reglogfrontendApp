
import React from 'react';
import {
  CheckCircle,
  Package,
  MapPin,
  Phone,
  ShoppingBag
} from 'lucide-react';

import './OrderSuccess.css';

function OrderSuccess({ order, onContinueShopping }) {

  if (!order) {
    return (
      <div className="success-page">
        <div className="success-card">
          <h1>Order details unavailable</h1>
          <button
            className="continue-shopping"
            onClick={onContinueShopping}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const customer = order.customer || {};
  const items = order.items || [];

  const orderId = order.orderId || 'LW' + Date.now().toString().slice(-8);

  return (
    <div className="success-page">
      <div className="success-card">

        <div className="success-icon">
          <CheckCircle size={65} />
        </div>

        <h1>Order Placed Successfully!</h1>

        <p className="success-message">
          Thank you for shopping with Little Wonders!
          Your little one's happiness is on its way.
        </p>

        <div className="order-id">
          <span>Your Order ID</span>
          <strong>{orderId}</strong>
        </div>

        <div className="success-section">

          <h2>
            <Package size={20} />
            Ordered Products
          </h2>

          {items.length === 0 ? (
            <p>No product details available.</p>
          ) : (
            items.map((item, index) => (
              <div className="success-item" key={item.id || index}>

                <div className="success-product-info">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name || item.title || 'Toy'}
                      className="success-product-image"
                    />
                  )}

                  <div>
                    <strong>{item.name || item.title}</strong>
                    <p>Quantity: {item.quantity || 1}</p>
                  </div>
                </div>

                <strong>
                  ₹{(
                    Number(item.price) *
                    Number(item.quantity || 1)
                  ).toFixed(2)}
                </strong>

              </div>
            ))
          )}

          <div className="success-total">
            <span>Total Amount</span>
            <strong>₹{Number(order.total || 0).toFixed(2)}</strong>
          </div>

        </div>

        <div className="success-section">

          <h2>
            <MapPin size={20} />
            Delivery Details
          </h2>

          <p><strong>{customer.name}</strong></p>
          <p>{customer.address}</p>
          <p>{customer.city} - {customer.pincode}</p>

          <p>
            <Phone size={16} />
            {' '}{customer.phone}
          </p>

        </div>

        <div className="payment-info">
          Payment Method: <strong>{order.payment || 'Cash on Delivery'}</strong>
        </div>

        <p className="success-message">
          🎁 We look forward to making your day special!
        </p>

        <button
          className="continue-shopping"
          onClick={onContinueShopping}
        >
          <ShoppingBag size={18} />
          Continue Shopping
        </button>

      </div>
    </div>
  );
}

export default OrderSuccess;
