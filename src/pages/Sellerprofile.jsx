import { useEffect, useState } from "react";
import api from "../utils/AxiosConfig";
import { Link } from "react-router-dom";

function SellerProfile() {
  let [Profile, Setprofile] = useState({});
 

  let Profiledata = async () => {
    try {
      let response = await api.get("/seller/profile");
      Setprofile(response.data.seller);
    } catch (error) {
      console.error("Seller profile fetch error:", error.response?.data || error);
    }
  };

   

  useEffect(() => {
    Profiledata();
  }, []);
  return (
    <>
      <div
        className="tab-pane fade show active"
        id="v-pills-home"
        role="tabpanel"
        aria-labelledby="v-pills-home-tab"
        tabIndex={0}
      >
        <div className="user-profile">
          <div class="user-title">
            <p class="paragraph">Hello, {Profile?.username}</p>
            <h5 class="heading">Seller Dashboard</h5>
          </div>
          <div class="profile-section">
          
            <div class="row g-5">
              <div class="col-lg-4 col-sm-6">
                <div className="product-wrapper d-flex align-items-center p-3 shadow-sm rounded">
                  {/* Image */}
                  <div className="me-3">
                    <img
                      src={Profile?.profile}
                      alt="upload"
                      className="rounded-circle img-fluid"
                      style={{
                        width: "200px",
                        height: "200px",
                        objectFit: "cover",
                      }}
                    />
                  </div>

                  {/* Content */}
                  <div className="wrapper-content mt-3">
                    {/* <p className="mb-1 text-muted">username:{Profile?.username}</p> */}
                    <Link
                      to={"/Profileedit"}
                      className="btn btn-dark px-5 py-3 rounded-pill"
                    >
                      Edit Profile
                    </Link>
                  </div>
                </div>
              </div>
              <div class="col-lg-8">
                <div class="info-section">
                  <div class="seller-info">
                    <h5 class="heading">Personal Information</h5>
                    <div class="info-list">
                      <div class="info-title">
                        <p>Name:</p>
                        <p>Email:</p>
                        <p>Phone:</p>
                        <p>Role:</p>
                      </div>
                      <div class="info-details">
                        <p>{Profile?.username}</p>
                        <p>
                          <a
                            href="https://quomodothemes.website/cdn-cgi/l/email-protection"
                            class="__cf_email__"
                            data-cfemail="89edece4e6ece4e8e0e5c9eee4e8e0e5a7eae6e4"
                          >
                            {Profile?.email}
                          </a>
                        </p>
                        <p>{Profile?.phone}</p>
                        <p>{Profile?.role}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default SellerProfile;
