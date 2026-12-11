import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/About";
import Shop from "./pages/Shop";
import Contact from "./pages/Contact";
import ProductDetail from "./pages/ProductDetail";
import UserDashboard from "./pages/UserDashboard";
import CreateAccount from "./pages/CreateAccount";
import Login from "./pages/Login";
import ManageBrand from "./pages/ManageBrand";
import Faq from "./pages/Faq";
import PrivecyPolicy from "./pages/PrivecyPolicy";
import Addbrand from "./pages/Addbrand";
import ManageCategory from "./pages/ManageCategory";
import Addcategory from "./pages/Addcategory";
import Manageproduct from "./pages/Manageproduct";
import AddProduct from "./pages/AddProduct";
import Updateproduct from "./pages/updateproduct";
import CategoryByproduct from "./pages/CategoryByproduct";
import BrandByproduct from "./pages/BrandByproduct";
import Profileedit from "./pages/Profileedit";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Wishlist from "./pages/Wishlist";
import Support from "./pages/Support";
import CreateSupportTicket from "./pages/CreateSupportTicket";
import MySupportTickets from "./pages/MySupportTickets";
import SupportTicketDetails from "./pages/SupportTicketDetails";
import ApiLoading from "./component/ApiLoading";
import ProtectedRoute from "./utils/ProtectedRoutes";
import AuthProvider from "./utils/AuthProvider";
import "./utils/AxiosConfig";
import AIChatAssistant from "./component/AichatAssistant/AIChatAssistant";
function App() {
  return (
    <>
      <ApiLoading />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/categorybyproduct" element={<CategoryByproduct />} />
          <Route
            path="/categorybyproduct/:id"
            element={<CategoryByproduct />}
          />
          <Route path="/brandbyproduct" element={<BrandByproduct />} />
          <Route path="/brandbyproduct/:id" element={<BrandByproduct />} />

          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route
            path="/support"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <Support />
              </ProtectedRoute>
            }
          />
          <Route
            path="/support/create"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <CreateSupportTicket />
              </ProtectedRoute>
            }
          />
          <Route
            path="/support/tickets"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <MySupportTickets />
              </ProtectedRoute>
            }
          />
          <Route
            path="/support/tickets/:ticketId"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <SupportTicketDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/userprofile"
            element={
              <ProtectedRoute allowedRoles={["user", "seller"]}>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Profileedit"
            element={
              <ProtectedRoute>
                <Profileedit />
              </ProtectedRoute>
            }
          />

          <Route path="/Productinfo/:id" element={<ProductDetail />} />
          <Route path="/createaccount" element={<CreateAccount />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/managebrand"
            element={<ProtectedRoute allowedRoles={["seller"]}><ManageBrand /></ProtectedRoute>}
          />
          <Route
            path="/addbrand"
            element={<ProtectedRoute allowedRoles={["seller"]}><Addbrand /></ProtectedRoute>}
          />
          <Route
            path="/managecategory"
            element={<ProtectedRoute allowedRoles={["seller"]}><ManageCategory /></ProtectedRoute>}
          />
          <Route
            path="/addcategory"
            element={<ProtectedRoute allowedRoles={["seller"]}><Addcategory /></ProtectedRoute>}
          />
          <Route
            path="/manageproduct"
            element={<ProtectedRoute allowedRoles={["seller"]}><Manageproduct /></ProtectedRoute>}
          />
          <Route
            path="/addproduct"
            element={<ProtectedRoute allowedRoles={["seller"]}><AddProduct /></ProtectedRoute>}
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <Wishlist />
              </ProtectedRoute>
            }
          />

          <Route
            path="/updateproduct/:id"
            element={<ProtectedRoute allowedRoles={["seller"]}><Updateproduct /></ProtectedRoute>}
          />
          <Route path="/privecypolicy" element={<PrivecyPolicy />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <AIChatAssistant />
        </AuthProvider>
      </BrowserRouter>
    </>
  );
}

export default App;
