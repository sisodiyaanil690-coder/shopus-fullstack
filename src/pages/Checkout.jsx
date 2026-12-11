import { Link } from "react-router-dom";

import Footer from "../component/Footer";
import Header from "../component/Header";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/AxiosConfig";
import { notifyCartWishlistUpdated } from "../utils/cartWishlistEvents";

// Load Razorpay Checkout script
const LoadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

function Checkout() {
  return (
    <>
      <Header />
      <CheckoutSection />
      <Footer />
    </>
  );
}

function CheckoutSection() {
  const navigate = useNavigate();
  const [carts, setCarts] = useState([]);

  const [userForm, setUserForm] = useState({
    userId: "",
    name: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    paymentMethod: "COD",
  });

  const [loading, setLoading] = useState(false);

  // Handle form inputs
  const HandleInputChange = (e) => {
    const { name, value } = e.target;

    setUserForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Fetch user profile
  const UserProfile = async () => {
    try {
      const response = await api.get("/users/profile");
      const user = response.data.user;

      setUserForm((prev) => ({
        ...prev,
        userId: user._id || "",
        name: user.username || "",
        phone: user.phone || "",
      }));
    } catch (error) {
      console.error("Failed to load profile:", error.message);
    }
  };

  // Fetch cart products
  const CartFetch = async () => {
    try {
      const response = await api.get("/user/cart/getcart");

      setCarts(response.data.data || []);
    } catch (error) {
      console.error("Failed to fetch cart for checkout:", error.message);
      setCarts([]);
    }
  };

  // Order success handler
  const OrderSuccess = (message) => {
    alert(message);
    navigate("/shop");
  };

  // Verify Razorpay payment on backend
  const VerifyPayment = async (paymentResponse) => {
    try {
      const response = await api.post(
        "/user/order/verify-payment",
        {
          razorpay_order_id:
            paymentResponse.razorpay_order_id,

          razorpay_payment_id:
            paymentResponse.razorpay_payment_id,

          razorpay_signature:
            paymentResponse.razorpay_signature,
        }
      );

      if (response.data.success) {
        setCarts([]);
        notifyCartWishlistUpdated();
        OrderSuccess("Payment successful! Your order has been placed.");
      } else {
        alert(
          response.data.message ||
            "Payment verification failed."
        );
      }
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Payment verification could not be completed. Please check your order status before retrying."
      );
    } finally {
      setLoading(false);
    }
  };

  // Open Razorpay checkout
  const OpenRazorpay = async (orderData) => {
    const scriptLoaded = await LoadRazorpay();

    if (!scriptLoaded) {
      setLoading(false);
      alert("Razorpay could not be loaded. Please try again.");
      return;
    }

    if (!orderData.key || !orderData.order?.id) {
      setLoading(false);
      alert("Payment order details are missing.");
      return;
    }

    const options = {
      key: orderData.key,

      amount: orderData.order.amount,

      currency: orderData.order.currency || "INR",

      name: "Shop us ",

      description: "Purchase Payment",

      order_id: orderData.order.id,

      prefill: {
        name: userForm.name,
        contact: userForm.phone,
      },

      notes: {
        address: userForm.address,
      },

      theme: {
        color: "#a00987",
      },

      handler: async (paymentResponse) => {
        await VerifyPayment(paymentResponse);
      },

      modal: {
        ondismiss: () => {
          setLoading(false);
        },
      },
    };

    try {
      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        setLoading(false);

        alert(
          response.error?.description ||
            "Payment failed. Please try again."
        );
      });

      razorpay.open();
    } catch (error) {
      console.error("Unable to initialize Razorpay checkout:", error.message);
      setLoading(false);
      alert("Unable to open Razorpay checkout.");
    }
  };

  // Submit order
  const HandeinputSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (carts.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    setLoading(true);

    try {
      // Backend gets userId from req.user._id
      const payload = {
        name: userForm.name,
        phone: userForm.phone,
        address: userForm.address,
        city: userForm.city,
        state: userForm.state,
        pincode: userForm.pincode,
        paymentMethod: userForm.paymentMethod,
      };

      // Create order / Razorpay payment order
      const response = await api.post(
        "/user/order/placeorder",
        payload
      );

      if (!response.data.success) {
        setLoading(false);

        alert(
          response.data.message || "Unable to place order."
        );

        return;
      }

      // COD: Backend has already placed the order
      if (userForm.paymentMethod === "COD") {
        setCarts([]);
        notifyCartWishlistUpdated();

        OrderSuccess(
          "Your COD order has been placed successfully!"
        );

        return;
      }

      // Online: Open Razorpay popup
      await OpenRazorpay(response.data);
    } catch (error) {
      setLoading(false);

      alert(
        error.response?.data?.message ||
          "Unable to place order. Please try again."
      );
    }
  };

  // Calculate subtotal
  const subtotal = carts.reduce((sum, item) => {
    return (
      sum +
      Number(item.price || 0) *
        Number(item.quantity || 0)
    );
  }, 0);

  // Match backend shipping calculation
  const shippingCharge = subtotal >= 5000 ? 0 : 40;

  const grandTotal = subtotal + shippingCharge;

  useEffect(() => {
    UserProfile();
    CartFetch();
  }, []);

  return (
    <>
      {/* Page heading */}
      <section className="blog about-blog">
        <div className="container">
          <div className="blog-bradcrum">
            <span>
              <Link to="/">Home</Link>
            </span>

            <span className="devider">/</span>

            <span>
              <Link to="/checkout">Check Out</Link>
            </span>
          </div>

          <div className="blog-heading about-heading">
            <h1 className="heading">Check Out</h1>
          </div>
        </div>
      </section>

      {/* Checkout section */}
      <section className="checkout product footer-padding">
        <div className="container">
          <form onSubmit={HandeinputSubmit}>
            <div className="checkout-section">
              <div className="row gy-5">
                {/* Billing details */}
                <div className="col-lg-6">
                  <div className="checkout-wrapper">
                    <Link to="/login" className="shop-btn">
                      Log into Your Account
                    </Link>

                    <div className="account-section billing-section">
                      <h5 className="wrapper-heading">
                        Billing Details
                      </h5>

                      <div className="review-form">
                        {/* Name */}
                        <div className="account-inner-form">
                          <div className="review-form-name">
                            <label
                              htmlFor="name"
                              className="form-label"
                            >
                              First Name*
                            </label>

                            <input
                              type="text"
                              id="name"
                              name="name"
                              value={userForm.name}
                              onChange={HandleInputChange}
                              className="form-control"
                              placeholder="First Name"
                              required
                            />
                          </div>

                          <input
                            type="hidden"
                            name="userId"
                            value={userForm.userId}
                            readOnly
                          />
                        </div>

                        {/* Phone */}
                        <div className="account-inner-form">
                          <div className="review-form-name">
                            <label
                              htmlFor="phone"
                              className="form-label"
                            >
                              Phone*
                            </label>

                            <input
                              type="tel"
                              id="phone"
                              name="phone"
                              className="form-control"
                              placeholder="Enter phone number"
                              value={userForm.phone}
                              onChange={HandleInputChange}
                              required
                            />
                          </div>
                        </div>

                        {/* City */}
                        <div className="review-form-name">
                          <label
                            htmlFor="city"
                            className="form-label"
                          >
                            Town / City*
                          </label>

                          <input
                            type="text"
                            id="city"
                            name="city"
                            className="form-control"
                            placeholder="Enter your city"
                            value={userForm.city}
                            onChange={HandleInputChange}
                            required
                          />
                        </div>

                        {/* Address */}
                        <div className="review-form-name address-form">
                          <label
                            htmlFor="address"
                            className="form-label"
                          >
                            Address*
                          </label>

                          <input
                            type="text"
                            id="address"
                            name="address"
                            className="form-control"
                            placeholder="Enter your address"
                            value={userForm.address}
                            onChange={HandleInputChange}
                            required
                          />
                        </div>

                        {/* State and pincode */}
                        <div className="account-inner-form city-inner-form">
                          <div className="review-form-name">
                            <label
                              htmlFor="state"
                              className="form-label"
                            >
                              State*
                            </label>

                            <input
                              type="text"
                              id="state"
                              name="state"
                              className="form-control"
                              placeholder="Enter your state"
                              value={userForm.state}
                              onChange={HandleInputChange}
                              required
                            />
                          </div>

                          <div className="review-form-name">
                            <label
                              htmlFor="pincode"
                              className="form-label"
                            >
                              Postcode / ZIP*
                            </label>

                            <input
                              type="text"
                              id="pincode"
                              name="pincode"
                              className="form-control"
                              placeholder="Enter pincode"
                              value={userForm.pincode}
                              onChange={HandleInputChange}
                              required
                            />
                          </div>
                        </div>

                        {/* Payment method */}
                        <div className="review-form-name mt-3">
                          <label
                            htmlFor="paymentMethod"
                            className="form-label"
                          >
                            Payment Method*
                          </label>

                          <select
                            id="paymentMethod"
                            name="paymentMethod"
                            className="form-select"
                            value={userForm.paymentMethod}
                            onChange={HandleInputChange}
                            required
                          >
                            <option value="COD">
                              Cash on Delivery
                            </option>

                            <option value="Razorpay">
                              Online Payment (Razorpay)
                            </option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order summary */}
                <div className="col-lg-6">
                  <div className="checkout-wrapper">
                    <a href="#order-summary" className="shop-btn">
                      Order Details
                    </a>

                    <div className="account-section billing-section">
                      <h5 className="wrapper-heading">
                        Order Summary
                      </h5>

                      <div className="order-summery" id="order-summary">
                        <div className="subtotal product-total">
                          <h5 className="wrapper-heading">
                            PRODUCT
                          </h5>

                          <h5 className="wrapper-heading">
                            TOTAL
                          </h5>
                        </div>

                        <hr />

                        <div className="subtotal product-total">
                          <ul className="product-list">
                            {carts.length > 0 ? (
                              carts.map((item, index) => (
                                <li
                                  key={
                                    item.productId ||
                                    item._id ||
                                    index
                                  }
                                >
                                  <div className="product-info">
                                    <h5 className="wrapper-heading">
                                      {item.name || "Product"}
                                    </h5>

                                    <p className="paragraph">
                                      Quantity: {item.quantity}
                                    </p>

                                    <p className="paragraph">
                                      Price: ₹
                                      {Number(
                                        item.price || 0
                                      ).toFixed(2)}
                                    </p>
                                  </div>

                                  <div className="price">
                                    <h5 className="wrapper-heading">
                                      ₹
                                      {(
                                        Number(item.price || 0) *
                                        Number(item.quantity || 0)
                                      ).toFixed(2)}
                                    </h5>
                                  </div>
                                </li>
                              ))
                            ) : (
                              <li>
                                <div className="product-info">
                                  <p className="paragraph">
                                    Your cart is empty.
                                  </p>
                                </div>
                              </li>
                            )}
                          </ul>
                        </div>

                        <hr />

                        {/* Subtotal */}
                        <div className="subtotal product-total">
                          <h5 className="wrapper-heading">
                            SUBTOTAL
                          </h5>

                          <h5 className="wrapper-heading">
                            ₹{subtotal.toFixed(2)}
                          </h5>
                        </div>

                        {/* Shipping */}
                        <div className="subtotal product-total">
                          <ul className="product-list">
                            <li>
                              <div className="product-info">
                                <p className="paragraph">
                                  SHIPPING
                                </p>

                                <h5 className="wrapper-heading">
                                  {shippingCharge === 0
                                    ? "Free Shipping"
                                    : "Shipping Charge"}
                                </h5>
                              </div>

                              <div className="price">
                                <h5 className="wrapper-heading">
                                  ₹{shippingCharge.toFixed(2)}
                                </h5>
                              </div>
                            </li>
                          </ul>
                        </div>

                        <hr />

                        {/* Grand total */}
                        <div className="subtotal total">
                          <h5 className="wrapper-heading">
                            TOTAL
                          </h5>

                          <h5 className="wrapper-heading price">
                            ₹{grandTotal.toFixed(2)}
                          </h5>
                        </div>

                        {/* Payment display */}
                        <div className="subtotal payment-type">
                          <div className="checkbox-item">
                            <input
                              type="radio"
                              id="cash"
                              name="paymentDisplay"
                              checked={
                                userForm.paymentMethod === "COD"
                              }
                              onChange={() =>
                                setUserForm((prev) => ({
                                  ...prev,
                                  paymentMethod: "COD",
                                }))
                              }
                            />

                            <div className="cash">
                              <h5 className="wrapper-heading">
                                Cash on Delivery
                              </h5>
                            </div>
                          </div>
                        </div>

                        <div className="subtotal payment-type">
                          <div className="checkbox-item">
                            <input
                              type="radio"
                              id="online"
                              name="paymentDisplay"
                              checked={
                                userForm.paymentMethod === "Razorpay"
                              }
                              onChange={() =>
                                setUserForm((prev) => ({
                                  ...prev,
                                  paymentMethod: "Razorpay",
                                }))
                              }
                            />

                            <div className="cash">
                              <h5 className="wrapper-heading">
                                Online Payment (Razorpay)
                              </h5>
                            </div>
                          </div>
                        </div>

                        {/* Submit order */}
                        <button
                          type="submit"
                          className="shop-btn"
                          disabled={loading || carts.length === 0}
                        >
                          {loading
                            ? "Please wait..."
                            : userForm.paymentMethod === "COD"
                              ? "Place Order"
                              : "Pay Now"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                {/* End order summary */}
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}

export default Checkout;
