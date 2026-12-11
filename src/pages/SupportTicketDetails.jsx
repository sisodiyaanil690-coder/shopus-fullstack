import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import Header from "../component/Header";
import Footer from "../component/Footer";
import api from "../utils/AxiosConfig";
import {
  downloadSupportAttachment,
  formatSupportDate,
  statusLabel,
} from "../utils/support";

function SupportTicketDetails() {
  const { ticketId } = useParams();
  const location = useLocation();
  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reopening, setReopening] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(
    location.state?.created
      ? `Ticket ${location.state.created} was created successfully.`
      : "",
  );

  const loadTicket = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(`/support/tickets/${ticketId}`);
      setTicket(response.data.ticket);
      setMessages(response.data.messages || []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to load this ticket.",
      );
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    loadTicket();
  }, [loadTicket]);

  const reopenTicket = async () => {
    setReopening(true);
    setError("");
    try {
      await api.post(`/support/tickets/${ticketId}/reopen`);
      setNotice("Your ticket has been reopened.");
      await loadTicket();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to reopen this ticket.",
      );
    } finally {
      setReopening(false);
    }
  };

  const downloadAttachment = async (attachment) => {
    setError("");
    try {
      await downloadSupportAttachment(
        `/support/tickets/${ticketId}/attachments/${attachment.attachmentId}`,
        attachment.originalName,
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to download attachment.",
      );
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="container py-5 text-center" role="status">
          <span className="spinner-border text-primary" />
          <p className="mt-2">Loading ticket…</p>
        </div>
        <Footer />
      </>
    );
  }

  if (!ticket) {
    return (
      <>
        <Header />
        <main className="container py-5">
          <div className="alert alert-danger">{error || "Ticket not found."}</div>
          <Link to="/support/tickets" className="btn btn-outline-primary">
            Back to my tickets
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="container py-5" style={{ maxWidth: 1000 }}>
        <Link to="/support/tickets" className="text-decoration-none">
          ← My tickets
        </Link>
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mt-3 mb-4">
          <div>
            <div className="text-muted">{ticket.ticketNumber}</div>
            <h1 className="h2 mb-2">{ticket.subject}</h1>
            <span className="badge bg-secondary me-2">
              {statusLabel(ticket.status)}
            </span>
            <span className="badge bg-light text-dark border text-capitalize">
              {ticket.priority}
            </span>
            <div className="small text-muted mt-2">
              {ticket.category} · Created {formatSupportDate(ticket.createdAt)}
            </div>
          </div>
          {ticket.status === "resolved" && (
            <button
              className="btn btn-outline-primary"
              disabled={reopening}
              onClick={reopenTicket}
            >
              {reopening ? "Reopening…" : "Reopen ticket"}
            </button>
          )}
        </div>

        {notice && (
          <div className="alert alert-success alert-dismissible">
            {notice}
            <button
              type="button"
              className="btn-close"
              aria-label="Dismiss"
              onClick={() => setNotice("")}
            />
          </div>
        )}
        {error && <div className="alert alert-danger">{error}</div>}

        <section className="card shadow-sm mb-4">
          <div className="card-header bg-white fw-semibold">Conversation</div>
          <div className="card-body">
            {messages.length === 0 && (
              <p className="text-muted">No messages in this ticket yet.</p>
            )}
            {messages.map((message) => (
              <article
                key={message._id}
                className={`border rounded p-3 mb-3 ${
                  message.senderRole === "admin" ? "bg-light" : ""
                }`}
              >
                <div className="d-flex justify-content-between flex-wrap gap-2 mb-2">
                  <strong>
                    {message.senderRole === "admin" ? "ShopUs Support" : "You"}
                  </strong>
                  <small className="text-muted">
                    {formatSupportDate(message.createdAt)}
                  </small>
                </div>
                <p className="mb-2" style={{ whiteSpace: "pre-wrap" }}>
                  {message.message}
                </p>
                {message.attachments?.map((attachment) => (
                  <button
                    key={attachment.attachmentId}
                    className="btn btn-sm btn-outline-secondary me-2 mb-1"
                    onClick={() => downloadAttachment(attachment)}
                  >
                    Download {attachment.originalName}
                  </button>
                ))}
              </article>
            ))}
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}

export default SupportTicketDetails;
