import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../component/Header";
import Footer from "../component/Footer";
import api from "../utils/AxiosConfig";
import { supportCategories, supportPriorities } from "../utils/support";

function CreateSupportTicket() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    subject: "",
    description: "",
    category: supportCategories[0],
    priority: "medium",
    orderId: "",
  });
  const [files, setFiles] = useState([]);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/user/order/userorders")
      .then((response) => {
        if (active) setOrders(response.data.orders || []);
      })
      .catch((requestError) => {
        if (active && requestError.response?.status !== 404) {
          setOrdersError(
            requestError.response?.data?.message ||
              "Your orders could not be loaded. You can still submit a ticket without linking an order.",
          );
        }
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateField = (event) =>
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value) body.append(key, value);
    });
    files.forEach((file) => body.append("attachments", file));
    try {
      const response = await api.post("/support/tickets", body);
      navigate(`/support/tickets/${response.data.ticket._id}`, {
        state: { created: response.data.ticket.ticketNumber },
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to create your ticket.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Header />
      <main className="container py-5" style={{ maxWidth: 850 }}>
        <Link to="/support" className="text-decoration-none">
          ← Support
        </Link>
        <div className="mt-3 mb-4">
          <h1 className="h2">Create a support ticket</h1>
          <p className="text-muted">
            Include enough detail to help us resolve your issue quickly.
          </p>
        </div>
        {error && <div className="alert alert-danger">{error}</div>}
        <form className="card shadow-sm" onSubmit={submit}>
          <div className="card-body p-4">
            <div className="mb-3">
              <label className="form-label" htmlFor="support-subject">
                Subject
              </label>
              <input
                id="support-subject"
                className="form-control"
                name="subject"
                value={form.subject}
                onChange={updateField}
                minLength={3}
                maxLength={150}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="support-description">
                Description
              </label>
              <textarea
                id="support-description"
                className="form-control"
                name="description"
                value={form.description}
                onChange={updateField}
                rows={6}
                minLength={5}
                maxLength={10000}
                required
              />
            </div>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label" htmlFor="support-category">
                  Category
                </label>
                <select
                  id="support-category"
                  className="form-select form-control"
                  name="category"
                  value={form.category}
                  onChange={updateField}
                >
                  {supportCategories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label" htmlFor="support-priority">
                  Priority
                </label>
                <select
                  id="support-priority"
                  className="form-select form-control"
                  name="priority"
                  value={form.priority}
                  onChange={updateField}
                >
                  {supportPriorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority[0].toUpperCase() + priority.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="support-order">
                Related order <span className="text-muted">(optional)</span>
              </label>
              <select
                id="support-order"
                className="form-select form-control"
                name="orderId"
                value={form.orderId}
                onChange={updateField}
                disabled={ordersLoading}
              >
                <option value="">
                  {ordersLoading ? "Loading your orders…" : "No order selected"}
                </option>
                {orders.map((order) => (
                  <option key={order._id} value={order._id}>
                    {String(order._id).slice(-8)} · {order.orderStatus || "Placed"} · ₹
                    {Number(order.grandTotal || 0).toLocaleString("en-IN")}
                  </option>
                ))}
              </select>
              {ordersError && (
                <small className="form-text text-danger" role="status">
                  {ordersError}
                </small>
              )}
            </div>
            <div className="mb-4">
              <label className="form-label" htmlFor="support-attachments">
                Screenshots or images <span className="text-muted">(optional)</span>
              </label>
              <input
                id="support-attachments"
                className="form-control"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(event) => setFiles(Array.from(event.target.files || []))}
              />
              <small className="form-text text-muted">
                Up to 5 JPEG, PNG, or WebP images, 5 MB each.
              </small>
            </div>
            <button className="btn btn-primary" disabled={submitting}>
              {submitting ? "Submitting…" : "Submit ticket"}
            </button>
          </div>
        </form>
      </main>
      <Footer />
    </>
  );
}

export default CreateSupportTicket;
