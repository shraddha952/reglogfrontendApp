
import { useState, useEffect } from 'react';
import './Home.css';

import {
  Baby,
  Search,
  ShoppingBag,
  Heart,
  UserRound,
  Star,
  ArrowRight,
  Menu,
  X,
  CheckCircle,
  XCircle,
  LogOut,
  Zap
} from 'lucide-react';

const API = 'https://reglogbackendapp.onrender.com/api';

function Home({
  cart,
  setCart,
  onOpenCart,
  onOpenOrders,
  onOpenWishlist,
  onOpenProfile,
  onLogout,
  onBuyNow,
  wishlist,
  setWishlist,
  showOrderMessage,
  orderDetails,
  onDismissOrderMessage
}) {

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All Toys');
  const [menuOpen, setMenuOpen] = useState(false);
  const [addingProduct, setAddingProduct] = useState(null);

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState('');

  const categories = [
    { name: 'Soft Toys', emoji: '🧸', color: '#F9E8EB' },
    { name: 'Vehicles', emoji: '🚗', color: '#EAF1FA' },
    { name: 'Building Blocks', emoji: '🧱', color: '#E8F2E8' },
    { name: 'Dolls', emoji: '🎎', color: '#F0EAF8' },
    { name: 'Educational', emoji: '🧩', color: '#FFF1D9' },
    { name: 'Baby Toys', emoji: '🪁', color: '#E7F3F1' }
  ];

  // FETCH PRODUCTS AND WISHLIST FROM MYSQL
  useEffect(() => {

    let cancelled = false;

    async function loadProductsAndWishlist() {

      const token = localStorage.getItem('token');

      try {

        setLoadingProducts(true);
        setProductError('');

        const productResponse = await fetch(`${API}/products`);

        if (!productResponse.ok) {
          throw new Error('Unable to load products from database.');
        }

        const productData = await productResponse.json();

        if (cancelled) return;

        setProducts(productData);

        // FETCH CUSTOMER WISHLIST
        if (token) {

          const wishlistResponse = await fetch(
            `${API}/wishlist`,
            {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          if (
            wishlistResponse.status === 401 ||
            wishlistResponse.status === 403
          ) {
            console.error('Wishlist authentication failed.');
          } else if (wishlistResponse.ok) {

            const wishlistData = await wishlistResponse.json();

            if (cancelled) return;

            const formattedWishlist = wishlistData.map(item => {

              const product = productData.find(
                p => p.id === item.productId
              );

              return {
                id: item.productId,
                wishlistItemId: item.id,
                name: item.productName,
                price: item.price,
                image: item.image,
                category: product?.category || 'Toys',
                description: product?.description || ''
              };

            });

            setWishlist(formattedWishlist);
          }
        }

      } catch (error) {

        console.error('Product loading error:', error);

        if (!cancelled) {
          setProductError(error.message);
        }

      } finally {

        if (!cancelled) {
          setLoadingProducts(false);
        }

      }
    }

    loadProductsAndWishlist();

    return () => {
      cancelled = true;
    };

  }, [setWishlist]);

  // FILTER PRODUCTS
  const filteredProducts = products.filter(product => {

    const matchesSearch =
      product.name?.toLowerCase().includes(search.toLowerCase()) ||
      product.category?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      activeCategory === 'All Toys' ||
      product.category === activeCategory;

    return matchesSearch && matchesCategory;

  });

  // ADD / REMOVE WISHLIST PRODUCTS IN MYSQL
  async function toggleWishlist(product) {

    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please login again.');
      return;
    }

    const existingItem = wishlist.find(
      item => item.id === product.id
    );

    try {

      if (existingItem) {

        if (!existingItem.wishlistItemId) {
          throw new Error('Wishlist record ID is missing.');
        }

        const response = await fetch(
          `${API}/wishlist/${existingItem.wishlistItemId}`,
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
          current.filter(item => item.id !== product.id)
        );

      } else {

        const response = await fetch(
          `${API}/wishlist/add`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              productId: product.id,
              productName: product.name,
              price: product.price,
              image: product.image
            })
          }
        );

        if (response.status === 401 || response.status === 403) {
          alert('Your session has expired. Please login again.');
          return;
        }

        if (!response.ok) {
          throw new Error('Unable to add wishlist item.');
        }

        const data = await response.json();

        setWishlist(current => {

          if (current.some(item => item.id === product.id)) {
            return current;
          }

          return [
            ...current,
            {
              ...product,
              wishlistItemId: data.id
            }
          ];

        });

      }

    } catch (error) {

      console.error('Wishlist error:', error);
      alert(error.message);

    }
  }

  // ADD PRODUCT TO MYSQL CART
  async function addToCart(product) {

    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please login again.');
      return;
    }

    if (addingProduct !== null) return;

    if (product.stock <= 0) {
      alert('This product is currently out of stock.');
      return;
    }

    setAddingProduct(product.id);

    try {

      const response = await fetch(
        `${API}/cart/add`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            productId: product.id,
            productName: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
          })
        }
      );

      if (response.status === 401 || response.status === 403) {
        alert('Your session has expired. Please login again.');
        localStorage.removeItem('token');
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Unable to add product.');
      }

      const cartResponse = await fetch(
        `${API}/cart`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!cartResponse.ok) {
        throw new Error('Product saved, but unable to refresh cart.');
      }

      const data = await cartResponse.json();

      const formattedCart = data.map(item => ({
        id: item.productId,
        cartItemId: item.id,
        name: item.productName,
        price: item.price,
        image: item.image,
        quantity: item.quantity
      }));

      setCart(formattedCart);

      alert('Product added to cart successfully!');

    } catch (error) {

      console.error('Add to cart error:', error);
      alert(error.message);

    } finally {

      setAddingProduct(null);

    }
  }

  // BUY NOW: DIRECTLY OPEN CHECKOUT WITHOUT ADDING TO DATABASE CART
  function handleBuyNow(product) {

    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please login again.');
      return;
    }

    if (product.stock <= 0) {
      alert('This product is currently out of stock.');
      return;
    }

    if (typeof onBuyNow !== 'function') {
      alert('Unable to open checkout. Please refresh the page.');
      return;
    }

    onBuyNow({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1
    });
  }

  const cartCount = cart.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  const wishlistCount = wishlist.length;

  function handleOpenProfile() {
    setMenuOpen(false);

    if (typeof onOpenProfile === 'function') {
      onOpenProfile();
    }
  }

  function handleLogoutClick() {
    setMenuOpen(false);

    if (typeof onLogout === 'function') {
      onLogout();
    }
  }

  return (
    <div className="lw-page">

      {/* HEADER */}
      <header className="lw-header">

        <a href="#home" className="lw-logo">
          <span className="lw-logo-icon">
            <Baby size={29} />
          </span>

          <span>
            Little Wonders
            <small>PLAY • LEARN • GROW</small>
          </span>
        </a>

        <button
          className="lw-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={`lw-nav ${menuOpen ? 'lw-nav-open' : ''}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#categories" onClick={() => setMenuOpen(false)}>Categories</a>
          <a href="#products" onClick={() => setMenuOpen(false)}>Shop Toys</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About Us</a>
        </nav>

        <div className="lw-header-actions">

          <div className="lw-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search toys..."
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                setActiveCategory('All Toys');
              }}
            />
          </div>

          <button
            className="lw-icon-button"
            aria-label="Wishlist"
            onClick={onOpenWishlist}
            title="My Wishlist"
          >
            <Heart size={21} />
            <span>{wishlistCount}</span>
          </button>

          <button
            className="lw-icon-button lw-cart"
            aria-label="Shopping cart"
            onClick={onOpenCart}
            title="Shopping Cart"
          >
            <ShoppingBag size={21} />
            <span>{cartCount}</span>
          </button>

          <button
            className="lw-icon-button lw-orders-button"
            onClick={() => {
              setMenuOpen(false);
              onOpenOrders();
            }}
            title="My Orders"
          >
            My Orders
          </button>

          <button
            className="lw-icon-button lw-profile-button"
            onClick={handleOpenProfile}
            title="My Profile"
            aria-label="My Profile"
          >
            <UserRound size={21} />
            <span>Profile</span>
          </button>

          <button
            className="lw-icon-button lw-logout-button"
            onClick={handleLogoutClick}
            title="Logout"
            aria-label="Logout"
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

        </div>
      </header>

      {/* ORDER CONFIRMATION */}
      {showOrderMessage && orderDetails && (
        <div className="lw-order-notification">

          <div className="lw-order-notification-icon">
            <CheckCircle size={28} />
          </div>

          <div className="lw-order-notification-content">
            <h3>🎉 Order placed successfully!</h3>

            <p>
              Thank you for shopping with Little Wonders.
              Your little one's happiness is on its way!
            </p>

            <div className="lw-order-notification-details">
              <span>
                Order ID: <strong>{orderDetails.orderId}</strong>
              </span>

              <span>
                Amount: <strong>₹{Number(orderDetails.total).toFixed(2)}</strong>
              </span>
            </div>
          </div>

          <button
            className="lw-order-close"
            onClick={onDismissOrderMessage}
            aria-label="Close order confirmation"
          >
            <XCircle size={23} />
          </button>

        </div>
      )}

      {/* HERO */}
      <section className="lw-hero" id="home">

        <div className="lw-hero-content">

          <span className="lw-hero-label">
            A LITTLE MAGIC IN EVERY TOY
          </span>

          <h1>
            Little Toys,
            <br />
            <span>Big Happiness!</span>
          </h1>

          <p>
            Discover toys that inspire imagination,
            encourage learning and create beautiful memories.
          </p>

          <a href="#products" className="lw-primary-button">
            Explore Toys <ArrowRight size={18} />
          </a>

          <div className="lw-hero-note">
            <Star size={17} fill="currentColor" />
            Making playtime extra special
          </div>

        </div>

        <div className="lw-hero-image">

          <img
            src="https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=900"
            alt="Colorful toys for children"
          />

          <div className="lw-offer">
            <span>Special Treat</span>
            <strong>20% OFF</strong>
            <small>On selected toys</small>
          </div>

        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="lw-trust-strip">
        <div>🚚 Free Shipping</div>
        <div>🌱 Kid-Friendly Choices</div>
        <div>🎁 Perfect Little Gifts</div>
      </section>

      {/* CATEGORIES */}
      <section className="lw-section" id="categories">

        <div className="lw-section-heading">
          <span>EXPLORE OUR COLLECTION</span>
          <h2>Shop by Category</h2>
          <p>Something special for every little explorer.</p>
        </div>

        <div className="lw-category-grid">

          <button
            className={`lw-category-card ${
              activeCategory === 'All Toys' ? 'lw-category-active' : ''
            }`}
            style={{ backgroundColor: '#F5EDF9' }}
            onClick={() => {
              setActiveCategory('All Toys');
              setSearch('');
            }}
          >
            <span>🧸</span>
            <strong>All Toys</strong>
          </button>

          {categories.map(category => (
            <button
              className={`lw-category-card ${
                activeCategory === category.name
                  ? 'lw-category-active'
                  : ''
              }`}
              style={{ backgroundColor: category.color }}
              key={category.name}
              onClick={() => {
                setActiveCategory(category.name);
                setSearch('');
              }}
            >
              <span>{category.emoji}</span>
              <strong>{category.name}</strong>
            </button>
          ))}

        </div>
      </section>

      {/* PRODUCTS */}
      <section className="lw-section lw-products-section" id="products">

        <div className="lw-section-heading lw-products-heading">

          <div>
            <span>HANDPICKED FOR LITTLE ONES</span>
            <h2>Our Lovely Toys</h2>
            <p>Fun, learning and happiness in every little package.</p>
          </div>

          <button
            className="lw-view-all"
            onClick={() => {
              setActiveCategory('All Toys');
              setSearch('');
            }}
          >
            View All <ArrowRight size={17} />
          </button>

        </div>

        <div className="lw-filter-label">
          Showing: <strong>{activeCategory}</strong>
        </div>

        {/* LOADING */}
        {loadingProducts && (
          <div className="lw-empty">
            <span>🧸</span>
            <h3>Loading lovely toys...</h3>
            <p>Please wait while we fetch products.</p>
          </div>
        )}

        {/* ERROR */}
        {!loadingProducts && productError && (
          <div className="lw-empty">
            <span>⚠️</span>
            <h3>Unable to load products</h3>
            <p>{productError}</p>

            <button onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        )}

        {/* DATABASE PRODUCTS */}
        {!loadingProducts && !productError && (
          <div className="lw-product-grid">

            {filteredProducts.map(product => {

              const isWishlisted = wishlist.some(
                item => item.id === product.id
              );

              return (
                <article className="lw-product-card" key={product.id}>

                  <div className="lw-product-image">

                    <img
                      src={
                        product.image ||
                        'https://placehold.co/600x400?text=Toy'
                      }
                      alt={product.name}
                      onError={e => {
                        e.currentTarget.src =
                          'https://placehold.co/600x400?text=Toy';
                      }}
                    />

                    <span className="lw-product-tag">
                      {product.stock > 0 ? 'Available' : 'Out of Stock'}
                    </span>

                    <button
                      className={`lw-wishlist ${
                        isWishlisted ? 'lw-wish-active' : ''
                      }`}
                      onClick={() => toggleWishlist(product)}
                      aria-label={
                        isWishlisted
                          ? 'Remove from wishlist'
                          : 'Add to wishlist'
                      }
                    >
                      <Heart
                        size={20}
                        fill={isWishlisted ? 'currentColor' : 'none'}
                      />
                    </button>

                  </div>

                  <div className="lw-product-info">

                    <div className="lw-rating">
                      <Star size={15} fill="currentColor" />
                      <span>{product.category}</span>
                    </div>

                    <h3>{product.name}</h3>

                    {product.description && (
                      <p>{product.description}</p>
                    )}

                    <div className="lw-product-bottom">

                      <strong>₹{Number(product.price).toFixed(2)}</strong>

                      <div
                        className="lw-product-purchase-buttons"
                        style={{
                          display: 'flex',
                          gap: '7px',
                          flexWrap: 'wrap',
                          justifyContent: 'flex-end'
                        }}
                      >

                        <button
                          type="button"
                          onClick={() => addToCart(product)}
                          disabled={
                            addingProduct === product.id ||
                            product.stock <= 0
                          }
                        >
                          <ShoppingBag size={16} />

                          {addingProduct === product.id
                            ? 'Adding...'
                            : product.stock <= 0
                              ? 'Out of Stock'
                              : 'Add'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleBuyNow(product)}
                          disabled={product.stock <= 0}
                          className="lw-buy-now-button"
                          style={{
                            background: '#c45d65',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '9px 12px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '5px',
                            cursor: product.stock <= 0 ? 'not-allowed' : 'pointer',
                            opacity: product.stock <= 0 ? 0.55 : 1
                          }}
                        >
                          <Zap size={15} />
                          Buy Now
                        </button>

                      </div>

                    </div>

                    <small>
                      Stock: {product.stock}
                    </small>

                  </div>
                </article>
              );
            })}

          </div>
        )}

        {!loadingProducts &&
          !productError &&
          filteredProducts.length === 0 && (
            <div className="lw-empty">
              <span>🧸</span>
              <h3>No toys found</h3>
              <p>Try another search or explore all our toys.</p>

              <button
                onClick={() => {
                  setSearch('');
                  setActiveCategory('All Toys');
                }}
              >
                Show All Toys
              </button>
            </div>
          )}

      </section>

      {/* BOTTOM BANNER */}
      <section className="lw-bottom-banner" id="about">

        <div>
          <span>MADE WITH LOVE ❤️</span>
          <h2>Every child deserves a little wonder.</h2>
          <p>Let's make every playtime a happy memory.</p>
        </div>

        <div className="lw-banner-toy">
          🧸 🎈 🪁
        </div>

      </section>

      {/* FOOTER */}
      <footer className="lw-footer">

        <div className="lw-footer-brand">
          <Baby size={25} />
          <strong>Little Wonders</strong>
        </div>

        <p>Play • Learn • Grow</p>

        <small>© 2026 Little Wonders. All rights reserved.</small>

      </footer>

    </div>
  );
}

export default Home;
