import { Link } from "react-router-dom";

import  { useState, useEffect } from "react";
import api from "../utils/AxiosConfig";

function Userorders() {
  const [userOrders, setUserOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const UsersOrders = async () => {
    try {
      const response = await api.get("/user/order/userorders");

      setUserOrders(
        Array.isArray(response.data?.orders)
          ? response.data.orders
          : []
      );
    } catch (error) {
      console.error("Orders Error:", error.response?.data || error);

      setError(
        error.response?.data?.message || "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    UsersOrders();
  }, []);

  const money = (amount) =>
    `₹ ${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <p className="mt-2">Loading your orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setLoading(true);
            UsersOrders();
          }}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="container-fluid bg-light py-4">
      <div className="container">
        {/* Page Heading */}


        <div className="row g-4">
          {/* Sidebar */}

          {/* Orders */}
          <div className="col-lg-12">
            {userOrders.length === 0 ? (
              <div className="card border-0 shadow-sm text-center p-5">
                <i className="bi bi-bag-x display-3 text-secondary" />
                <h4 className="mt-3">No Orders Yet</h4>
                <p className="text-secondary">
                  Your orders will appear here after checkout.
                </p>
                <Link to="/shop" className="btn btn-primary mx-auto">
                  Continue Shopping
                </Link>
              </div>
            ) : (
              userOrders.map((order) => (
                <div
                  className="card border-0 shadow-sm rounded-3 mb-4 overflow-hidden"
                  key={order._id}
                >
                  {/* Order Summary */}
                  <div className="card-body bg-white">
                    <div className="row g-3 align-items-center">
                      <div className="col-md-5">
                        <div className="d-flex align-items-center gap-3">
                          <i className="bi bi-receipt fs-2 text-primary" />
                          <div>
                            <div className="fw-bold">
                              Order ID: #{String(order._id).slice(-8).toUpperCase()}
                            </div>
                            <small className="text-secondary">
                              Placed on:{" "}
                              {order.createdAt
                                ? new Date(order.createdAt).toLocaleString("en-IN")
                                : order.add_At || "Date unavailable"}
                            </small>
                          </div>
                        </div>
                      </div>

                      <div className="col-6 col-md-2">
                        <small className="text-secondary d-block">
                          Payment Method
                        </small>
                        <span className="fw-semibold">
                          {order.paymentMethod || "COD"}
                        </span>
                      </div>

                      <div className="col-6 col-md-2">
                        <small className="text-secondary d-block">
                          Payment Status
                        </small>
                        <span
                          className={`badge rounded-pill ${
                            order.paymentStatus === "Paid"
                              ? "text-bg-success"
                              : "text-bg-warning"
                          }`}
                        >
                          {order.paymentStatus || "Pending"}
                        </span>
                      </div>

                      <div className="col-md-3">
                        <small className="text-secondary d-block">
                          Grand Total
                        </small>
                        <h5 className="text-primary fw-bold mb-0">
                          {money(order.grandTotal)}
                        </h5>
                      </div>
                    </div>
                  </div>

                  {/* Products Table */}
                  <div className="px-3 pb-3">
                    <div className="table-responsive border rounded-3">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th className="py-3">PRODUCT</th>
                            <th>PRICE</th>
                            <th>QUANTITY</th>
                            <th>TOTAL</th>
                            <th>STATUS</th>
                          </tr>
                        </thead>

                        <tbody>
                          {(order.items || []).map((item, index) => (
                            <tr
                              key={`${order._id}-${item.productId}-${index}`}
                            >
                              <td>
                                <div className="d-flex align-items-center gap-3">
                                  <img
                                    src={
                                      item.imgurl ||
                                      "assets/images/homepage-one/product-img/product-img-1.webp"
                                    }
                                    alt={item.name || "Product"}
                                    className="rounded border"
                                    style={{
                                      width: "60px",
                                      height: "60px",
                                      objectFit: "contain",
                                    }}
                                  />
                                  <span className="fw-semibold">
                                    {item.name || "Product"}
                                  </span>
                                </div>
                              </td>

                              <td className="fw-semibold">
                                {money(item.price)}
                              </td>

                              <td>
                                <span className="badge text-bg-light border px-3 py-2">
                                  {item.quantity}
                                </span>
                              </td>

                              <td className="fw-bold">
                                {money(
                                  item.total ??
                                    Number(item.price || 0) *
                                      Number(item.quantity || 0)
                                )}
                              </td>

                              <td>
                                <span className="badge text-bg-success rounded-pill">
                                  {order.orderStatus || "Placed"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Order Footer */}
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 border rounded-3 mt-2 p-3">
                      <span className="text-secondary">
                        <i className="bi bi-box-seam me-2" />
                        Items: {(order.items || []).length}
                      </span>

                      <div className="text-end">
                        <div className="text-secondary small">
                          Subtotal: {money(order.subtotal)}
                        </div>
                        <div className="text-secondary small">
                          Shipping: {money(order.shippingCharge)}
                        </div>
                        <h6 className="fw-bold text-primary mb-0 mt-1">
                          Grand Total: {money(order.grandTotal)}
                        </h6>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Userorders;
