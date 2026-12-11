import { Link } from "react-router-dom";
import Footer from "../component/Footer";
import Header from "../component/Header";
import { useEffect, useState } from "react";
import api from "../utils/AxiosConfig";
import Breadcrumb from "../component/Breadcrumb";
import { notifyCartWishlistUpdated } from "../utils/cartWishlistEvents";

function Cart() {
  return (
    <>
      <Header />
      <CartSection />
      <Footer />
    </>
  );
}

function CartSection() {
  let [carts, setCarts] = useState([]);

  // =========================
  // GET CART
  // =========================
  let CartsFetch = async () => {
    try {
      let respons = await api.get("/user/cart/getcart");

      setCarts(respons.data.data || []);
    } catch (error) {
      console.error("Failed to fetch cart:", error.message);
    }
  };

  // =========================
  // REMOVE CART
  // =========================
  let Removecart = async (_id) => {
    try {
      let response = await api.delete(`/user/cart/delete/${_id}`);

      if (response?.data?.success) {
        notifyCartWishlistUpdated();
        alert("cart remove");
      }

      CartsFetch();
    } catch (error) {
      console.error("Failed to remove cart item:", error.message);
    }
  };

  let Incrementqty = async (cart) => {
    try {
      let newQty = Number(cart.quantity) + 1;

      let response = await api.put("/user/cart/updatecarts", {
        productId: cart.productId,
        quantity: newQty,
      });
      if (response?.data?.success) {
        CartsFetch();
      }
    } catch (error) {
      if (error.response?.data?.message) {
        alert(error.response.data.message);
      }
    }
  };

  let Decrimentqty = async (cart) => {
    try {
      let newQty = Number(cart.quantity) - 1;

      if (newQty <= 0) {
        return;
      }


      let response = await api.put("/user/cart/updatecarts", {
        productId: cart.productId,
        quantity: newQty,
      });

      if (response?.data?.success) {
        CartsFetch();
      }
    } catch (error) {
      if (error.response?.data?.message) {
        alert(error.response.data.message);
      }
    }
  };
  useEffect(() => {
    CartsFetch();
  }, []);

  return (
    <>
      {/*------------- blog-tittle-section--------------*/}
<Breadcrumb name="Cart" />

      {/*------------- blog-tittle-section-end--------------*/}

      {/*------------- cart-section--------------*/}

      <section className="product-cart product footer-padding">
        <div className="container">
          <div className="cart-section">
            <table>
              <thead>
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
                      <h5 className="table-heading">QUANTITY</h5>
                    </div>
                  </td>

                  <td className="table-wrapper wrapper-total">
                    <div className="table-wrapper-center">
                      <h5 className="table-heading">TOTAL</h5>
                    </div>
                  </td>

                  <td className="table-wrapper">
                    <div className="table-wrapper-center">
                      <h5 className="table-heading">ACTION</h5>
                    </div>
                  </td>
                </tr>
              </thead>

              <tbody>
                {carts.map((cart, index) => {
                  return (
                    <>
                      <tr className="table-row ticket-row" key={cart.productId}>
                        <td className="table-wrapper wrapper-product">
                          <div className="wrapper">
                            <div className="wrapper-img">
                              <Link to={`/Productinfo/${cart.productId}`}>
                                <img src={cart.imgurl} alt="img" />
                              </Link>
                            </div>

                            <div className="wrapper-content">
                              <h5 className="heading">{cart.name}</h5>
                            </div>
                          </div>
                        </td>

                        <td className="table-wrapper">
                          <div className="table-wrapper-center">
                            <h5 className="heading">$ {cart.price}</h5>
                          </div>
                        </td>

                        <td className="table-wrapper">
                          <div className="table-wrapper-center">
                            <div className="quantity">
                              <span
                                className="minus"
                                onClick={() => Decrimentqty(cart)}
                              >
                                -
                              </span>

                              <span className="number">{cart.quantity}</span>

                              <span
                                className="plus"
                                onClick={() => Incrementqty(cart)}
                              >
                                +
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="table-wrapper wrapper-total">
                          <div className="table-wrapper-center">
                            <h5 className="heading">$ {cart.total}</h5>
                          </div>
                        </td>

                        <td className="table-wrapper">
                          <Link className="table-wrapper-center">
                            <span>
                              <svg
                                onClick={() => {
                                  if (window.confirm("remove this cart data")) {
                                    Removecart(cart.productId);
                                  }
                                }}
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
                          </Link>
                        </td>
                      </tr>
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="wishlist-btn cart-btn">
            <Link to="/cart" className="clean-btn">
              Clear Cart
            </Link>

            <Link to={"/shop"} className="shop-btn update-btn">
              Update Cart
            </Link>

            <Link to="/checkout" className="shop-btn">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </section>

      {/*------------- cart-section-end--------------*/}
    </>
  );
}

export default Cart;
