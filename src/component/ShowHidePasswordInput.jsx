import { useEffect, useState } from "react";
import "./ShowHidePasswordInput.css";

function ShowHidePasswordInput({
  className = "",
  resetKey,
  visibilityLabel = "password",
  ...inputProps
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(false);
  }, [resetKey]);

  return (
    <div className="shop-password-field">
      <input
        {...inputProps}
        className={`shop-password-input ${className}`.trim()}
        type={visible ? "text" : "password"}
      />
      <button
        type="button"
        className="shop-password-toggle"
        onClick={() => setVisible((current) => !current)}
        aria-label={`${visible ? "Hide" : "Show"} ${visibilityLabel}`}
        aria-pressed={visible}
        aria-controls={inputProps.id}
        title={`${visible ? "Hide" : "Show"} ${visibilityLabel}`}
      >
        {visible ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
            <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5.5 0 9 7 9 7a14.8 14.8 0 0 1-3.1 3.8M6.2 6.2C3.9 7.8 3 12 3 12s3.5 7 9 7a9.7 9.7 0 0 0 3-.5" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2.5 12s3.4-7 9.5-7 9.5 7 9.5 7-3.4 7-9.5 7-9.5-7-9.5-7Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}

export default ShowHidePasswordInput;
