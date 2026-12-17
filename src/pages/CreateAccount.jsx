import { Link, useNavigate } from "react-router-dom";
import Footer from "../component/Footer";
import Header from "../component/Header";
import { useState } from "react";
import api from "../utils/AxiosConfig";
import ShowHidePasswordInput from "../component/ShowHidePasswordInput";

function CreateAccount() {
  return (
    <>
      <Header />
      <Login />
      <Footer />
    </>
  );
}

function Login() {
  const navigate = useNavigate();
  const [passwordVisibilityResetKey, setPasswordVisibilityResetKey] =
    useState(0);
  const [signupError, setSignupError] = useState("");
  let [user, Setuser] = useState({
    username: "",
    phone: "",
    email: "",
    password: "",
    profile: "",
    role: "user",
  });

  let Handelinputchange = (e) => {
    let { name, value } = e.target;
    setSignupError("");
    Setuser((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  let Handelsubmit = async (e) => {
    e.preventDefault();
    try {
      let respons = await api.post("/auth/signup", user, { skipAuth: true });
      if (respons.data.success) {
        alert("Account created successfully");
        Setuser({
          username: "",
          phone: "",
          email: "",
          password: "",
          profile: "",
          role: "user",
        });
        setSignupError("");
        setPasswordVisibilityResetKey((current) => current + 1);
        navigate("/login");
      } else {
        setSignupError(respons.data?.message || "Unable to create account");
      }
    } catch (error) {
      setSignupError(
        error.response?.data?.message || "Unable to create account. Please try again.",
      );
    }
  };
  return (
    <>
      {/*------------- login-section-------------*/}
      <section className="login account footer-padding ">
        <div className="container">
          <div className="login-section account-section">
            <form className="review-form" onSubmit={Handelsubmit}>
              <h5 className="comment-title">User Account</h5>
              <div className=" account-inner-form">
                <div className="review-form-name">
                  <label htmlFor="username" className="form-label">
                    UserName*
                  </label>
                  <input
                    type="text"
                    id="username"
                    value={user.username}
                    name="username"
                    onChange={Handelinputchange}
                    className="form-control"
                    placeholder="UserName"
                    required
                  />
                </div>
              </div>

              <div className="review-form-name">
                <label htmlFor="phone" className="form-label">
                  Phone*
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  required
                  value={user.phone}
                  onChange={Handelinputchange}
                  className="form-control"
                  placeholder="Phone number"
                />
              </div>

              <div className=" account-inner-form">
                <div className="review-form-name">
                  <label htmlFor="email" className="form-label">
                    Email*
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={user.email}
                    onChange={Handelinputchange}
                    className="form-control"
                    placeholder="user@gmail.com"
                  />
                </div>
                 <div className="review-form-name">
                <label htmlFor="role" className="form-label">
                  Role*
                </label>
                <select
                  id="role"
                  name="role"
                  value={user.role}
                  onChange={Handelinputchange}
                  className="form-control"
                  required
                >
                  <option value="user">User</option>
                  <option value="seller">Seller</option>
                </select>
              </div>
              </div>

             

              <div className="review-form-name">
                <label htmlFor="password" className="form-label">
                  Password*
                </label>
                <ShowHidePasswordInput
                  required
                  id="password"
                  name="password"
                  value={user.password}
                  onChange={Handelinputchange}
                  className="form-control"
                  placeholder="**********"
                  autoComplete="new-password"
                  resetKey={passwordVisibilityResetKey}
                  visibilityLabel="password"
                />
              </div>

              {signupError && (
                <div className="alert alert-danger" role="alert">
                  {signupError}
                </div>
              )}

              <div className=" account-inner-form">
                <div className="review-form-name">
                  <label htmlFor="profile" className="form-label">
                    profile*
                  </label>
                  <input
                    type="url"
                    required
                    id="profile"
                    name="profile"
                    value={user.profile}
                    onChange={Handelinputchange}
                    className="form-control"
                    placeholder="https://picsum.photos/200/300"
                  />
                </div>
              </div>

              <div className="review-form-name checkbox">
                <div className="checkbox-item">
                  <input type="checkbox" />
                  <p className="remember">
                    I agree all terms and condition in{" "}
                    <span className="inner-text">ShopUs.</span>
                  </p>
                </div>
              </div>
              <div className="login-btn text-center">
                <input
                  type="submit"
                  className="shop-btn"
                  value={"create account"}
                />
                <span className="shop-account">
                  Already have an account ?<Link to="/login">Log In</Link>
                </span>
              </div>
            </form>
          </div>
        </div>
      </section>
      {/*------------- login-section-end -------------*/}
    </>
  );
}

export default CreateAccount;
