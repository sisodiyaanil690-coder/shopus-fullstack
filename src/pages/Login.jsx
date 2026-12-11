import { Link, useNavigate } from "react-router-dom";
import Footer from "../component/Footer";
import Header from "../component/Header";
import { useState } from "react";
import api from "../utils/AxiosConfig";
import ShowHidePasswordInput from "../component/ShowHidePasswordInput";
import {
  clearLegacyAuthCookies,
  setAuthenticatedSession,
} from "../utils/authState";

function Login() {
  return (
    <>
      <Header />
      <Signin />
      <Footer />

    </>
  );

};

function Signin() {
  const navigate = useNavigate();

  let [user, SetUser] = useState({
    email: "",
    password: "",
  })

  let Handelinputchang = (e) => {
    let { name, value } = e.target;

    SetUser((prev) => ({
      ...prev,
      [name]: value
    }))
  }
  let handelsubmit = async (e) => {
    e.preventDefault();
    try {
      let respons = await api.post("/auth/login", user)

      if (respons.data.success) {
        clearLegacyAuthCookies();
        setAuthenticatedSession(respons.data);
        alert("login successfully")
        navigate("/");
      }
      
    } catch {
      alert("invalid details")
    }
  }
  return (
    <>
      {/*------------- login-section -------------*/}
      <section className="login footer-padding">
        <div className="container">
          <div className="login-section">
            <div className="review-form">
              <h5 className="comment-title">Log In</h5>
              <form className="review-inner-form" onSubmit={handelsubmit}>
                <div className="review-form-name">
                  <label htmlFor="email" className="form-label">Email Address**</label>
                  <input type="email" id="email" name="email" value={user.email} onChange={Handelinputchang} className="form-control" placeholder="Email" autoComplete="email" />
                </div>
                <div className="review-form-name">
                  <label htmlFor="password" className="form-label">Password*</label>
                  <ShowHidePasswordInput id="password" name="password" value={user.password} onChange={Handelinputchang} className="form-control" placeholder="password" autoComplete="current-password" visibilityLabel="password" />
                </div>
                <div className="review-form-name checkbox">
                  <div className="checkbox-item">
                    <input type="checkbox" />
                    <span className="address">
                      Remember Me</span>
                  </div>
                  <div className="forget-pass">
                    <p>Forgot password?</p>
                  </div>
                </div>
                <div className="login-btn text-center">
                  <input type="submit" className="shop-btn" value={"login"} />

                  <span className="shop-account">Dont't have an account ?<Link to="/createaccount">Sign Up
                    Free</Link></span>
                </div>
              </form>

            </div>
          </div>
        </div>
      </section>
      {/*------------- login-section-end -------------*/}

    </>
  )

}
export default Login;