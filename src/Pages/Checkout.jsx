import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShopContext } from '../Context/ShopContext';
import { useUser } from '../Context/UserContext';
import './Checkout.css';
import API_BASE_URL from '../config/api';

const formatCurrency = (value) => `Rs. ${Number(value || 0).toFixed(2)}`;

const Checkout = () => {
  const {
    cartItems = {},
    getProductById,
    loading,
    setCartItems,
    storeSettings,
  } = useContext(ShopContext);
  const { user } = useUser();

  const [shippingInfo, setShippingInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
  });

  const [deliveryMethod, setDeliveryMethod] = useState('prepaid');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const preorderAdvancePercentage = Number(storeSettings?.preorderAdvancePercentage || 0);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }

    const primaryAddress = Array.isArray(user.addresses) && user.addresses.length > 0
      ? user.addresses[Math.min(Math.max(Number(user.selectedAddressIndex || 0), 0), user.addresses.length - 1)]
      : user.address;

    setShippingInfo((current) => ({
      ...current,
      name: primaryAddress?.fullName || user.name || current.name,
      email: user.email || current.email,
      phone: primaryAddress?.phone || user.phone || current.phone,
      address1: primaryAddress?.address1 || current.address1,
      address2: primaryAddress?.address2 || current.address2,
      city: primaryAddress?.city || current.city,
      state: primaryAddress?.state || current.state,
      postalCode: primaryAddress?.postalCode || current.postalCode,
      country: primaryAddress?.country || current.country,
    }));
  }, [user]);

  const handleInputChange = (event) => {
    setShippingInfo({ ...shippingInfo, [event.target.name]: event.target.value });
  };

  const getCartProducts = () =>
    Object.keys(cartItems)
      .filter((id) => cartItems[id] > 0)
      .map((id) => {
        const product = getProductById(id);
        return product ? { ...product, quantity: cartItems[id] } : null;
      })
      .filter(Boolean);

  if (loading) return <p style={{ padding: '2rem' }}>Loading checkout...</p>;

  const cartProducts = getCartProducts();

  const regularSubtotal = cartProducts
    .filter((product) => !product.preorder)
    .reduce((acc, product) => acc + product.new_price * product.quantity, 0);

  const preorderSubtotal = cartProducts
    .filter((product) => product.preorder)
    .reduce((acc, product) => acc + product.new_price * product.quantity, 0);

  const preorderDueNow = preorderSubtotal * (preorderAdvancePercentage / 100);
  const preorderDueLater = preorderSubtotal - preorderDueNow;
  const subtotal = regularSubtotal + preorderSubtotal;
  const deliveryFee = deliveryMethod === 'prepaid' ? 100 : 200;
  const total = subtotal + deliveryFee;
  const totalDueNow = regularSubtotal + preorderDueNow + deliveryFee;
  const hasPreorderItems = preorderSubtotal > 0;

  const handlePlaceOrder = async () => {
    if (cartProducts.length === 0) return;

    const payload = {
      customer: {
        name: shippingInfo.name,
        email: shippingInfo.email,
        phone: shippingInfo.phone,
        address1: shippingInfo.address1,
        address2: shippingInfo.address2,
        city: shippingInfo.city,
        state: shippingInfo.state,
        postalCode: shippingInfo.postalCode,
        country: shippingInfo.country,
      },
      products: cartProducts.map((product) => ({
        id: product.id,
        name: product.name,
        quantity: product.quantity,
        new_price: product.new_price,
      })),
      deliveryMethod,
      totalAmount: total,
      amountDueNow: totalDueNow,
      amountDueLater: preorderDueLater,
      preorderAdvancePercentage,
      containsPreorder: hasPreorderItems,
      date: new Date().toISOString(),
    };

    try {
      await axios.post(`${API_BASE_URL}/placeorder`, payload);
      setSuccess(true);
      setCartItems({});
      localStorage.removeItem('annie_cart');
      setTimeout(() => navigate('/thank-you'), 1500);
    } catch (error) {
      alert('Failed to place order. Try again.');
      console.error(error);
    }
  };

  return (
    <div className="checkout">
      <h2>Checkout</h2>
      <div className="checkout-container">
        <div className="checkout-left">
          <h3>Shipping Information</h3>
          <form className="checkout-form">
            {[
              'name', 'email', 'phone',
              'address1', 'address2',
              'city', 'state', 'postalCode', 'country',
            ].map((field) => (
              <input
                key={field}
                type="text"
                name={field}
                placeholder={field.replace(/([A-Z])/g, ' $1')}
                value={shippingInfo[field]}
                onChange={handleInputChange}
                required={field !== 'address2'}
              />
            ))}

            <h4>Delivery Method</h4>
            <div className="delivery-options">
              <label>
                <span>Prepaid (Rs.100 delivery charge)</span>
                <input
                  type="radio"
                  name="delivery"
                  value="prepaid"
                  checked={deliveryMethod === 'prepaid'}
                  onChange={() => setDeliveryMethod('prepaid')}
                />
              </label>
              <label>
                <span>Cash on Delivery (Rs.200 delivery charge)</span>
                <input
                  type="radio"
                  name="delivery"
                  value="cod"
                  checked={deliveryMethod === 'cod'}
                  onChange={() => setDeliveryMethod('cod')}
                />
              </label>
            </div>
          </form>
        </div>

        <div className="checkout-right">
          <h3>Order Summary</h3>
          {cartProducts.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <>
              <div className="summary-items">
                {cartProducts.map((product) => (
                  <div key={product.id} className="summary-item">
                    <span>
                      {product.name} x {product.quantity}
                      {product.preorder ? ` (${preorderAdvancePercentage}% now, ${100 - preorderAdvancePercentage}% later)` : ''}
                    </span>
                    <span>{formatCurrency(product.new_price * product.quantity)}</span>
                  </div>
                ))}
              </div>
              <hr />
              <div className="summary-total">
                <div><span>Regular items</span><span>{formatCurrency(regularSubtotal)}</span></div>
                {hasPreorderItems ? (
                  <>
                    <div><span>Pre-order total</span><span>{formatCurrency(preorderSubtotal)}</span></div>
                    <div><span>Pre-order due now ({preorderAdvancePercentage}%)</span><span>{formatCurrency(preorderDueNow)}</span></div>
                    <div><span>Pre-order due later</span><span>{formatCurrency(preorderDueLater)}</span></div>
                  </>
                ) : null}
                <div><span>Delivery</span><span>{formatCurrency(deliveryFee)}</span></div>
                <div><span>Order total</span><span>{formatCurrency(total)}</span></div>
                <div><strong>Pay now</strong><strong>{formatCurrency(totalDueNow)}</strong></div>
              </div>
              {hasPreorderItems ? (
                <p className="checkout-preorder-note">
                  This order contains pre-order items. You will pay {preorderAdvancePercentage}% now and the remaining {100 - preorderAdvancePercentage}% later.
                </p>
              ) : null}
              <button onClick={handlePlaceOrder}>Place Order</button>
              {success && <p className="success-msg">Order placed! Redirecting...</p>}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Checkout;
