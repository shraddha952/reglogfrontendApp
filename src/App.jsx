
import { useState, useEffect } from 'react';
import Home from './Home';
import Cart from './Cart';
import Checkout from './Checkout';
import OrderSuccess from './OrderSuccess';
import MyOrders from './MyOrder';
import Wishlist from './Wishlist';
import Profile from './Profile';
import AdminLogin from './admin/AdminLogin';
import AdminDashboard from './admin/AdminDashboard';
import Chatbot from './Chatbot';

import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShoppingBag,
  UserRound,
  Heart,
  Star
} from 'lucide-react';

const benefits = [
  'Thoughtful pieces, made to last',
  'Free shipping on your first order',
  'A little something for your birthday'
];

function AppContent() {
  const currentPath = window.location.pathname.replace(/\/+$/, '');
  const isAdminPage = currentPath === '/admin';

  const [mode, setMode] = useState('signup');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);

  // FORGOT PASSWORD STATES
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem('token')
  );

  const [adminLoggedIn, setAdminLoggedIn] = useState(
    !!localStorage.getItem('adminToken')
  );

  const [currentPage, setCurrentPage] = useState('home');
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orderDetails, setOrderDetails] = useState(null);
  const [orders, setOrders] = useState([]);
  const [showOrderMessage, setShowOrderMessage] = useState(false);

  // BUY NOW USES TEMPORARY STATE, NOT THE DATABASE CART
  const [buyNowProduct, setBuyNowProduct] = useState(null);

  const isSignup = mode === 'signup';
  const isForgotEmail = mode === 'forgot-email';
  const isForgotReset = mode === 'forgot-reset';
  const isForgotMode = isForgotEmail || isForgotReset;

  // FETCH CUSTOMER CART
  useEffect(() => {
    if (!loggedIn || isAdminPage) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    fetch('https://reglogbackendapp.onrender.com/api/cart', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(response => {
        if (!response.ok) throw new Error('Unable to fetch cart');
        return response.json();
      })
      .then(data => {
        const formattedCart = data.map(item => ({
          id: item.productId,
          cartItemId: item.id,
          name: item.productName,
          price: item.price,
          image: item.image,
          quantity: item.quantity
        }));

        setCart(formattedCart);
      })
      .catch(error => console.error('Fetch cart error:', error));
  }, [loggedIn, isAdminPage]);

  // CUSTOMER LOGOUT
  const handleLogout = () => {
    const confirmLogout = window.confirm(
      'Are you sure you want to logout?'
    );

    if (!confirmLogout) return;

    localStorage.removeItem('token');
    setLoggedIn(false);
    setCurrentPage('home');
    setCart([]);
    setWishlist([]);
    setOrders([]);
    setOrderDetails(null);
    setShowOrderMessage(false);
    setBuyNowProduct(null);
    setMessage('');
    setMode('login');
    setShowPassword(false);
  };

  // ADMIN LOGOUT
  const handleAdminLogout = () => {
    const confirmLogout = window.confirm(
      'Are you sure you want to logout from Admin?'
    );

    if (!confirmLogout) return;

    localStorage.removeItem('adminToken');
    setAdminLoggedIn(false);
    window.location.replace('/admin');
  };

  // ADMIN ROUTING
  if (isAdminPage) {
    if (!adminLoggedIn) {
      return (
        <AdminLogin
          onLoginSuccess={() => {
            localStorage.removeItem('token');
            setAdminLoggedIn(true);
          }}
        />
      );
    }

    return (
      <AdminDashboard onLogout={handleAdminLogout} />
    );
  }

  // SEND OTP
  async function handleSendOtp(event) {
    event.preventDefault();
    setMessage('');

    if (!forgotEmail.trim()) {
      setMessage('Please enter your registered email address.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        'https://reglogbackendapp.onrender.com/api/auth/forgot-password',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: forgotEmail.trim()
          })
        }
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(result || 'Unable to send OTP.');
      }

      setMode('forgot-reset');
      setMessage(result || 'OTP sent successfully. Check your email.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // VERIFY OTP AND RESET PASSWORD
  async function handleResetPassword(event) {
    event.preventDefault();
    setMessage('');

    if (!forgotOtp.trim()) {
      setMessage('Please enter the OTP received in your email.');
      return;
    }

    if (newPassword.length < 8) {
      setMessage('Password must contain at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage('New password and confirm password do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        'https://reglogbackendapp.onrender.com/api/auth/reset-password',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: forgotEmail.trim(),
            otp: forgotOtp.trim(),
            newPassword: newPassword
          })
        }
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(result || 'Password reset failed.');
      }

      setMode('login');
      setForgotOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setForgotEmail('');
      setShowPassword(false);

      setMessage(
        result || 'Password reset successfully. Please sign in.'
      );

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // CUSTOMER LOGIN AND REGISTRATION
  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = formData.get('email').trim();
    const password = formData.get('password');

    const url = isSignup
      ? 'https://reglogbackendapp.onrender.com/api/auth/register'
      : 'https://reglogbackendapp.onrender.com/api/auth/login';

    const data = isSignup
      ? {
          fullName: formData.get('name').trim(),
          email,
          username: email,
          password
        }
      : { email, password };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      const result = await response.text();

      if (!response.ok) {
        setMessage(result || 'Something went wrong.');
        return;
      }

      if (isSignup) {
        setMessage(result);
      } else {
        if (
          result === 'Invalid password' ||
          result === 'User not found'
        ) {
          setMessage(result);
          return;
        }

        localStorage.setItem('token', result);
        setLoggedIn(true);
        setCurrentPage('home');
        setMessage('');
      }
    } catch (error) {
      setMessage('Unable to connect to backend. Check Spring Boot.');
      console.error('Login/Register error:', error);
    } finally {
      setLoading(false);
    }
  }

  // BUY NOW: OPEN CHECKOUT WITH ONLY THE SELECTED PRODUCT
  const handleBuyNow = (product) => {
    if (!product || !product.id) {
      alert('Unable to purchase this product.');
      return;
    }

    setBuyNowProduct({
      ...product,
      quantity: 1
    });

    setCurrentPage('checkout');
  };

  // SAVE COD ORDER
  const handleOrderSuccess = async (order) => {
    if (orderLoading) return;

    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please login again.');
      localStorage.removeItem('token');
      setLoggedIn(false);
      setCurrentPage('home');
      return;
    }

    if (
      !order ||
      !order.customer ||
      !Array.isArray(order.items) ||
      order.items.length === 0
    ) {
      alert('Order details are incomplete. Please check your checkout details.');
      return;
    }

    if (order.payment !== 'Cash on Delivery') {
      alert('Online payments must be completed through Razorpay checkout.');
      return;
    }

    setOrderLoading(true);

    try {
      const response = await fetch(
        'https://reglogbackendapp.onrender.com/api/orders',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            customer: order.customer,
            payment: order.payment,
            total: order.total,
            items: order.items,
            buyNow: Boolean(order.buyNow)
          })
        }
      );

      if (response.status === 401 || response.status === 403) {
        alert('Your login session is invalid. Please login again.');
        localStorage.removeItem('token');
        setLoggedIn(false);
        setCurrentPage('home');
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Unable to save order.');
      }

      const savedOrder = await response.json();

      setOrderDetails(savedOrder);
      setShowOrderMessage(false);

      // NORMAL CART CHECKOUT CLEARS THE FRONTEND CART.
      // BUY NOW MUST PRESERVE THE EXISTING CART.
      if (!order.buyNow) {
        setCart([]);
      }

      setBuyNowProduct(null);

      const ordersResponse = await fetch(
        'https://reglogbackendapp.onrender.com/api/orders',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (ordersResponse.ok) {
        const savedOrders = await ordersResponse.json();
        setOrders(savedOrders);
      } else {
        setOrders(previousOrders => [
          savedOrder,
          ...previousOrders
        ]);
      }

      setCurrentPage('success');
    } catch (error) {
      console.error('COD order saving error:', error);
      alert(
        'Order could not be saved: ' + error.message +
        '\nPlease try again.'
      );
    } finally {
      setOrderLoading(false);
    }
  };

  // RAZORPAY SUCCESS
  const handleRazorpaySuccess = async (
    verificationResult,
    checkoutOrder
  ) => {
    const token = localStorage.getItem('token');

    if (!token) {
      alert('Your login session has expired. Please login again.');
      localStorage.removeItem('token');
      setLoggedIn(false);
      setCurrentPage('home');
      return;
    }

    setOrderLoading(true);

    try {
      const response = await fetch(
        'https://reglogbackendapp.onrender.com/api/orders',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      let savedOrders = [];

      if (response.ok) {
        const data = await response.json();
        savedOrders = Array.isArray(data) ? data : [];
      } else if (
        response.status === 401 ||
        response.status === 403
      ) {
        localStorage.removeItem('token');
        setLoggedIn(false);
        setCurrentPage('home');
        alert('Your login session is invalid. Please login again.');
        return;
      }

      const backendOrder =
        verificationResult?.order ||
        verificationResult?.savedOrder ||
        verificationResult?.data?.order ||
        null;

      const verifiedId =
        verificationResult?.orderId ??
        verificationResult?.id ??
        verificationResult?.data?.orderId ??
        backendOrder?.id ??
        backendOrder?.orderId;

      const matchingOrder = verifiedId != null
        ? savedOrders.find(item =>
            String(item.id ?? item.orderId) === String(verifiedId)
          )
        : null;

      const finalOrder = backendOrder || matchingOrder || {
        id: verifiedId || null,
        orderId: verifiedId || null,
        customer: checkoutOrder?.customer || {},
        items: checkoutOrder?.items || [],
        total: checkoutOrder?.total ?? 0,
        payment: 'Razorpay',
        paymentMethod: 'Razorpay',
        paymentStatus: 'Paid',
        orderStatus: 'Confirmed'
      };

      setOrderDetails(finalOrder);
      setOrders(savedOrders);
      setShowOrderMessage(false);

      // PRESERVE CART FOR BUY NOW; CLEAR IT FOR NORMAL CART CHECKOUT.
      if (!checkoutOrder?.buyNow) {
        setCart([]);
      }

      setBuyNowProduct(null);
      setCurrentPage('success');
    } catch (error) {
      console.error('Razorpay success handling error:', error);

      const fallbackOrder = {
        id: verificationResult?.orderId ?? verificationResult?.id ?? null,
        orderId: verificationResult?.orderId ?? verificationResult?.id ?? null,
        customer: checkoutOrder?.customer || {},
        items: checkoutOrder?.items || [],
        total: checkoutOrder?.total ?? 0,
        payment: 'Razorpay',
        paymentMethod: 'Razorpay',
        paymentStatus: 'Paid',
        orderStatus: 'Confirmed'
      };

      setOrderDetails(fallbackOrder);

      if (!checkoutOrder?.buyNow) {
        setCart([]);
      }

      setBuyNowProduct(null);
      setCurrentPage('success');

      alert(
        'Payment was verified. Your order is placed, but the order list could not be refreshed.'
      );
    } finally {
      setOrderLoading(false);
    }
  };

  // FETCH ORDERS
  const handleOpenOrders = async () => {
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(
        'https://reglogbackendapp.onrender.com/api/orders',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Unable to fetch your orders.');
      }

      const data = await response.json();
      setOrders(data);
      setCurrentPage('orders');
    } catch (error) {
      console.error('Fetch orders error:', error);
      alert('Unable to load orders. Please try again.');
    }
  };

  // ORDER SUCCESS
  if (loggedIn && currentPage === 'success') {
    return (
      <OrderSuccess
        order={orderDetails}
        onContinueShopping={() => {
          setShowOrderMessage(true);
          setCurrentPage('home');
        }}
      />
    );
  }

  // MY ORDERS
  if (loggedIn && currentPage === 'orders') {
    return (
      <MyOrders
        orders={orders}
        onBack={() => setCurrentPage('home')}
      />
    );
  }

  // WISHLIST
  if (loggedIn && currentPage === 'wishlist') {
    return (
      <Wishlist
        wishlist={wishlist}
        setWishlist={setWishlist}
        onBack={() => setCurrentPage('home')}
        cart={cart}
        setCart={setCart}
        onOpenCart={() => setCurrentPage('cart')}
      />
    );
  }

  // PROFILE
  if (loggedIn && currentPage === 'profile') {
    return (
      <Profile onBack={() => setCurrentPage('home')} />
    );
  }

  // CART
  if (loggedIn && currentPage === 'cart') {
    return (
      <Cart
        cart={cart}
        setCart={setCart}
        onContinueShopping={() => setCurrentPage('home')}
        onCheckout={() => {
          setBuyNowProduct(null);
          setCurrentPage('checkout');
        }}
      />
    );
  }

  // CHECKOUT
  if (loggedIn && currentPage === 'checkout') {
    const isBuyNow = Boolean(buyNowProduct);
    const checkoutCart = isBuyNow ? [buyNowProduct] : cart;

    return (
      <Checkout
        cart={checkoutCart}
        buyNow={isBuyNow}
        onBack={() => {
          setBuyNowProduct(null);
          setCurrentPage(isBuyNow ? 'home' : 'cart');
        }}
        onOrderSuccess={handleOrderSuccess}
        onRazorpaySuccess={handleRazorpaySuccess}
      />
    );
  }

  // CUSTOMER HOME
  if (loggedIn) {
    return (
      <Home
        cart={cart}
        setCart={setCart}
        wishlist={wishlist}
        setWishlist={setWishlist}
        onOpenCart={() => setCurrentPage('cart')}
        onOpenOrders={handleOpenOrders}
        onOpenWishlist={() => setCurrentPage('wishlist')}
        onOpenProfile={() => setCurrentPage('profile')}
        onLogout={handleLogout}
        onBuyNow={handleBuyNow}
        showOrderMessage={showOrderMessage}
        orderDetails={orderDetails}
        onDismissOrderMessage={() => setShowOrderMessage(false)}
      />
    );
  }

  // CUSTOMER LOGIN, REGISTRATION AND FORGOT PASSWORD
  return (
    <main className="page-shell">
      <section className="auth-card" aria-label="Account access">
        <div className="form-panel">
          <a className="brand" href="#home" aria-label="Your Cart home">
            <span className="brand-mark">
              <ShoppingBag size={18} strokeWidth={1.9} />
            </span>
            <span>YOUR<span className="brand-amp">CART</span></span>
          </a>

          <div className="form-content">
            <p className="eyebrow">YOUR FAVORITES ARE WAITING</p>

            <h1>
              {isForgotEmail
                ? 'Forgot password?'
                : isForgotReset
                  ? 'Create a new password.'
                  : isSignup
                    ? 'Join the good stuff.'
                    : 'Welcome back.'}
            </h1>

            <p className="intro">
              {isForgotEmail
                ? 'Enter your registered email address. We will send you a six-digit OTP.'
                : isForgotReset
                  ? `Enter the OTP sent to ${forgotEmail} and choose a new password.`
                  : isSignup
                    ? 'Create an account to save your favorites and check out faster.'
                    : 'Sign in to see your orders, saved items, and more.'}
            </p>

            {!isForgotMode && (
              <div className="mode-switch" role="tablist">
                <button
                  className={isSignup ? 'active' : ''}
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setMessage('');
                  }}
                >
                  Create account
                </button>

                <button
                  className={!isSignup ? 'active' : ''}
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setMessage('');
                  }}
                >
                  Sign in
                </button>
              </div>
            )}

            {/* FORGOT PASSWORD - SEND OTP */}
            {isForgotEmail && (
              <form onSubmit={handleSendOtp}>
                <label className="field">
                  <span className="field-label">Email address</span>

                  <span className="input-wrap">
                    <Mail size={17} />

                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={forgotEmail}
                      onChange={e => setForgotEmail(e.target.value)}
                      autoComplete="email"
                      required
                    />
                  </span>
                </label>

                <button
                  className="submit-button"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                  <ArrowRight size={17} />
                </button>

                <div className="forgot-row">
                  <a
                    href="#login"
                    onClick={e => {
                      e.preventDefault();
                      setMode('login');
                      setMessage('');
                    }}
                  >
                    Back to sign in
                  </a>
                </div>
              </form>
            )}

            {/* FORGOT PASSWORD - VERIFY OTP AND RESET */}
            {isForgotReset && (
              <form onSubmit={handleResetPassword}>
                <label className="field">
                  <span className="field-label">Six-digit OTP</span>

                  <span className="input-wrap">
                    <LockKeyhole size={17} />

                    <input
                      type="text"
                      placeholder="Enter your OTP"
                      value={forgotOtp}
                      onChange={e =>
                        setForgotOtp(
                          e.target.value.replace(/\D/g, '').slice(0, 6)
                        )
                      }
                      inputMode="numeric"
                      maxLength={6}
                      required
                    />
                  </span>
                </label>

                <label className="field">
                  <span className="field-label">New password</span>

                  <span className="input-wrap">
                    <LockKeyhole size={17} />

                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="At least 8 characters"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      minLength={8}
                      required
                    />

                    <button
                      className="reveal"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword
                        ? <EyeOff size={17} />
                        : <Eye size={17} />}
                    </button>
                  </span>
                </label>

                <label className="field">
                  <span className="field-label">Confirm new password</span>

                  <span className="input-wrap">
                    <LockKeyhole size={17} />

                    <input
                      type="password"
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      minLength={8}
                      required
                    />
                  </span>
                </label>

                <button
                  className="submit-button"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Resetting password...' : 'Reset Password'}
                  <ArrowRight size={17} />
                </button>

                <div className="forgot-row">
                  <a
                    href="#resend"
                    onClick={e => {
                      e.preventDefault();
                      setMode('forgot-email');
                      setForgotOtp('');
                      setNewPassword('');
                      setConfirmPassword('');
                      setMessage('');
                    }}
                  >
                    Change email / Send new OTP
                  </a>
                </div>
              </form>
            )}

            {/* CUSTOMER LOGIN AND REGISTRATION */}
            {!isForgotMode && (
              <form onSubmit={handleSubmit}>
                {isSignup && (
                  <label className="field">
                    <span className="field-label">Your name</span>

                    <span className="input-wrap">
                      <UserRound size={17} />

                      <input
                        name="name"
                        type="text"
                        placeholder="Jamie Morgan"
                        autoComplete="name"
                        required
                      />
                    </span>
                  </label>
                )}

                <label className="field">
                  <span className="field-label">Email address</span>

                  <span className="input-wrap">
                    <Mail size={17} />

                    <input
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                    />
                  </span>
                </label>

                <label className="field">
                  <span className="field-label">Password</span>

                  <span className="input-wrap">
                    <LockKeyhole size={17} />

                    <input
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="At least 8 characters"
                      autoComplete={
                        isSignup ? 'new-password' : 'current-password'
                      }
                      minLength={8}
                      required
                    />

                    <button
                      className="reveal"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword
                        ? <EyeOff size={17} />
                        : <Eye size={17} />}
                    </button>
                  </span>
                </label>

                {isSignup && (
                  <label className="check-row">
                    <input type="checkbox" required />

                    <span>
                      I agree to the <a href="#terms">Terms</a> and{' '}
                      <a href="#privacy">Privacy Policy</a>.
                    </span>
                  </label>
                )}

                {!isSignup && (
                  <div className="forgot-row">
                    <a
                      href="#reset"
                      onClick={e => {
                        e.preventDefault();
                        setForgotEmail('');
                        setForgotOtp('');
                        setNewPassword('');
                        setConfirmPassword('');
                        setMessage('');
                        setMode('forgot-email');
                      }}
                    >
                      Forgot password?
                    </a>
                  </div>
                )}

                <button
                  className="submit-button"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? 'Please wait...'
                    : isSignup
                      ? 'Create my account'
                      : 'Sign in'}

                  <ArrowRight size={17} />
                </button>
              </form>
            )}

            {message && (
              <p className="form-message" role="status">
                {message}
              </p>
            )}

            <p className="secure-note">
              Your details stay yours. We never share your information.
            </p>
          </div>

          <p className="copyright">© 2026 Little Wonders</p>
        </div>

        <aside className="story-panel">
          <div className="story-top">
            <span className="season-tag">
              <span /> THE WEEKEND EDIT
            </span>

            <Heart size={19} />
          </div>

          <div className="story-copy">
            <p className="story-kicker">A LITTLE TREAT, ON US</p>

            <h2>
              Your next<br />
              favorite is<br />
              <em>in here.</em>
            </h2>

            <p className="story-description">
              Join Little Wonders and discover toys that bring smiles.
            </p>
          </div>

          <div className="still-life" aria-hidden="true">
            <div className="sun-disc" />

            <div className="product-card product-one">
              <div className="product-shape shape-one" />
              <span>EVERYDAY TOTE</span>
              <b>$38</b>
            </div>

            <div className="product-card product-two">
              <div className="product-shape shape-two" />
              <span>CLASSIC SNEAKER</span>
              <b>$64</b>
            </div>

            <div className="product-card product-three">
              <div className="product-shape shape-three" />
              <span>COLOR POP</span>
              <b>$22</b>
            </div>

            <div className="promo-sticker">
              <strong>10%</strong>
              <span>OFF</span>
            </div>
          </div>

          <div className="benefits">
            <p>SHOP WITH YOUR ACCOUNT</p>

            {benefits.map((benefit, index) => (
              <div className="benefit" key={benefit}>
                <span>
                  {index === 0
                    ? <Star size={12} fill="currentColor" />
                    : `0${index + 1}`}
                </span>

                {benefit}
              </div>
            ))}
          </div>

          <div className="image-caption">
            <span>NEW SEASON, NEW FAVORITES</span>
            <span>SHOP NOW ↗</span>
          </div>
        </aside>
      </section>
    </main>
  );
}

// MAIN APP WITH WONDERBOT
function App() {
  const currentPath = window.location.pathname.replace(/\/+$/, '');
  const isAdminPage = currentPath === '/admin';

  return (
    <>
      <AppContent />

      {!isAdminPage && <Chatbot />}
    </>
  );
}

export default App;
