import { useEffect, useState } from "react";
import Footer from "../component/Footer";
import Header from "../component/Header";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../utils/AxiosConfig";

function Updateproduct() {

    return (
        <>
            <Header />
            <ProductManage />
            <Footer />
        </>
    );
};


function ProductManage() {
    const navigate = useNavigate();
    let [Brand, SetBrand] = useState([])
    let [Category, SetCategory] = useState([])

    let location = useLocation().state

    let [Updateproduct, SetUpdateProduct] = useState(location)

    // Brand Fetch
    let BrandManage = async () => {
        let respons = await api.get("/brand/fetchbrand")
        SetBrand(respons.data.Brands)

    }


    // category Fetch

    let CategoryManage = async () => {
        try {
            let response = await api.get("/category/Categorysget")
            SetCategory(response.data.categorys)
        } catch (error) {
            console.error("Failed to fetch categories:", error.message);

        }
    }


    // Product Update 

    let HandelinputChang = async (e) => {
        let { name, value } = e.target;
        SetUpdateProduct((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    let Productupdate = async (e) => {
        e.preventDefault();
        try {
            let response = await api.put("/products/updateproduct",Updateproduct)
            if (response.data.success) {
                alert("data updated successfuly..*")

            }
            navigate("/manageproduct");



        } catch (error) {
            console.error("Failed to update product:", error.message);
        }
    }


    useEffect(() => {
        BrandManage();
        CategoryManage();

    }, [])

    return (
        <>
            <div className="container mb-5">
                <div className="row justify-content-center p-5">
                    <div className="col-12 col-md-10 col-lg-8">
                        <form className="p-4 shadow rounded bg-white" onSubmit={Productupdate} >
                            <h4 className="text-center mb-4">Update  Product</h4>
                            <div className="row">
                                {/* Product Name */}
                                                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Seller id</label>
                                    <input type="text" name="SellerId" id="SellerId" value={Updateproduct.SellerId} onChange={HandelinputChang} className="form-control" placeholder="Enter Seller id" />
                                </div>
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Product Name*</label>
                                    <input type="text" name="name" value={Updateproduct?.name} onChange={HandelinputChang} className="form-control" placeholder="Enter product name" />
                                </div>
                                {/* Category */}
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Category*</label>
                                    <select name="category"
                                        id="category"
                                        className="form-select"
                                        value={Updateproduct?.category}
                                        onChange={HandelinputChang}

                                    >
                                        <option value="" disabled>
                                            SELECT Category
                                        </option>

                                        {
                                            Category.map((category, index) => {
                                                return (
                                                    <>
                                                        <option value={category._id}>{category.name}</option>
                                                    </>
                                                )
                                            })
                                        }
                                    </select>
                                </div>
                                {/* Brand */}
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Brand*</label>
                                    <select
                                        id="brand"
                                        name="brand"

                                        onChange={HandelinputChang}
                                        value={Updateproduct?.brand}
                                        className="form-select"
                                        defaultValue=""
                                    >
                                        <option value="" disabled>Brand</option>
                                        {
                                            Brand.map((Brand, index) => {
                                                return (
                                                    <>

                                                        <option value={Brand._id} >
                                                            {Brand.name}
                                                        </option>
                                                    </>
                                                )
                                            })
                                        }

                                    </select>
                                </div>


                                {/* Price */}
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Price*</label>
                                    <input type="number" id="price" name="price" value={Updateproduct.price} onChange={HandelinputChang} className="form-control" placeholder="Enter price" />
                                </div>

                                {/* Quantity */}
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Quantity*</label>
                                    <input type="number" name="qty" id="qty" value={Updateproduct.qty} onChange={HandelinputChang} className="form-control" placeholder="Enter quantity" />
                                </div>

                                {/* Size */}
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Size</label>
                                    <input type="text" name="size" id="size" value={Updateproduct.size} onChange={HandelinputChang} className="form-control" placeholder="Enter size" />
                                </div>

                                {/* Weight */}
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Weight</label>
                                    <input type="text" name="weight" id="weight" value={Updateproduct.weight} onChange={HandelinputChang} className="form-control" placeholder="Enter weight" />
                                </div>

                                {/* Height */}
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Height</label>
                                    <input type="text" name="height" id="height" value={Updateproduct.height} onChange={HandelinputChang} className="form-control" placeholder="Enter height" />
                                </div>

                                {/* Color */}
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Color</label>
                                    <input type="text" name="color" id="color" value={Updateproduct.color} onChange={HandelinputChang} className="form-control" placeholder="Enter color" />
                                </div>

                                {/* Available */}
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Available*</label>

                                    <select
                                        name="isAvailable"
                                        id="isAvailable"
                                        className="form-select"
                                        defaultValue=""
                                        value={Updateproduct.isAvailable} onChange={HandelinputChang}

                                    >
                                        <option value="" disabled>
                                            SELECT
                                        </option>

                                        <option value="true">Available</option>
                                        <option value="false">Not Available</option>
                                    </select>
                                </div>

                                {/* Image URL */}
                                <div className="col-12 mb-3">
                                    <label className="form-label">Image URL*</label>
                                    <input type="url" name="imgurl" value={Updateproduct.imgurl} onChange={HandelinputChang} id="imgurl" className="form-control" placeholder="Enter image URL" />
                                </div>

                                {/* Rating */}
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Rating</label>
                                    <input type="number" step="0.1" name="rating" id="rating" value={Updateproduct.rating} onChange={HandelinputChang} className="form-control" placeholder="0 - 5" />
                                </div>

                                {/* Reviews */}
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Reviews</label>
                                    <input type="number" name="reviews" id="reviews" value={Updateproduct.reviews} onChange={HandelinputChang} className="form-control" placeholder="Number of reviews" />
                                </div>

                                {/* Description */}
                                <div className="col-12 mb-3">
                                    <label className="form-label">Description*</label>
                                    <textarea name="description" id="description" value={Updateproduct.description} onChange={HandelinputChang} className="form-control" rows="3" placeholder="Write product description"></textarea>
                                </div>

                            </div>

                            {/* Submit Button */}
                            <div className="text-center mt-3">
                                <input type="submit" value={"Update Product"} className="btn btn-primary px-5 py-2 rounded-pill" />
                            </div>

                        </form>

                    </div>
                </div>
            </div>
        </>
    );
}
export default Updateproduct;