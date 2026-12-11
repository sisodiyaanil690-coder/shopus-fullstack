import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../component/Footer";
import Header from "../component/Header";
import api from "../utils/AxiosConfig";

function AddProduct() {
  return (
    <>
      <Header />
      <ProductManage />
      <Footer />
    </>
  );
}

function ProductManage() {
  const navigate = useNavigate();
  let [Brand, SetBrand] = useState([]);
  let [Category, SetCategory] = useState([]);
  let [profile, setProfile] = useState(null);

  let [Product, SetProduct] = useState({
    name: "",
    category: "",
    brand: "",
    price: "",
    qty: "",
    color: "",
    size: "",
    height: "",
    weight: "",
    description: "",
    isAvailable: "",
    imgurl: "",
    sellerId: "",
  });

  let FetchSellerProfile = async () => {
    try {
      let response = await api.get("/seller/profile");
      setProfile(response.data.seller);
    } catch (error) {
      console.error("Failed to fetch seller profile:", error.message);
    }
  };

  // Brand Fetch
  let BrandManage = async () => {
    let respons = await api.get("/brand/fetchbrand");
    SetBrand(respons.data.Brands);
  };
  // category Fetch

  let CategoryManage = async () => {
    try {
      let response = await api.get("/category/Categorysget");
      SetCategory(response.data.categorys);
    } catch (error) {
      console.error("Failed to fetch categories:", error.message);
    }
  };

  // product addd

  let HandelinputChang = async (e) => {
    let { name, value } = e.target;
    SetProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  let HandelinputSubmit = async (e) => {
    e.preventDefault();
    const sellerId = profile?._id;
    if (!sellerId) {
      alert("Seller information is still loading. Please try again.");
      return;
    }

    try {
      let response = await api.post("/products/productsinsert", {
        ...Product,
        sellerId,
      });

      if (response.data.success) {
        SetProduct({
          name: "",
          category: "",
          brand: "",
          price: "",
          qty: "",
          color: "",
          size: "",
          height: "",
          weight: "",
          description: "",
          isAvailable: "",
          imgurl: "",
          sellerId,
        });
        alert("Product Add Successfully...");
        navigate("/manageproduct");
      }
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to add product. Please try again."
      );
    }
  };
  useEffect(() => {
    BrandManage();
    CategoryManage();
    FetchSellerProfile();
  }, []);

  useEffect(() => {
    SetProduct((prev) => ({ ...prev, sellerId: profile?._id }));
  }, [profile]);
  return (
    <>
      <div className="container mb-5">
        <div className="row justify-content-center p-5">
          <div className="col-12 col-md-10 col-lg-8">
            <form
              className="p-4 shadow rounded bg-white"
              onSubmit={HandelinputSubmit}
            >
              <h4 className="text-center mb-4">Add Product</h4>

              <div className="row">
                {/* Product Name */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">Product Name*</label>
                  <input
                    type="text"
                    name="name"
                    value={Product.name}
                    onChange={HandelinputChang}
                    className="form-control"
                    placeholder="Enter product name"
                  />
                </div>

                {/* Category */}

                <div className="col-md-6 mb-3">
                  <label className="form-label">Category*</label>
                  <select
                    name="category"
                    value={Product.category}
                    id="category"
                    className="form-select"
                    onChange={HandelinputChang}
                  >
                    <option value="" disabled>
                      SELECT Category
                    </option>

                    {Category.map((category, index) => {
                      return (
                        <>
                          <option value={category._id}>{category.name}</option>
                        </>
                      );
                    })}
                  </select>
                </div>

                {/* Brand */}

                <div className="col-md-6 mb-3">
                  <label className="form-label">Brand*</label>

                  <select
                    id="brand"
                    name="brand"
                    value={Product.brand}
                    onChange={HandelinputChang}
                    className="form-select"
                    defaultValue=""
                  >
                    <option value="" disabled>
                      Brand
                    </option>
                    {Brand.map((Brand, index) => {
                      return (
                        <>
                          <option value={Brand._id}>{Brand.name}</option>
                        </>
                      );
                    })}
                  </select>
                </div>

                {/* Price */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">Price*</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={Product.price}
                    onChange={HandelinputChang}
                    className="form-control"
                    placeholder="Enter price"
                  />
                </div>

                {/* Quantity */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">Quantity*</label>
                  <input
                    type="number"
                    name="qty"
                    id="qty"
                    value={Product.qty}
                    onChange={HandelinputChang}
                    className="form-control"
                    placeholder="Enter quantity"
                  />
                </div>

                {/* Size */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">Size</label>
                  <input
                    type="text"
                    name="size"
                    id="size"
                    value={Product.size}
                    onChange={HandelinputChang}
                    className="form-control"
                    placeholder="Enter size"
                  />
                </div>

                {/* Weight */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">Weight</label>
                  <input
                    type="text"
                    name="weight"
                    id="weight"
                    value={Product.weight}
                    onChange={HandelinputChang}
                    className="form-control"
                    placeholder="Enter weight"
                  />
                </div>

                {/* Height */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">Height</label>
                  <input
                    type="text"
                    name="height"
                    id="height"
                    value={Product.height}
                    onChange={HandelinputChang}
                    className="form-control"
                    placeholder="Enter height"
                  />
                </div>

                {/* Color */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">Color</label>
                  <input
                    type="text"
                    name="color"
                    id="color"
                    value={Product.color}
                    onChange={HandelinputChang}
                    className="form-control"
                    placeholder="Enter color"
                  />
                </div>

                {/* Available */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">Available*</label>

                  <select
                    name="isAvailable"
                    id="isAvailable"
                    className="form-select"
                    defaultValue=""
                    value={Product.isAvailable}
                    onChange={HandelinputChang}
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
                  <input
                    type="url"
                    name="imgurl"
                    id="imgurl"
                    value={Product.imgurl}
                    onChange={HandelinputChang}
                    className="form-control"
                    placeholder="Enter image URL"
                  />
                </div>

                {/* Description */}
                <div className="col-12 mb-3">
                  <label className="form-label">Description*</label>
                  <textarea
                    name="description"
                    id="description"
                    value={Product.description}
                    onChange={HandelinputChang}
                    className="form-control"
                    rows="3"
                    placeholder="Write product description"
                  ></textarea>
                </div>
                <input
                  type="hidden"
                  id="sellerId"
                  name="sellerId"
                  value={profile?._id}
                />
              </div>

              {/* Submit Button */}
              <div className="text-center mt-3">
                <input
                  type="submit"
                  value={"Add Product"}
                  className="btn btn-primary px-5 py-2 rounded-pill"
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default AddProduct;
