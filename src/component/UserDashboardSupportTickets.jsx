import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../utils/AxiosConfig";
import {
  formatSupportDate,
  statusLabel,
  supportCategories,
  supportPriorities,
} from "../utils/support";

const initialForm = {
  subject: "",
  description: "",
  category: supportCategories[0],
  priority: "medium",
};

function UserDashboardSupportTickets() {
  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 0,
  });
  const [form, setForm] = useState(initialForm);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const loadTickets = useCallback(
    async (page = pagination.page) => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("/support/my-tickets", {
          params: { page, limit: pagination.limit },
        });
        setTickets(response.data.tickets || []);
        setPagination(response.data.pagination);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message ||
            "Unable to load your support tickets.",
        );
      } finally {
        setLoading(false);
      }
    },
    [pagination.limit, pagination.page],
  );

  useEffect(() => {
    loadTickets();
  }, [loadTickets, refreshKey]);

  const submitTicket = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFormError("");
    setNotice("");
    try {
      await api.post("/support/tickets", form);
      setForm(initialForm);
      setTicketOpen(false);
      setNotice("Your support ticket was submitted.");
      setPagination((current) => ({ ...current, page: 1 }));
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setFormError(
        requestError.response?.data?.message ||
          "Unable to submit your support ticket.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="support-ticket">
      <button
        type="button"
        className="shop-btn"
        onClick={() => {
          setFormError("");
          setTicketOpen(true);
        }}
      >
        Add New Support
      </button>

      {notice && (
        <div className="alert alert-success mt-3" role="status">
          {notice}
        </div>
      )}
      {error && (
        <div className="alert alert-danger mt-3" role="alert">
          <span>{error}</span>{" "}
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => loadTickets()}
          >
            Retry
          </button>
        </div>
      )}

      <div className={`modal-wrapper ticket ${ticketOpen ? "active" : ""}`}>
        <button
          type="button"
          className="anywhere-away"
          aria-label="Close support ticket form"
          onClick={() => setTicketOpen(false)}
        />
        <div className="login-section account-section modal-main support-ticket-modal">
          <form className="review-form" onSubmit={submitTicket}>
            <div className="review-content">
              <h5 className="comment-title">Add New Ticket</h5>
              <button
                type="button"
                className="close-btn"
                aria-label="Close"
                onClick={() => setTicketOpen(false)}
              >
                <img
                  src="assets/images/homepage-one/close-btn.png"
                  alt=""
                />
              </button>
            </div>
            {formError && (
              <div className="alert alert-danger" role="alert">
                {formError}
              </div>
            )}
            <div className="review-form-name address-form">
              <label htmlFor="support-ticket-subject" className="form-label">
                Subject*
              </label>
              <input
                type="text"
                id="support-ticket-subject"
                className="form-control"
                value={form.subject}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    subject: event.target.value,
                  }))
                }
                minLength={3}
                maxLength={150}
                required
              />
            </div>
            <div className="account-inner-form">
              <div className="review-form-name">
                <label htmlFor="support-ticket-category" className="form-label">
                  Category
                </label>
                <select
                  id="support-ticket-category"
                  className="form-control"
                  value={form.category}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      category: event.target.value,
                    }))
                  }
                >
                  {supportCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div className="review-form-name">
                <label htmlFor="support-ticket-priority" className="form-label">
                  Priority
                </label>
                <select
                  id="support-ticket-priority"
                  className="form-control"
                  value={form.priority}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      priority: event.target.value,
                    }))
                  }
                >
                  {supportPriorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority[0].toUpperCase() + priority.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="review-form-name address-form">
              <label htmlFor="support-ticket-description" className="form-label">
                Description*
              </label>
              <textarea
                id="support-ticket-description"
                className="form-control"
                rows={4}
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                minLength={5}
                maxLength={10000}
                required
              />
            </div>
            <div className="login-btn text-center">
              <button type="submit" className="shop-btn" disabled={submitting}>
                {submitting ? "Submitting…" : "Add Ticket"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-4" role="status">
          <span className="spinner-border text-primary" />
          <p className="mt-2 mb-0">Loading support tickets…</p>
        </div>
      ) : tickets.length === 0 ? (
        !error && <p className="text-center py-4">No support tickets yet.</p>
      ) : (
        <>
          <div className="ticket-section">
            <table>
              <tbody>
                <tr className="table-row table-top-row">
                  <td className="table-wrapper">
                    <h5 className="table-heading">NO</h5>
                  </td>
                  <td className="table-wrapper">
                    <div className="table-wrapper-center">
                      <h5 className="table-heading">TIME</h5>
                    </div>
                  </td>
                  <td className="table-wrapper">
                    <div className="table-wrapper-center">
                      <h5 className="table-heading">REPORT</h5>
                    </div>
                  </td>
                  <td className="table-wrapper">
                    <div className="table-wrapper-center">
                      <h5 className="table-heading">STATUS / ACTION</h5>
                    </div>
                  </td>
                </tr>
                {tickets.map((ticket) => (
                  <tr className="table-row ticket-row" key={ticket._id}>
                    <td className="table-wrapper">
                      <p className="ticker-number">{ticket.ticketNumber}</p>
                    </td>
                    <td className="table-wrapper">
                      <div className="table-wrapper-center">
                        <p className="ticket-date">
                          {formatSupportDate(ticket.createdAt)}
                        </p>
                      </div>
                    </td>
                    <td className="table-wrapper">
                      <div className="table-wrapper-center">
                        <p className="ticket-info">
                          {ticket.subject}
                          <span className="inner-text">{ticket.description}</span>
                          <span className="inner-text">{ticket.category}</span>
                        </p>
                      </div>
                    </td>
                    <td className="table-wrapper">
                      <div className="table-wrapper-center table-wrapper-img">
                        <span className="ticket-date me-2">
                          {statusLabel(ticket.status)}
                        </span>
                        <Link
                          className="comment-img"
                          to={`/support/tickets/${ticket._id}`}
                          aria-label={`View ticket ${ticket.ticketNumber}`}
                          title="View ticket details"
                        >
                          <svg
                            width={18}
                            height={17}
                            viewBox="0 0 18 17"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true"
                          >
                            <path d="M9.34526 0.0234375C12.2264 0.133021 14.9269 1.30005 16.7549 4.04172C18.878 7.22662 18.2288 11.3601 15.1868 13.87C12.3535 16.2076 9.12958 16.6592 5.65976 15.5326C5.41809 15.4537 5.23754 15.4516 5.0071 15.5696C3.56972 16.3032 2.03046 16.7262 0.439223 16.9705C0.315577 16.9893 0.142753 16.923 0.0528284 16.8351C0.000840854 16.7841 0.0268346 16.5747 0.0914679 16.4986C0.912029 15.5403 1.12209 14.3635 1.33847 13.1811C1.42909 12.6855 1.33144 12.2891 1.06799 11.8466C-1.05226 8.27848 0.068284 3.93424 3.68564 1.57994C5.29725 0.530871 7.07607 0.043679 9.34526 0.0234375ZM7.79406 8.08444C7.80179 8.72589 8.33993 9.25705 8.98556 9.25845C9.64384 9.25984 10.189 8.71053 10.1813 8.05373C10.1735 7.40461 9.64665 6.88949 8.98978 6.8881C8.31886 6.8874 7.78633 7.42066 7.79406 8.08444ZM4.80618 6.8874C4.14018 6.87972 3.59009 7.41647 3.5915 8.07118C3.5929 8.70844 4.12894 9.24588 4.77457 9.25845C5.41809 9.27031 5.96326 8.74613 5.97731 8.10259C5.99206 7.42834 5.4778 6.89508 4.80618 6.8874ZM11.9966 8.08235C12.0022 8.72868 12.532 9.25635 13.1797 9.25984C13.8316 9.26333 14.3923 8.70355 14.3838 8.05722C14.3747 7.41298 13.8415 6.89089 13.1895 6.8888C12.5151 6.886 11.991 7.41089 11.9966 8.08235Z" />
                          </svg>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination.totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="shop-btn"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    setPagination((current) => ({
                      ...current,
                      page: current.page - 1,
                    }))
                  }
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="shop-btn"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    setPagination((current) => ({
                      ...current,
                      page: current.page + 1,
                    }))
                  }
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default UserDashboardSupportTickets;
