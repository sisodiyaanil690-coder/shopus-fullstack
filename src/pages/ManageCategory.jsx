import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../component/Header";
import Footer from "../component/Footer";
import api from "../utils/AxiosConfig";

function ManageCategory() {
  return (
    <>
      <Header />
      <CategoryFetch />
      <Footer />
    </>
  );
}

function CategoryFetch() {
  let [Category, Setcategory] = useState([]);

  async function Fetchcategory() {
    try {
      let response = await api.get("/category/Categorysget");
      Setcategory(response.data.categorys);
    } catch (error) {
      console.error("Failed to fetch categories:", error.message);
    }
  }

  // Intentionally left unused because the current category list is read-only.


  useEffect(() => {
    Fetchcategory();
  }, []);

  return (
    <>
      {/*------------- blog-tittle-section--------------*/}
      <section className="blog about-blog">
        <div className="container">
          <div className="blog-bradcrum">
            <span>
              <Link to="/">Home</Link>
            </span>
            <span className="devider">/</span>
            <span>
              <button type="button">Category</button>
            </span>
          </div>
          <div className="blog-heading about-heading">
            <h1 className="heading">Manage category</h1>
          </div>
        </div>
      </section>
      {/*------------- blog-tittle-section-end--------------*/}
      {/*------------- cart-section--------------*/}
      <section
        className="product-cart product footer-padding"
        style={{ padding: "70px" }}
      >
        <div className="container ">
          <div className="cart-section col">

            <div className="row">
              <table>
                <thead>
                  <tr className="table-row table-top-row">
                    <td className="table-wrapper wrapper-product">
                      <h5 className="table-heading">#</h5>
                    </td>
                    <td className="table-wrapper wrapper-product">
                      <h5 className="table-heading">PRODUCT</h5>
                    </td>

                    <td className="table-wrapper">
                      <div className="table-wrapper-center">
                        <h5 className="table-heading">ACTION</h5>
                      </div>
                    </td>
                  </tr>
                </thead>
                <tbody>
                  {Category.map((category, index) => {
                    return (
                      <>
                        <tr className="table-row ticket-row">
                          <td className="table-wrapper wrapper-product">
                            <div className="wrapper">
                              <div className="wrapper">
                                <p>{index + 1}</p>
                              </div>
                            </div>
                          </td>
                          <td className="table-wrapper wrapper-product">
                            <div className="wrapper">
                              <div className="wrapper-img">
                                <img src={category.imgurl} alt="img" />
                              </div>
                              <div className="wrapper-content"></div>
                            </div>
                          </td>
                          <td className="table-wrapper">
                            <div className="table-wrapper-center">
                              <h5 className="heading">{category.name}</h5>
                            </div>
                          </td>
                        </tr>
                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
export default ManageCategory;
