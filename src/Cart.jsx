
import React, { useState } from 'react';
import {
  ArrowLeft,
  ShoppingBag,
  Trash2,
  Plus,
  Minus
} from 'lucide-react';
import './Cart.css';

function Cart({
  cart,
  setCart,
  onContinueShopping,
  onCheckout
}) {

  const [updatingId, setUpdatingId] = useState(null);

  const token = localStorage.getItem('token');

  // FETCH UPDATED CART FROM MYSQL
  const refreshCart = async () => {
    const response = await fetch(
      'https://reglogbackendapp.onrender.com/api/cart',
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error('Unable to refresh cart.');
    }

    const data = await response.json();

    setCart(data.map(item => ({
      id: item.productId,
      cartItemId: item.id,
      name: item.productName,
      price: item.price,
      image: item.image,
      quantity: item.quantity
    })));
  };

  // UPDATE QUANTITY IN MYSQL
  const updateQuantity = async (item, newQuantity) => {

    if (updatingId !== null) return;

    if (newQuantity < 1) {
      await removeItem(item);
      return;
    }

    setUpdatingId(item.id);

    try {

      const response = await fetch(
        `https://reglogbackendapp.onrender.com/api/cart/update/${item.cartItemId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            quantity: newQuantity
          })
        }
      );

      if (!response.ok) {
        throw new Error('Unable to update quantity.');
      }

      await refreshCart();

    } catch (error) {

      console.error('Quantity update error:', error);
      alert(error.message);

    } finally {

      setUpdatingId(null);

    }
  };

  // INCREASE QUANTITY
  const increaseQuantity = (item) => {
    updateQuantity(
      item,
      (item.quantity || 1) + 1
    );
  };

  // DECREASE QUANTITY
  const decreaseQuantity = (item) => {
    updateQuantity(
      item,
      (item.quantity || 1) - 1
    );
  };

  // REMOVE PRODUCT FROM MYSQL
  const removeItem = async (item) => {

    if (updatingId !== null) return;

    setUpdatingId(item.id);

    try {

      const response = await fetch(
        `https://reglogbackendapp.onrender.com/api/cart/remove/${item.cartItemId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Unable to remove product.');
      }

      await refreshCart();

    } catch (error) {

      console.error('Remove item error:', error);
      alert(error.message);

    } finally {

      setUpdatingId(null);

    }
  };

  // CALCULATE TOTAL
  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.price) * (item.quantity || 1),
    0
  );

  return (
    <div className="cart-page">

      {/* HEADER */}
      <header className="cart-header">
        <h2>🧸 Little Wonders</h2>

        <button onClick={onContinueShopping}>
          <ArrowLeft size={17} />
          Continue Shopping
        </button>
      </header>

      <main className="cart-container">

        {/* CART TITLE */}
        <div className="cart-title">
          <h1>My Shopping Cart 🛒</h1>

          <p>
            You have {
              cart.reduce(
                (sum, item) => sum + (item.quantity || 1),
                0
              )
            } items in your cart.
          </p>
        </div>

        {/* EMPTY CART */}
        {cart.length === 0 ? (

          <div className="empty-cart">
            <ShoppingBag size={65} />

            <h2>Your cart is empty!</h2>

            <p>
              Looks like you haven't added any toys yet.
            </p>

            <button onClick={onContinueShopping}>
              Explore Toys
            </button>
          </div>

        ) : (

          <div className="cart-layout">

            {/* CART ITEMS */}
            <section className="cart-items">

              {cart.map(item => (

                <article
                  className="cart-item"
                  key={item.cartItemId || item.id}
                >

                  <img
                    src={item.image}
                    alt={item.name}
                  />

                  <div className="cart-item-info">

                    <h3>{item.name}</h3>

                    <p>{item.category}</p>

                    <strong>₹{item.price}</strong>

                    {/* QUANTITY CONTROLS */}
                    <div className="quantity-controls">

                      <button
                        onClick={() => decreaseQuantity(item)}
                        disabled={updatingId === item.id}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={15} />
                      </button>

                      <span>
                        {item.quantity || 1}
                      </span>

                      <button
                        onClick={() => increaseQuantity(item)}
                        disabled={updatingId === item.id}
                        aria-label="Increase quantity"
                      >
                        <Plus size={15} />
                      </button>

                    </div>

                  </div>

                  {/* REMOVE ITEM */}
                  <button
                    className="remove-item"
                    onClick={() => removeItem(item)}
                    disabled={updatingId === item.id}
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 size={19} />
                  </button>

                </article>

              ))}

            </section>

            {/* ORDER SUMMARY */}
            <aside className="cart-summary">

              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>₹{total}</strong>
              </div>

              <div className="summary-row">
                <span>Shipping</span>
                <strong>Free</strong>
              </div>

              <div className="summary-total">
                <span>Total</span>
                <strong>₹{total}</strong>
              </div>

              <button
                className="checkout-button"
                onClick={onCheckout}
              >
                Proceed to Checkout
              </button>

              <p>
                🎁 Happy shopping at Little Wonders!
              </p>

            </aside>

          </div>

        )}

      </main>

    </div>
  );
}

export default Cart;
