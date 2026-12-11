import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../utils/AxiosConfig";
import { notifyCartWishlistUpdated } from "../../utils/cartWishlistEvents";
function WishlistSection() {
  let [whishlist, setWhishlist] = useState([]);

  let FetchWhishlist = async () => {
    try {
      let respons = await api.get("/user/wishlist/wishlistget");
      setWhishlist(respons.data.data);
    } catch (error) {
      console.error("Failed to fetch wishlist:", error.message);
    }
  };

  let RemoveWhishlist = async (_id) => {
    try {
      let response = await api.delete(`/user/wishlist/wishlistDelete/${_id}`);
      
      if (response.data.success) {
        notifyCartWishlistUpdated();
        alert("whislist delete");
      }
      FetchWhishlist();
    } catch (error) {
      console.error("Failed to remove wishlist item:", error.message);
    }
  };
  
  let ClearWhishlist = async () => {
    try {
      let response = await api.delete("/user/wishlist/clearwishlist");
      
      if (response.data.success) {
        notifyCartWishlistUpdated();
        alert("whislist delete");
      }
      FetchWhishlist();
    } catch (error) {
      console.error("Failed to clear wishlist:", error.message);
    }
  };
  useEffect(() => {
    FetchWhishlist();
  }, []);
  return (
    <>
      <div>
        {/*------------- blog-tittle-section--------------*/}

        {/*------------- blog-tittle-section-end--------------*/}
        {/*------------- wishlist-section--------------*/}
        <section
          className="cart product wishlist footer-padding"
          data-aos="fade-up"
        >
          <div className="container">
            <div className="cart-section wishlist-section">
              <table>
                <tbody>
                  <tr className="table-row table-top-row">
                    <td className="table-wrapper wrapper-product">
                      <h5 className="table-heading">PRODUCT</h5>
                    </td>
                    <td className="table-wrapper">
                      <div className="table-wrapper-center">
                        <h5 className="table-heading">PRICE</h5>
                      </div>
                    </td>
                    <td className="table-wrapper">
                      <div className="table-wrapper-center">
                        <h5 className="table-heading">ACTION</h5>
                      </div>
                    </td>
                  </tr>
                  {whishlist.map((whishlist, index) => {
                    return (
                      <>
                        <tr className="table-row ticket-row">
                          <td className="table-wrapper wrapper-product">
                            <div className="wrapper">
                              <div className="wrapper-img">
                                <img src={whishlist.imgurl} alt="img" />
                              </div>
                              <div className="wrapper-content">
                                <h5 className="heading">{whishlist.name}</h5>
                              </div>
                            </div>
                          </td>
                          <td className="table-wrapper">
                            <div className="table-wrapper-center">
                              <h5 className="heading">
                                &#8377; {whishlist.price}
                              </h5>
                            </div>
                          </td>
                          <td className="table-wrapper">
                            <div className="table-wrapper-center">
                              <span
                                onClick={() => {
                                  if (window.confirm("remove this whishlist data")) {
                                    RemoveWhishlist(whishlist.productId);
                                  }
                                }}
                              >
                                <svg
                                  width={10}
                                  height={10}
                                  viewBox="0 0 10 10"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M9.7 0.3C9.3 -0.1 8.7 -0.1 8.3 0.3L5 3.6L1.7 0.3C1.3 -0.1 0.7 -0.1 0.3 0.3C-0.1 0.7 -0.1 1.3 0.3 1.7L3.6 5L0.3 8.3C-0.1 8.7 -0.1 9.3 0.3 9.7C0.7 10.1 1.3 10.1 1.7 9.7L5 6.4L8.3 9.7C8.7 10.1 9.3 10.1 9.7 9.7C10.1 9.3 10.1 8.7 9.7 8.3L6.4 5L9.7 1.7C10.1 1.3 10.1 0.7 9.7 0.3Z"
                                    fill="#AAAAAA"
                                  />
                                </svg>
                              </span>
                            </div>
                          </td>
                        </tr>
                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="wishlist-btn">
              <button type="button" onClick={ClearWhishlist} className="clean-btn">
                Clean Wishlist
              </button>
              <Link to={"/cart"} className="shop-btn">
                View Cards
              </Link>
            </div>
          </div>
        </section>
        {/*------------- wishlist-end--------------*/}
      </div>
    </>
  );
}
export default WishlistSection;