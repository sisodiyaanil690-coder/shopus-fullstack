import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Footer from "../component/Footer";
import Header from "../component/Header";
import api from "../utils/AxiosConfig";

function ManageBrand() {

  return (
    <>
      <Header />
      <BrandCart />
      <Footer />

    </>
  );

};
function BrandCart() {

  let [Brand, SetBrand] = useState([])

  let BrandManage = async () => {
    let respons = await api.get("/brand/fetchbrand")
    SetBrand(respons.data.Brands)
  }
  useEffect(() => {
    BrandManage();
  }, [])
  return (
    <>
      {/*------------- blog-tittle-section--------------*/}
      <section className="blog about-blog">
        <div className="container">
          <div className="blog-bradcrum">
            <span><Link to="/">Home</Link></span>
            <span className="devider">/</span>
            <span><button type="button">Cart</button></span>
          </div>
          <div className="blog-heading about-heading">
            <h1 className="heading">Manage Brand</h1>
          </div>
        </div>
      </section>
      {/*------------- blog-tittle-section-end--------------*/}
      {/*------------- cart-section--------------*/}
      <section className="product-cart product footer-padding" style={{ padding: "70px" }} >
        <div className="container ">
          <div className="cart-section col">
            <div className="col text-end pb-4">
              
            </div>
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
                        <h5 className="table-heading">Name</h5>
                      </div>
                    </td>
                  </tr>

                </thead>
                <tbody>
                  {
                    Brand.map((brand, index) => {
                      return (
                        <>
                        
                          <tr className="table-row ticket-row">
                           
                                                    <td className="table-wrapper wrapper-product">
                              <div className="wrapper">
                                <div className="wrapper">
                                  <p>{index+1}</p>
                                </div>

                              </div>
                            </td>
                            <td className="table-wrapper wrapper-product">
                              <div className="wrapper">
                                <div className="wrapper-img">
                                  <img src={brand.imgurl} alt="img" />
                                </div>

                              </div>
                            </td>
                            <td className="table-wrapper">
                              <div className="table-wrapper-center">
                               
                               <h5 className="table-heading">{brand.name}</h5>

                              </div>
                            </td>
                          </tr>

                        </>
                      )
                    })
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
      {/*------------- cart-section-end--------------*/}
    </>
  );

};

export default ManageBrand;