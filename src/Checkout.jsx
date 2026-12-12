
import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  ShoppingBag,
  MapPin,
  CreditCard,
  CheckCircle2,
  Pencil,
  Trash2
} from 'lucide-react';
import './Checkout.css';

const ADDRESS_KEY = 'little-wonders-delivery-address';

const emptyAddress = {
  name: '',
  phone: '',
  address: '',
  city: '',
  pincode: ''
};

// Load saved addresses
const loadAddresses = () => {
  try {
    const saved = localStorage.getItem(ADDRESS_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    return [];
  }
};

function Checkout({
  cart,
  buyNow = false,
  onBack,
  onOrderSuccess,
  onRazorpaySuccess
}) {
  const [savedAddresses, setSavedAddresses] = useState(loadAddresses);

  const [selectedAddressIndex, setSelectedAddressIndex] = useState(
    () => loadAddresses().length > 0 ? 0 : null
  );

  const [showAddressForm, setShowAddressForm] = useState(
    () => loadAddresses().length === 0
  );

  const [form, setForm] = useState({ ...emptyAddress });
  const [editingIndex, setEditingIndex] = useState(null);
  const [payment, setPayment] = useState('Cash on Delivery');
  const [processing, setProcessing] = useState(false);

  const total = cart.reduce(
    (sum, item) => sum + item.price * (item.quantity || 1),
    0
  );

  // Update form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  };

  // Validate address
  const validateAddress = (address) => {
    if (
      !address.name.trim() ||
      !address.phone.trim() ||
      !address.address.trim() ||
      !address.city.trim() ||
      !address.pincode.trim()
    ) {
      alert('Please fill in all delivery details.');
      return false;
    }

    if (!/^[6-9]\d{9}$/.test(address.phone)) {
      alert('Please enter a valid 10-digit mobile number.');
      return false;
    }

    if (!/^\d{6}$/.test(address.pincode)) {
      alert('Please enter a valid 6-digit PIN code.');
      return false;
    }

    return true;
  };

  // Save addresses to localStorage
  const updateAddressStorage = (addresses) => {
    try {
      localStorage.setItem(
        ADDRESS_KEY,
        JSON.stringify(addresses)
      );

      setSavedAddresses(addresses);
      return true;
    } catch {
      alert('Could not save your address.');
      return false;
    }
  };

  // Save new address or update existing address
  const handleSaveAddress = () => {
    if (!validateAddress(form)) return;

    let updatedAddresses;

    if (editingIndex !== null) {
      updatedAddresses = savedAddresses.map((address, index) =>
        index === editingIndex ? { ...form } : address
      );
    } else {
      updatedAddresses = [
        ...savedAddresses,
        { ...form }
      ];
    }

    if (updateAddressStorage(updatedAddresses)) {
      const savedIndex = editingIndex !== null
        ? editingIndex
        : updatedAddresses.length - 1;

      setSelectedAddressIndex(savedIndex);
      setForm({ ...emptyAddress });
      setEditingIndex(null);
      setShowAddressForm(false);

      alert(
        editingIndex !== null
          ? 'Address updated successfully!'
          : 'Delivery address saved successfully!'
      );
    }
  };

  // Select saved address
  const handleSelectAddress = (index) => {
    setSelectedAddressIndex(index);
  };

  // Edit saved address
  const handleEditAddress = (index) => {
    setForm({ ...savedAddresses[index] });
    setEditingIndex(index);
    setShowAddressForm(true);
  };

  // Delete saved address
  const handleDeleteAddress = (index) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this address?'
    );

    if (!confirmDelete) return;

    const updatedAddresses = savedAddresses.filter(
      (_, i) => i !== index
    );

    if (updateAddressStorage(updatedAddresses)) {
      if (updatedAddresses.length === 0) {
        setSelectedAddressIndex(null);
        setForm({ ...emptyAddress });
        setShowAddressForm(true);
      } else if (selectedAddressIndex === index) {
        setSelectedAddressIndex(0);
      } else if (selectedAddressIndex > index) {
        setSelectedAddressIndex(selectedAddressIndex - 1);
      }

      alert('Address deleted successfully!');
    }
  };

  // Add new address
  const handleAddNewAddress = () => {
    setForm({ ...emptyAddress });
    setEditingIndex(null);
    setShowAddressForm(true);
  };

  // Back to saved addresses
  const handleBackToSaved = () => {
    setShowAddressForm(false);
    setForm({ ...emptyAddress });
    setEditingIndex(null);

    if (savedAddresses.length > 0 && selectedAddressIndex === null) {
      setSelectedAddressIndex(0);
    }
  };

  // Load Razorpay checkout script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const scriptUrl =
        'https://checkout.razorpay.com/v1/checkout.js';

      const existingScript = document.querySelector(
        `script[src="${scriptUrl}"]`
      );

      if (existingScript) {
        existingScript.addEventListener(
          'load',
          () => resolve(true),
          { once: true }
        );

        existingScript.addEventListener(
          'error',
          () => resolve(false),
          { once: true }
        );

        return;
      }

      const script = document.createElement('script');
      script.src = scriptUrl;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  // COD and Razorpay order handling
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (processing) return;

    if (cart.length === 0) {
      alert('Your order has no products!');
      onBack();
      return;
    }

    const deliveryAddress = showAddressForm
      ? form
      : savedAddresses[selectedAddressIndex];

    if (!deliveryAddress || !validateAddress(deliveryAddress)) {
      return;
    }

    const checkoutOrder = {
      customer: { ...deliveryAddress },
      payment,
      total,
      items: cart.map(item => ({ ...item })),
      buyNow: Boolean(buyNow)
    };

    // CASH ON DELIVERY
    if (payment === 'Cash on Delivery') {
      if (typeof onOrderSuccess === 'function') {
        await onOrderSuccess(checkoutOrder);
      }
      return;
    }

    // RAZORPAY PAYMENT
    setProcessing(true);

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error(
          'Your login session has expired. Please login again.'
        );
      }

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded || !window.Razorpay) {
        throw new Error(
          'Unable to load Razorpay checkout. Check your internet connection.'
        );
      }

      // STEP 1: CREATE RAZORPAY ORDER
      const createResponse = await fetch(
        'https://reglogbackendapp.onrender.com/api/payments/create-order',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            customer: { ...deliveryAddress },
            items: cart.map(item => ({
              productId: item.id,
              productName: item.name,
              price: item.price,
              image: item.image,
              quantity: item.quantity || 1
            })),
            total,
            totalAmount: total,
            buyNow: Boolean(buyNow)
          })
        }
      );

      if (
        createResponse.status === 401 ||
        createResponse.status === 403
      ) {
        throw new Error(
          'Your login session is invalid. Please login again.'
        );
      }

      if (!createResponse.ok) {
        const errorText = await createResponse.text();

        throw new Error(
          errorText || 'Unable to create Razorpay order.'
        );
      }

      const createdOrder = await createResponse.json();

      const razorpayOrderId =
        createdOrder.razorpayOrderId ||
        createdOrder.razorpay_order_id ||
        createdOrder.order_id ||
        createdOrder.orderId;

      const razorpayKey =
        createdOrder.key ||
        createdOrder.keyId ||
        createdOrder.razorpayKey ||
        createdOrder.razorpay_key;

      const razorpayAmount =
        createdOrder.amount ??
        createdOrder.amountInPaise ??
        Math.round(total * 100);

      if (
        !razorpayOrderId ||
        !razorpayKey ||
        !razorpayAmount
      ) {
        throw new Error(
          'The create-order response must contain the Razorpay order ID, amount and key. Check the JSON property names returned by PaymentController.'
        );
      }

      // STEP 2: OPEN RAZORPAY CHECKOUT
      const options = {
        key: razorpayKey,
        amount: razorpayAmount,
        currency: createdOrder.currency || 'INR',
        name: 'Little Wonders',
        description: buyNow
          ? 'Direct purchase of toy'
          : 'Purchase of toys',
        order_id: razorpayOrderId,

        prefill: {
          name: deliveryAddress.name,
          contact: deliveryAddress.phone
        },

        theme: {
          color: '#c45d65'
        },

        // STEP 3: VERIFY PAYMENT
        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await fetch(
              'https://reglogbackendapp.onrender.com/api/payments/verify',
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                  orderId:
                    createdOrder.internalOrderId ??
                    createdOrder.id ??
                    createdOrder.orderId,

                  razorpayOrderId:
                    paymentResponse.razorpay_order_id,

                  razorpayPaymentId:
                    paymentResponse.razorpay_payment_id,

                  razorpaySignature:
                    paymentResponse.razorpay_signature,

                  razorpay_order_id:
                    paymentResponse.razorpay_order_id,

                  razorpay_payment_id:
                    paymentResponse.razorpay_payment_id,

                  razorpay_signature:
                    paymentResponse.razorpay_signature,

                  buyNow: Boolean(buyNow)
                })
              }
            );

            if (!verifyResponse.ok) {
              const errorText = await verifyResponse.text();

              throw new Error(
                errorText || 'Payment verification failed.'
              );
            }

            const responseText = await verifyResponse.text();

            let verificationResult = {};

            if (responseText) {
              try {
                verificationResult = JSON.parse(responseText);
              } catch {
                verificationResult = {
                  message: responseText
                };
              }
            }

            if (typeof onRazorpaySuccess !== 'function') {
              throw new Error(
                'Payment was verified, but the success page handler is unavailable.'
              );
            }

            await onRazorpaySuccess(
              verificationResult,
              checkoutOrder
            );

          } catch (error) {
            console.error(
              'Razorpay verification error:',
              error
            );

            alert(
              'Payment verification could not be completed: ' +
              error.message +
              '\nDo not retry payment until you check the order status.'
            );

          } finally {
            setProcessing(false);
          }
        },

        modal: {
          ondismiss: () => {
            setProcessing(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on('payment.failed', (response) => {
        console.error(
          'Razorpay payment failed:',
          response.error
        );

        alert(
          response.error?.description ||
          'Payment failed. You can try again.'
        );

        setProcessing(false);
      });

      razorpay.open();

    } catch (error) {
      console.error('Razorpay checkout error:', error);

      alert(
        error.message ||
        'Unable to start Razorpay payment.'
      );

      setProcessing(false);
    }
  };

  return (
    <div className="checkout-page">

      <header className="checkout-header">
        <h2>🧸 Little Wonders</h2>

        <button type="button" onClick={onBack}>
          <ArrowLeft size={17} />
          {buyNow ? 'Back to Shop' : 'Back to Cart'}
        </button>
      </header>

      <main className="checkout-container">

        <h1>
          {buyNow ? 'Buy Now – Complete Your Order 🎁' : 'Complete Your Order 🎁'}
        </h1>

        <p className="checkout-subtitle">
          {buyNow
            ? 'You are purchasing your selected toy directly.'
            : 'Just a few more details before your toys reach you!'}
        </p>

        <div className="checkout-layout">

          <form
            className="checkout-form"
            onSubmit={handleSubmit}
          >

            <h2>
              <MapPin size={21} />
              Delivery Information
            </h2>

            {/* SAVED ADDRESSES */}
            {!showAddressForm && savedAddresses.length > 0 && (

              <div style={{ marginBottom: '25px' }}>

                <h3 style={{ marginBottom: '15px' }}>
                  Saved Addresses
                </h3>

                {savedAddresses.map((address, index) => {

                  const isSelected =
                    selectedAddressIndex === index;

                  return (

                    <div
                      key={index}
                      style={{
                        padding: '18px',
                        marginBottom: '14px',
                        border: isSelected
                          ? '2px solid #c45d65'
                          : '1px solid #e5d5d5',
                        borderRadius: '12px',
                        background: isSelected
                          ? '#fff5f5'
                          : '#ffffff'
                      }}
                    >

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '10px'
                        }}
                      >

                        <strong style={{ fontSize: '16px' }}>
                          <MapPin
                            size={16}
                            style={{
                              display: 'inline',
                              marginRight: '7px',
                              verticalAlign: 'middle'
                            }}
                          />
                          Delivery Address {index + 1}
                        </strong>

                        {isSelected && (
                          <CheckCircle2
                            color="#c45d65"
                            size={21}
                          />
                        )}

                      </div>

                      <p style={{ margin: '5px 0' }}>
                        <strong>{address.name}</strong>
                      </p>

                      <p style={{ margin: '5px 0' }}>
                        {address.phone}
                      </p>

                      <p style={{ margin: '5px 0' }}>
                        {address.address}
                      </p>

                      <p style={{ margin: '5px 0' }}>
                        {address.city} - {address.pincode}
                      </p>

                      <button
                        type="button"
                        onClick={() => handleSelectAddress(index)}
                        style={{
                          display: 'flex',
                          width: '100%',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          border: 'none',
                          borderTop: '1px solid #eadada',
                          marginTop: '12px',
                          padding: '12px 0',
                          background: 'transparent',
                          color: '#c45d65',
                          fontWeight: 'bold',
                          cursor: 'pointer'
                        }}
                      >

                        <span>
                          {isSelected
                            ? 'Selected for this order'
                            : 'Deliver to this address'}
                        </span>

                        <ArrowRight size={19} />

                      </button>

                      <div
                        style={{
                          display: 'flex',
                          gap: '12px',
                          marginTop: '5px'
                        }}
                      >

                        <button
                          type="button"
                          onClick={() => handleEditAddress(index)}
                          style={{
                            flex: 1,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '7px',
                            padding: '10px',
                            border: '1px solid #c45d65',
                            borderRadius: '8px',
                            background: '#fff',
                            color: '#c45d65',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                          }}
                        >
                          <Pencil size={16} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(index)}
                          style={{
                            flex: 1,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '7px',
                            padding: '10px',
                            border: '1px solid #dc6b6b',
                            borderRadius: '8px',
                            background: '#fff',
                            color: '#dc5555',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                          }}
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>

                      </div>

                    </div>

                  );
                })}

                <button
                  type="button"
                  onClick={handleAddNewAddress}
                  style={{
                    display: 'flex',
                    width: '100%',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '15px',
                    background: '#fcebed',
                    color: '#c45d65',
                    border: '1px dashed #c45d65',
                    borderRadius: '10px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    fontSize: '15px'
                  }}
                >

                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <Plus size={19} />
                    Add New Delivery Address
                  </span>

                  <ArrowRight size={19} />

                </button>

              </div>

            )}

            {/* ADD / EDIT ADDRESS FORM */}
            {showAddressForm && (

              <div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '15px'
                  }}
                >

                  <h3>
                    {editingIndex !== null
                      ? 'Edit Delivery Address'
                      : savedAddresses.length > 0
                        ? 'New Delivery Address'
                        : 'Enter Delivery Address'}
                  </h3>

                  {savedAddresses.length > 0 && (

                    <button
                      type="button"
                      onClick={handleBackToSaved}
                      style={{
                        border: 'none',
                        background: 'none',
                        color: '#c45d65',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                      }}
                    >
                      <ArrowLeft
                        size={14}
                        style={{ verticalAlign: 'middle' }}
                      />
                      Back to Saved
                    </button>

                  )}

                </div>

                <label>Full Name</label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />

                <label>Mobile Number</label>

                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  maxLength="10"
                  inputMode="numeric"
                  required
                />

                <label>Delivery Address</label>

                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="House number, street, area"
                  required
                />

                <div className="checkout-fields">

                  <div>
                    <label>City</label>

                    <input
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                      required
                    />
                  </div>

                  <div>
                    <label>PIN Code</label>

                    <input
                      type="text"
                      name="pincode"
                      value={form.pincode}
                      onChange={handleChange}
                      placeholder="6-digit PIN"
                      maxLength="6"
                      inputMode="numeric"
                      required
                    />
                  </div>

                </div>

                <button
                  type="button"
                  onClick={handleSaveAddress}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    background: '#fcebed',
                    color: '#c45d65',
                    border: 'none',
                    padding: '12px 18px',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    margin: '15px 0 20px',
                    width: '100%'
                  }}
                >
                  {editingIndex !== null
                    ? <Pencil size={17} />
                    : <MapPin size={17} />}

                  {editingIndex !== null
                    ? 'Update Address'
                    : 'Save New Address'}

                </button>

              </div>

            )}

            {/* PAYMENT METHOD */}
            <h2>
              <CreditCard size={21} />
              Payment Method
            </h2>

            <label className="payment-option">

              <input
                type="radio"
                name="payment"
                value="Cash on Delivery"
                checked={payment === 'Cash on Delivery'}
                onChange={(e) => setPayment(e.target.value)}
              />

              Cash on Delivery

            </label>

            <label className="payment-option">

              <input
                type="radio"
                name="payment"
                value="Razorpay"
                checked={payment === 'Razorpay'}
                onChange={(e) => setPayment(e.target.value)}
              />

              Pay Online (Razorpay)

            </label>

            <button
              type="submit"
              className="place-order-button"
              disabled={processing}
            >
              {processing
                ? 'Please wait...'
                : payment === 'Razorpay'
                  ? `Pay ₹${total} with Razorpay`
                  : buyNow
                    ? `Buy Now – ₹${total}`
                    : `Place Order – ₹${total}`}
            </button>

          </form>

          {/* ORDER SUMMARY */}
          <aside className="checkout-summary">

            <h2>
              <ShoppingBag size={21} />
              {buyNow ? 'Selected Product' : 'Your Order'}
            </h2>

            {cart.map((item) => (

              <div
                className="checkout-product"
                key={item.id}
              >

                <img
                  src={item.image}
                  alt={item.name}
                />

                <div>
                  <strong>{item.name}</strong>

                  <p>
                    Quantity: {item.quantity || 1}
                  </p>
                </div>

                <strong>
                  ₹{item.price * (item.quantity || 1)}
                </strong>

              </div>

            ))}

            <div className="checkout-total">

              <span>Total Amount</span>

              <strong>₹{total}</strong>

            </div>

            <p>
              🎈 Thank you for shopping with Little Wonders!
            </p>

          </aside>

        </div>

      </main>

    </div>
  );
}

export default Checkout;
