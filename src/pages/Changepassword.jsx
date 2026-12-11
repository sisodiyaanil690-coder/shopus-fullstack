import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/AxiosConfig";
import ShowHidePasswordInput from "../component/ShowHidePasswordInput";

import Logout from "../utils/logout";

function PasswordChange() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [passwordVisibilityResetKey, setPasswordVisibilityResetKey] = useState(0);

  const handleChange = (e) => {
    let { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const ChangePassword = async () => {
    setErrorMessage("");
    try {
      let response = await api.post("users/changepassword",form);
      if (response?.data?.success) {
        setForm({
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setPasswordVisibilityResetKey((current) => current + 1);
        alert("password change ");
        Logout({ sessionRevoked: true, navigate });
      }
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Unable to change password. Please try again.",
      );
    }
  };
  return (
    <>
      <div className="row align-items-center">
        <div className="col-lg-6">
          <div className="form-section">
            <div className="currentpass form-item">
              <label htmlFor="oldPassword">Current Password*</label>
              <ShowHidePasswordInput
                className="form-control"
                id="oldPassword"
                name="oldPassword"
                placeholder="******"
                value={form.oldPassword}
                onChange={handleChange}
                autoComplete="current-password"
                resetKey={passwordVisibilityResetKey}
                visibilityLabel="current password"
              />
            </div>

            <div className="password form-item">
              <label htmlFor="newPassword">New Password*</label>
              <ShowHidePasswordInput
                className="form-control"
                id="newPassword"
                name="newPassword"
                placeholder="******"
                value={form.newPassword}
                onChange={handleChange}
                autoComplete="new-password"
                resetKey={passwordVisibilityResetKey}
                visibilityLabel="new password"
              />
            </div>

            <div className="re-password form-item">
              <label htmlFor="confirmPassword">Re-enter Password*</label>
              <ShowHidePasswordInput
                className="form-control"
                id="confirmPassword"
                name="confirmPassword"
                placeholder="******"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                resetKey={passwordVisibilityResetKey}
                visibilityLabel="confirm password"
              />
            </div>

            <div className="form-btn">
              {errorMessage && (
                <div className="alert alert-danger" role="alert">
                  {errorMessage}
                </div>
              )}
              <button
                type="button"
                className="shop-btn"
                onClick={ChangePassword}
              >
                Update Password
              </button>

              <button
                type="button"
                className="shop-btn cancel-btn"
                onClick={() => {
                  setForm({
                    oldPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                  });
                  setPasswordVisibilityResetKey((current) => current + 1);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="reset-img text-end">
            <img src="assets/images/homepage-one/reset.webp" alt="reset" />
          </div>
        </div>
      </div>
    </>
  );
}

export default PasswordChange;
