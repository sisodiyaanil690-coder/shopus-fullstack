import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import api from "../utils/AxiosConfig";
import {
  clearAuthenticatedSession,
  setAuthenticatedSession,
} from "../utils/authState";
import { notifyCartWishlistUpdated } from "../utils/cartWishlistEvents";
import Header from "./Header";

jest.mock("../utils/AxiosConfig", () => ({
  get: jest.fn(),
}));
jest.mock("react-router-dom", () => {
  const React = jest.requireActual("react");
  return {
    Link: ({ children, to, ...props }) =>
      React.createElement("a", { ...props, href: to }, children),
    useLocation: () => ({ pathname: "/" }),
    useNavigate: () => jest.fn(),
  };
});

let cartProducts;
let wishlistProducts;

const renderHeader = () =>
  render(<Header />);

beforeEach(() => {
  cartProducts = [];
  wishlistProducts = [];
  api.get.mockReset().mockImplementation((path) =>
    Promise.resolve({
      data: {
        data: path.includes("/cart/") ? cartProducts : wishlistProducts,
      },
    }),
  );
  setAuthenticatedSession({
    user: { _id: "customer-1", role: "user" },
    csrfToken: "test-csrf-token",
  });
});

afterEach(() => {
  clearAuthenticatedSession();
});

test("shows zero for empty cart and wishlist results", async () => {
  renderHeader();

  await waitFor(() => {
    expect(
      screen.getAllByRole("link", { name: "Wishlist, 0 products" }),
    ).toHaveLength(1);
    expect(
      screen.getAllByRole("link", { name: "Cart, 0 products" }),
    ).toHaveLength(2);
  });
});

test("refreshes both counts after cart or wishlist changes", async () => {
  renderHeader();

  await screen.findAllByRole("link", { name: "Cart, 0 products" });
  cartProducts = [{ productId: "product-1" }];
  wishlistProducts = [{ productId: "product-2" }, { productId: "product-3" }];
  notifyCartWishlistUpdated();

  await waitFor(() => {
    expect(
      screen.getAllByRole("link", { name: "Cart, 1 product" }),
    ).toHaveLength(2);
    expect(
      screen.getAllByRole("link", { name: "Wishlist, 2 products" }),
    ).toHaveLength(1);
  });
});
