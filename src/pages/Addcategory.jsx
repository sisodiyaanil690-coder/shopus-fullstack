import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../component/Footer";
import Header from "../component/Header";
import api from "../utils/AxiosConfig";

function Addcategory() {

    return (
        <>
            <Header />
            <CategoryInsert />
            <Footer />
        </>
    );
};

function CategoryInsert() {
    const navigate = useNavigate();
    let [Category, Setcategory] = useState({
        name: "",
        description: "",
        imgurl: "",
    })

    let Handelinputchange = (e) => {
        let { name, value } = e.target;
        Setcategory((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    let Handelinputsubmit = async (e) => {
        e.preventDefault();
        try {
            let response = await api.post("/category/categoryinsert", Category)
            if (response.data.success) {
                Setcategory({
                    name: "",
                    description: "",
                    imgurl: "",
                })
                alert("category add...")
                navigate("/managecategory");
            }
        } catch (error) {
            console.error("Failed to add category:", error.message);

        }
    }
    return (
        <>

            <div className="container mb-5">
                <div className="row justify-content-center p-5 mb-5">
                    <div className="col-12 col-md-10 col-lg-6">
                        <div className="question-section login-section">

                            <form className="review-form p-4 shadow rounded" onSubmit={Handelinputsubmit}>
                                <h5 className="comment-title text-center mb-4">Add Category</h5>

                                <div className="account-inner-form">

                                    <div className="mb-3">
                                        <label htmlFor="name" className="form-label">category Name*</label>
                                        <input type="text" id="name" name="name" value={Category.name} onChange={Handelinputchange} className="form-control" placeholder="category type" required />
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="imgurl" className="form-label">image*</label>
                                        <input type="url" id="imgurl" value={Category.imgurl} name="imgurl" onChange={Handelinputchange} className="form-control" placeholder="imgurl" required />
                                    </div>


                                    <div className="review-textarea">
                                        <label htmlFor="floatingTextarea">description*</label>
                                        <textarea className="form-control" value={Category.description} id="description" name="description" onChange={Handelinputchange} placeholder="Write category description..........." rows={3} required />
                                    </div>

                                </div>

                                <div className="login-btn">
                                    <input type="submit" className="shop-btn" value={"Send Now"} />
                                </div>

                            </form>

                        </div>
                    </div>

                </div>
            </div>
        </>
    )

}

export default Addcategory;