import { useRef, useState } from "react";
import Breadcrumb from "../component/Breadcrumb";
import Footer from "../component/Footer";
import Header from "../component/Header";
import api from "../utils/AxiosConfig";
import "./Contact.css";

const initialFields = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

const validateFields = (fields) => {
  const errors = {};
  const name = fields.name.trim();
  const email = fields.email.trim();
  const phone = fields.phone.trim();
  const subject = fields.subject.trim();
  const message = fields.message.trim();

  if (!name) errors.name = "Enter your full name.";
  else if (name.length > 100) errors.name = "Name must be 100 characters or fewer.";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  } else if (email.length > 254) {
    errors.email = "Email must be 254 characters or fewer.";
  }
  if (!phone || !/^(?:\+91[\s-]?)?[6-9]\d{9}$/.test(phone)) {
    errors.phone = "Enter a valid Indian mobile number.";
  }
  if (!subject) errors.subject = "Enter a subject.";
  else if (subject.length > 150) {
    errors.subject = "Subject must be 150 characters or fewer.";
  }
  if (!message) errors.message = "Enter a message.";
  else if (message.length > 5000) {
    errors.message = "Message must be 5,000 characters or fewer.";
  }
  return errors;
};

function Contact() {
  const [fields, setFields] = useState(initialFields);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const updateField = (event) => {
    const { name, value } = event.target;
    setFields((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setNotice(null);
  };

  const submitRequest = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const validationErrors = validateFields(fields);
    setErrors(validationErrors);
    setNotice(null);
    if (Object.keys(validationErrors).length) return;

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const response = await api.post("/contact", {
        name: fields.name.trim(),
        email: fields.email.trim(),
        phone: fields.phone.trim(),
        subject: fields.subject.trim(),
        message: fields.message.trim(),
      });
      if (response.status !== 201 || !response.data?.success || !response.data?.requestId) {
        throw new Error("The server did not confirm that your request was saved.");
      }
      setFields(initialFields);
      setErrors({});
      setNotice({
        type: "success",
        message: "Your contact request has been submitted successfully.",
      });
    } catch (requestError) {
      const backendErrors = requestError.response?.data?.errors;
      if (backendErrors && typeof backendErrors === "object") {
        setErrors(backendErrors);
      }
      setNotice({
        type: "error",
        message:
          requestError.response?.data?.message ||
          requestError.message ||
          "Unable to submit your request. Please try again.",
      });
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const renderError = (field) =>
    errors[field] ? (
      <small id={`contact-${field}-error`} className="contact-field-error" role="alert">
        {errors[field]}
      </small>
    ) : null;

  return (
    <>
      <Header />
      <Breadcrumb name="Contact" />
      <section className="contact product footer-padding">
        <div className="container">
          <div className="contact-section contact-page">
            <div className="row gy-5">
              <div className="col-lg-6">
                <div className="contact-information">
                  <h1 className="wrapper-heading">Contact Information</h1>
                  <p className="paragraph">
                    Fill out the form or reach us directly. We will help you as soon as possible.
                  </p>
                  <div className="contact-info-cards">
                    <article className="contact-info-card">
                      <span className="contact-info-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 11.19 18a19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.09 3.18 2 2 0 0 1 4.08 1h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.06 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92Z" /></svg>
                      </span>
                      <h2 className="wrapper-heading">Phone</h2>
                      <a href="tel:6354218997">6354218997</a>
                    </article>
                    <article className="contact-info-card">
                      <span className="contact-info-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg>
                      </span>
                      <h2 className="wrapper-heading">Email</h2>
                      <a href="mailto:sisodiyaanil690@gmail.com">sisodiyaanil690@gmail.com</a>
                    </article>
                  </div>
                  <article className="contact-address-card">
                    <span className="contact-info-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
                    </span>
                    <div>
                      <h2 className="wrapper-heading">Business Address</h2>
                      <a
                        href="https://www.google.com/maps/search/?api=1&query=Ahmedabad%2C%20Gujarat%2C%20India"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Ahmedabad, Gujarat, India
                      </a>
                    </div>
                  </article>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="question-section login-section contact-form-section">
                  <form className="review-form" onSubmit={submitRequest} noValidate>
                    <h2 className="comment-title">Get In Touch</h2>
                    <div className="account-inner-form">
                      <div className="review-form-name">
                        <label htmlFor="contact-name" className="form-label">Full Name*</label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          className="form-control"
                          placeholder="Your full name"
                          value={fields.name}
                          onChange={updateField}
                          required
                          maxLength={100}
                          autoComplete="name"
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? "contact-name-error" : undefined}
                        />
                        {renderError("name")}
                      </div>
                      <div className="review-form-name">
                        <label htmlFor="contact-email" className="form-label">Email Address*</label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          className="form-control"
                          placeholder="you@example.com"
                          value={fields.email}
                          onChange={updateField}
                          required
                          maxLength={254}
                          autoComplete="email"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? "contact-email-error" : undefined}
                        />
                        {renderError("email")}
                      </div>
                      <div className="review-form-name">
                        <label htmlFor="contact-phone" className="form-label">Mobile Number*</label>
                        <input
                          id="contact-phone"
                          name="phone"
                          type="tel"
                          className="form-control"
                          placeholder="6354218997"
                          value={fields.phone}
                          onChange={updateField}
                          required
                          maxLength={16}
                          autoComplete="tel"
                          inputMode="tel"
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? "contact-phone-error" : undefined}
                        />
                        {renderError("phone")}
                      </div>
                      <div className="review-form-name">
                        <label htmlFor="contact-subject" className="form-label">Subject*</label>
                        <input
                          id="contact-subject"
                          name="subject"
                          type="text"
                          className="form-control"
                          placeholder="How can we help?"
                          value={fields.subject}
                          onChange={updateField}
                          required
                          maxLength={150}
                          aria-invalid={Boolean(errors.subject)}
                          aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                        />
                        {renderError("subject")}
                      </div>
                    </div>
                    <div className="review-textarea">
                      <label htmlFor="contact-message">Message / Describe Your Problem*</label>
                      <textarea
                        id="contact-message"
                        name="message"
                        className="form-control"
                        placeholder="Write your message..."
                        rows={5}
                        value={fields.message}
                        onChange={updateField}
                        required
                        maxLength={5000}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? "contact-message-error" : undefined}
                      />
                      {renderError("message")}
                    </div>
                    {notice && (
                      <div
                        className={`alert ${notice.type === "success" ? "alert-success" : "alert-danger"} mt-3`}
                        role={notice.type === "success" ? "status" : "alert"}
                      >
                        {notice.message}
                      </div>
                    )}
                    <div className="login-btn contact-submit">
                      <button type="submit" className="shop-btn" disabled={submitting}>
                        {submitting ? "Submitting..." : "Submit Request"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

export default Contact;
