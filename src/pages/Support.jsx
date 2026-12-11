import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../utils/AxiosConfig";
import Header from "../component/Header";
import Footer from "../component/Footer";
import { formatSupportDate } from "../utils/support";

function Support() {
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/support/activity")
      .then((response) => setActivity(response.data.activity || []))
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message ||
            "Unable to load your support updates.",
        );
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Header />
      <main className="container py-5">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <p className="text-primary fw-semibold mb-1">SHOPUS SUPPORT</p>
            <h1 className="h2 mb-1">How can we help?</h1>
            <p className="text-muted mb-0">
              Create a ticket or follow up on a conversation with our team.
            </p>
          </div>
          <Link className="btn btn-primary" to="/support/create">
            Create a support ticket
          </Link>
        </div>

        <div className="row g-4 mb-5">
          <div className="col-md-6">
            <Link
              to="/support/tickets"
              className="card h-100 text-decoration-none shadow-sm"
            >
              <div className="card-body p-4">
                <h2 className="h5 text-dark">My support tickets</h2>
                <p className="text-muted mb-0">
                  Check ticket status and continue an existing conversation.
                </p>
              </div>
            </Link>
          </div>
          <div className="col-md-6">
            <Link
              to="/support/create"
              className="card h-100 text-decoration-none shadow-sm"
            >
              <div className="card-body p-4">
                <h2 className="h5 text-dark">Contact the support team</h2>
                <p className="text-muted mb-0">
                  Tell us what happened and include screenshots if they help.
                </p>
              </div>
            </Link>
          </div>
        </div>

        <section aria-labelledby="support-updates-heading">
          <h2 id="support-updates-heading" className="h4 mb-3">
            Recent updates
          </h2>
          {loading && (
            <div className="text-center py-4" role="status">
              <span className="spinner-border spinner-border-sm me-2" />
              Loading support updates…
            </div>
          )}
          {error && <div className="alert alert-danger">{error}</div>}
          {!loading && !error && activity.length === 0 && (
            <div className="alert alert-light border">
              No support updates yet. Updates from our team will appear here.
            </div>
          )}
          {!loading &&
            activity.map((item) => (
              <Link
                key={item._id}
                to={`/support/tickets/${item.ticketId}`}
                className="card mb-2 text-decoration-none"
              >
                <div className="card-body d-flex flex-wrap justify-content-between gap-2">
                  <span className="text-dark">
                    <strong>{item.ticketNumber}</strong>
                    {" — "}
                    {item.action === "message_added"
                      ? "Support replied"
                      : `Ticket ${item.action.replaceAll("_", " ")}`}
                  </span>
                  <small className="text-muted">
                    {formatSupportDate(item.createdAt)}
                  </small>
                </div>
              </Link>
            ))}
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Support;
