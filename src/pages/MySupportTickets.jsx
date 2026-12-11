import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../component/Header";
import Footer from "../component/Footer";
import api from "../utils/AxiosConfig";
import { formatSupportDate, statusLabel, supportStatuses } from "../utils/support";

function MySupportTickets() {
  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/support/my-tickets", {
        params: {
          q: search || undefined,
          status: status === "all" ? undefined : status,
          page: pagination.page,
          limit: pagination.limit,
        },
      });
      setTickets(response.data.tickets || []);
      setPagination(response.data.pagination);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to load your tickets.",
      );
    } finally {
      setLoading(false);
    }
  }, [pagination.limit, pagination.page, search, status]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPagination((current) => ({ ...current, page: 1 }));
    setSearch(query.trim());
  };

  const changeStatus = (event) => {
    setStatus(event.target.value);
    setPagination((current) => ({ ...current, page: 1 }));
  };

  return (
    <>
      <Header />
      <main className="container py-5">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <Link to="/support" className="text-decoration-none">
              ← Support
            </Link>
            <h1 className="h2 mt-2 mb-1">My support tickets</h1>
            <p className="text-muted mb-0">Review status and conversations.</p>
          </div>
          <Link className="btn btn-primary" to="/support/create">
            Create ticket
          </Link>
        </div>

        <form className="row g-2 mb-3" onSubmit={submitSearch}>
          <div className="col-md-7">
            <label className="visually-hidden" htmlFor="ticket-search">
              Search tickets
            </label>
            <input
              id="ticket-search"
              className="form-control"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search ticket number or subject"
            />
          </div>
          <div className="col-md-3">
            <label className="visually-hidden" htmlFor="ticket-status-filter">
              Filter by status
            </label>
            <select
              id="ticket-status-filter"
              className="form-select form-control"
              value={status}
              onChange={changeStatus}
            >
              <option value="all">All statuses</option>
              {supportStatuses.map((value) => (
                <option key={value} value={value}>
                  {statusLabel(value)}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2 d-grid">
            <button className="btn btn-outline-primary">Search</button>
          </div>
        </form>

        {error && (
          <div className="alert alert-danger d-flex justify-content-between align-items-center">
            {error}
            <button className="btn btn-sm btn-outline-danger" onClick={loadTickets}>
              Retry
            </button>
          </div>
        )}
        {loading && (
          <div className="text-center py-5" role="status">
            <span className="spinner-border text-primary" />
            <p className="mt-2 mb-0">Loading tickets…</p>
          </div>
        )}
        {!loading && !error && tickets.length === 0 && (
          <div className="card border-0 shadow-sm text-center p-5">
            <h2 className="h5">No tickets found</h2>
            <p className="text-muted">
              Your submitted support requests will appear here.
            </p>
            <Link className="btn btn-primary mx-auto" to="/support/create">
              Create your first ticket
            </Link>
          </div>
        )}
        {!loading && tickets.length > 0 && (
          <>
            <div className="table-responsive card shadow-sm">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Ticket ID</th>
                    <th>Subject</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Updated</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((ticket) => (
                    <tr key={ticket._id}>
                      <td className="fw-semibold">{ticket.ticketNumber}</td>
                      <td>{ticket.subject}</td>
                      <td>{ticket.category}</td>
                      <td className="text-capitalize">{ticket.priority}</td>
                      <td>
                        <span className="badge bg-secondary">
                          {statusLabel(ticket.status)}
                        </span>
                      </td>
                      <td>{formatSupportDate(ticket.createdAt)}</td>
                      <td>{formatSupportDate(ticket.updatedAt)}</td>
                      <td>
                        <Link
                          className="btn btn-sm btn-outline-primary"
                          to={`/support/tickets/${ticket._id}`}
                        >
                          View details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="d-flex justify-content-between align-items-center mt-3">
              <span className="text-muted">
                {pagination.total} ticket{pagination.total === 1 ? "" : "s"}
              </span>
              <div className="btn-group">
                <button
                  className="btn btn-outline-secondary"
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
                  className="btn btn-outline-secondary"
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
          </>
        )}
      </main>
      <Footer />
    </>
  );
}

export default MySupportTickets;
