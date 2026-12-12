
import React, { useState } from 'react';

import {
  ArrowLeft,
  ShoppingBag,
  Heart,
  Star,
  Trash2
} from 'lucide-react';

import './Wishlist.css';

const API = 'https://reglogbackendapp.onrender.com/api';

function Wishlist({
  wishlist,
  setWishlist,
  onBack,
  cart,
  setCart,
  onOpenCart
}) {
  const [processingId, setProcessingId] = useState(null);

  const savedProducts = wishlist || [];

  // REMOVE FROM MYSQL WISHLIST
  const removeFromWishlist = async (product) => {
    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please login again.');
      return;
    }

    try {
      const response = await fetch(
        `${API}/wishlist/${product.wishlistItemId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401 || response.status === 403) {
        alert('Your session has expired. Please login again.');
        return;
      }

      if (!response.ok) {
        throw new Error('Unable to remove wishlist item.');
      }

      setWishlist(current =>
        current.filter(
          item => item.wishlistItemId !== product.wishlistItemId
        )
      );

    } catch (error) {
      console.error('Remove wishlist error:', error);
      alert(error.message);
    }
  };

  // ADD TO CART AND REMOVE FROM WISHLIST
  const addToCart = async (product) => {
    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please login again.');
      return;
    }

    if (processingId !== null) return;

    setProcessingId(product.wishlistItemId);

    try {
      // STEP 1: ADD PRODUCT TO BACKEND CART
      const cartResponse = await fetch(`${API}/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          productId: product.id,
          quantity: 1
        })
      });

      if (cartResponse.status === 401 || cartResponse.status === 403) {
        alert('Your session has expired. Please login again.');
        return;
      }

      if (!cartResponse.ok) {
        throw new Error('Unable to add product to cart.');
      }

      // STEP 2: REMOVE PRODUCT FROM MYSQL WISHLIST
      const wishlistResponse = await fetch(
        `${API}/wishlist/${product.wishlistItemId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (wishlistResponse.status === 401 ||
          wishlistResponse.status === 403) {
        alert('Product was added to cart, but your session expired while removing it from wishlist.');
        return;
      }

      if (!wishlistResponse.ok) {
        throw new Error('Product was added to cart, but could not be removed from wishlist.');
      }

      // STEP 3: UPDATE FRONTEND WISHLIST
      setWishlist(current =>
        current.filter(
          item => item.wishlistItemId !== product.wishlistItemId
        )
      );

      // STEP 4: REFRESH CART FROM BACKEND
      const refreshResponse = await fetch(`${API}/cart`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (refreshResponse.ok) {
        const updatedCart = await refreshResponse.json();
        setCart(updatedCart);
      }

      alert(`${product.name} added to cart and removed from wishlist!`);

    } catch (error) {
      console.error('Add to cart error:', error);
      alert(error.message);
    } finally {
      setProcessingId(null);
    }
  };

  // CART COUNT
  const cartCount = (cart || []).reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  return (
    <div className="wishlist-page">

      {/* HEADER */}
      <header className="wishlist-header">

        <button
          className="wishlist-back"
          type="button"
          onClick={onBack}
        >
          <ArrowLeft size={19} />
          Continue Shopping
        </button>

        <div className="wishlist-logo">
          <Heart size={22} fill="#ff7296" color="#ff7296" />
          <span>Little Wonders</span>
        </div>

        <button
          className="wishlist-cart"
          type="button"
          onClick={onOpenCart}
        >
          <ShoppingBag size={20} />
          Cart ({cartCount})
        </button>

      </header>

      {/* WISHLIST CONTENT */}
      <main className="wishlist-content">

        <div className="wishlist-heading">

          <span className="wishlist-subtitle">
            YOUR SPECIAL COLLECTION
          </span>

          <h1>
            My Wishlist
            <Heart size={27} fill="#ff7296" color="#ff7296" />
          </h1>

          <p>
            Keep the toys you love in one happy place.
          </p>

          <span className="wishlist-count">
            {savedProducts.length} Saved Items
          </span>

        </div>

        {/* EMPTY WISHLIST */}
        {savedProducts.length === 0 ? (

          <div className="wishlist-empty">

            <div className="empty-heart">
              <Heart size={48} />
            </div>

            <h2>Your wishlist is empty!</h2>

            <p>
              You haven't saved any toys yet.
              Explore our collection and add your favorites.
            </p>

            <button
              type="button"
              onClick={onBack}
              className="wishlist-shop-button"
            >
              Explore Toys
            </button>

          </div>

        ) : (

          /* SAVED PRODUCTS */
          <div className="wishlist-grid">

            {savedProducts.map(product => (

              <article
                className="wishlist-product"
                key={product.wishlistItemId}
              >

                <div className="wishlist-image-wrapper">

                  <img
                    src={product.image}
                    alt={product.name}
                  />

                  <span className="wishlist-tag">
                    {product.tag}
                  </span>

                  <button
                    type="button"
                    className="wishlist-remove"
                    onClick={() => removeFromWishlist(product)}
                    aria-label={`Remove ${product.name} from wishlist`}
                  >
                    <Trash2 size={19} />
                  </button>

                </div>

                <div className="wishlist-product-info">

                  <span className="wishlist-category">
                    {product.category}
                  </span>

                  <h3>{product.name}</h3>

                  <div className="wishlist-rating">
                    <Star
                      size={15}
                      fill="#ffb52e"
                      color="#ffb52e"
                    />
                    {product.rating}
                  </div>

                  <div className="wishlist-product-bottom">

                    <strong>₹{product.price}</strong>

                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className="wishlist-add-button"
                      disabled={processingId === product.wishlistItemId}
                    >
                      <ShoppingBag size={16} />
                      {processingId === product.wishlistItemId
                        ? 'Adding...'
                        : 'Add to Cart'}
                    </button>

                  </div>

                </div>

              </article>

            ))}

          </div>

        )}

      </main>

    </div>
  );
}

export default Wishlist;
