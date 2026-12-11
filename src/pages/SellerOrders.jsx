import { useCallback, useEffect, useState } from "react";
import api from "../utils/AxiosConfig";

function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [selectedItemKey, setSelectedItemKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchSellerOrders = useCallback(async (page = 1) => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/seller/orders/count", {
        params: { page },
      });
      const fetchedOrders = response.data?.orders;

      if (
        !Array.isArray(fetchedOrders) ||
        fetchedOrders.some((order) => !order || !Array.isArray(order.items))
      ) {
        throw new Error("The server returned invalid order data.");
      }

      setOrders(fetchedOrders);
      setSelectedItemKey("");
      setCurrentPage(response.data.page || page);
      setTotalPages(response.data.totalPages || 1);
    } catch (fetchError) {
      console.error(
        "Seller orders fetch error:",
        fetchError.response?.data || fetchError
      );
      setError(
        fetchError.response?.data?.message || "Unable to load seller orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSellerOrders();
  }, [fetchSellerOrders]);

  const money = (amount) =>
    `₹ ${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <p className="mt-2">Loading orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-4">
        <div className="alert alert-danger">{error}</div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={fetchSellerOrders}
        >
          Try again
        </button>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h4>No orders received yet</h4>
        <p className="text-secondary mb-0">
          Orders for your products will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0">Orders Received</h4>
        <button
          type="button"
          className="btn btn-outline-primary"
          onClick={fetchSellerOrders}
        >
          Refresh
        </button>
      </div>

      {orders.map((order, orderIndex) => {
        const address =
          order.address && typeof order.address === "object"
            ? order.address
            : {};
        const deliveryAddress = [
          address.address,
          address.city,
          address.state,
          address.pincode,
        ]
          .filter(Boolean)
          .join(", ");

        return (
          <article
            className="card border-0 shadow-sm rounded-3 mb-4"
            key={order._id || `order-${orderIndex}`}
          >
            <div className="card-header bg-white py-3">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <strong>
                    Order #{String(order._id || "").slice(-8).toUpperCase()}
                  </strong>
                  <div className="small text-secondary">
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleString("en-IN")
                      : order.add_At || "Date unavailable"}
                  </div>
                </div>
                <span className="badge text-bg-primary">
                  {order.orderStatus || "Placed"}
                </span>
              </div>
            </div>

            <div className="card-body">
              {order.items.map((item, itemIndex) => {
                const itemKey = `${order._id || orderIndex}-${
                  item.productId || itemIndex
                }-${itemIndex}`;
                const isSelected = selectedItemKey === itemKey;

                return (
                  <div
                    className="border rounded-3 p-3 mb-3"
                    key={itemKey}
                  >
                    <button
                      type="button"
                      className="btn btn-link text-start text-decoration-none text-dark p-0 w-100"
                      aria-expanded={isSelected}
                      onClick={() =>
                        setSelectedItemKey(isSelected ? "" : itemKey)
                      }
                    >
                      <span className="d-flex flex-wrap align-items-center gap-3">
                        <img
                          src={
                            item.imgurl ||
                            "assets/images/homepage-one/product-img/product-img-1.webp"
                          }
                          alt={item.name || "Product"}
                          className="rounded border"
                          style={{
                            width: "64px",
                            height: "64px",
                            objectFit: "contain",
                          }}
                        />
                        <span className="flex-grow-1">
                          <span className="fw-semibold d-block">
                            {item.name || "Product"}
                          </span>
                          <span className="small text-secondary">
                            Quantity: {item.quantity || 0} · Unit price:{" "}
                            {money(item.price)}
                          </span>
                        </span>
                        <span className="fw-bold">
                          {money(
                            item.total ??
                              Number(item.price || 0) *
                                Number(item.quantity || 0)
                          )}
                        </span>
                        <span className="small text-primary">
                          {isSelected
                            ? "Hide customer details"
                            : "View customer details"}
                        </span>
                      </span>
                    </button>

                    {isSelected && (
                      <div className="mt-3 pt-3 border-top">
                        <h6>Customer details</h6>
                        <div className="row g-2">
                          <div className="col-sm-6">
                            <span className="text-secondary">Name:</span>{" "}
                            {address.name || "Not provided"}
                          </div>
                          <div className="col-sm-6">
                            <span className="text-secondary">Phone:</span>{" "}
                            {address.phone || "Not provided"}
                          </div>
                          <div className="col-12">
                            <span className="text-secondary">
                              Delivery address:
                            </span>{" "}
                            {deliveryAddress || "Not provided"}
                          </div>
                          <div className="col-sm-6">
                            <span className="text-secondary">
                              Payment method:
                            </span>{" "}
                            {order.paymentMethod || "Not provided"}
                          </div>
                          <div className="col-sm-6">
                            <span className="text-secondary">
                              Payment status:
                            </span>{" "}
                            {order.paymentStatus || "Not provided"}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

            </div>
          </article>
        );
      })}

      {totalPages > 1 && (
        <div className="d-flex justify-content-center align-items-center gap-3">
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={() => fetchSellerOrders(currentPage - 1)}
            disabled={loading || currentPage <= 1}
          >
            Previous
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={() => fetchSellerOrders(currentPage + 1)}
            disabled={loading || currentPage >= totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default SellerOrders;
