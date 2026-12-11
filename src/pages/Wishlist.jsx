import React from "react";


import Header from "../component/Header";
import Footer from "../component/Footer";
import WishlistSection from "../component/wishlistcomponent/wishlistcomponent";
import Breadcrumb from "../component/Breadcrumb";

function Wishlist() {
  return (
    <>
      <Header />
      <Breadcrumb name="Wishlist" />
      <WishlistSection />
      <Footer />
    </>
  );
}

export default Wishlist;
