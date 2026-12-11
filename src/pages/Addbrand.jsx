import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../component/Footer";
import Header from "../component/Header";

import api from "../utils/AxiosConfig";

function Addbrand() {

    return (
        <>

            <Header />
            <Brandadd />
            <Footer />
        </>

    );
};

function Brandadd() {
    const navigate = useNavigate();

    let [addBrand, SetaddBrand] = useState({
        name: "",
        description: "",
        imgurl: "",
    })

    let Handelinputchange = (e) => {
        let { name, value } = e.target;
        SetaddBrand((prven) => ({

            ...prven,
            [name]: value

        }))
    }

    let Handelinputsubmit = async (e) => {
        e.preventDefault();
        try {
            let response = await api.post("/brand/insert", addBrand)

            if (response.data.success) {
                SetaddBrand({
                    name: "",
                    description: "",
                    imgurl: "",
                })
                alert("Brand add ")
                navigate("/managebrand");
            }
        } catch (error) {
            console.error("Failed to add brand:", error.message);

        }
    }

    return (
        <>
            <div className="container mb-5">
                <div className="row justify-content-center p-5 mb-5">

                    <div className="col-12 col-md-10 col-lg-6">
                        <div className="question-section login-section">

                            <form className="review-form p-4 shadow rounded" onSubmit={Handelinputsubmit}>
                                <h5 className="comment-title text-center mb-4">Add Brand</h5>

                                <div className="account-inner-form">

                                    <div className="mb-3">
                                        <label htmlFor="name" className="form-label">Brand Name*</label>
                                        <input type="text" id="name" name="name" value={addBrand.name} onChange={Handelinputchange} className="form-control" placeholder="BrandName" />
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="imgurl" className="form-label">image*</label>
                                        <input type="url" id="imgurl" value={addBrand.imgurl} name="imgurl" onChange={Handelinputchange} className="form-control" placeholder="img url" />
                                    </div>


                                    <div className="review-textarea">
                                        <label htmlFor="floatingTextarea">description*</label>
                                        <textarea className="form-control" value={addBrand.description} id="description" name="description" onChange={Handelinputchange} placeholder="Write brand description..........."  rows={3} defaultValue={""} />
                                    </div>

                                </div>

                                <div className="login-btn">
                                    <input type="submit" className="shop-btn" value={"Send Now"}/>
                                </div>

                            </form>

                        </div>
                    </div>

                </div>
            </div>
        </>
    )

}
export default Addbrand;