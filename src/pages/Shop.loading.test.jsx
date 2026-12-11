import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import api from "../utils/AxiosConfig";
import BrandByproduct from "./BrandByproduct";
import CategoryByproduct from "./CategoryByproduct";
import Home from "./Home";
import Shop from "./Shop";

jest.mock("react-router-dom", () => {
  const React = require("react");
  return {
    Link: ({ to, children, ...props }) =>
      React.createElement("a", { href: to, ...props }, children),
    useSearchParams: () => [new URLSearchParams()],
    useParams: () => ({ id: "listing-id" }),
  };
});
jest.mock("../utils/AxiosConfig", () => ({
  get: jest.fn(),
}));
jest.mock("../component/Header", () => () => null);
jest.mock("../component/Footer", () => () => null);
jest.mock("../component/Breadcrumb", () => () => null);
jest.mock("react-slick", () => {
  const React = require("react");
  return {
    __esModule: true,
    default: ({ children }) => React.createElement("div", null, children),
  };
});

const productEndpoint = "/products/guest/productfetch";
const product = {
  _id: "product-1",
  name: "Test product",
  price: 25,
  imgurl: "/test-product.jpg",
};

function renderShop() {
  return render(<Shop />);
}

function mockSidebarResponses() {
  api.get.mockImplementation((url) => {
    if (url === "/category/Categorysget") {
      return Promise.resolve({ data: { categorys: [] } });
    }
    if (url === "/brand/fetchbrand") {
      return Promise.resolve({ data: { Brands: [] } });
    }
    return Promise.resolve({ data: { products: [product] } });
  });
}

beforeEach(() => {
  window.scrollTo = jest.fn();
  mockSidebarResponses();
});

afterEach(() => {
  jest.useRealTimers();
  jest.clearAllMocks();
});

test("shows eight skeleton cards after a slow response and replaces them with products", async () => {
  let resolveProductRequest;
  api.get.mockImplementation((url) => {
    if (url === productEndpoint) {
      return new Promise((resolve) => {
        resolveProductRequest = resolve;
      });
    }
    return Promise.resolve({
      data: { categorys: [], Brands: [] },
    });
  });
  jest.useFakeTimers();

  const { container } = renderShop();
  expect(container.querySelectorAll(".product-card-skeleton")).toHaveLength(0);

  act(() => {
    jest.advanceTimersByTime(180);
  });
  expect(container.querySelectorAll(".product-card-skeleton")).toHaveLength(8);

  await act(async () => {
    resolveProductRequest({ data: { products: [product] } });
  });
  expect(screen.getByText("Test product")).toBeTruthy();
  expect(container.querySelectorAll(".product-card-skeleton")).toHaveLength(0);
});

test("shows the shared skeleton in the home product grid and replaces it with products", async () => {
  let resolveProductRequest;
  api.get.mockImplementation((url) => {
    if (url === productEndpoint) {
      return new Promise((resolve) => {
        resolveProductRequest = resolve;
      });
    }
    return Promise.resolve({
      data:
        url === "/category/Categorysget" || url === "category/Categorysget"
          ? { categorys: [] }
          : { Brands: [] },
    });
  });
  jest.useFakeTimers();

  const { container } = render(<Home />);
  expect(container.querySelectorAll(".product-card-skeleton")).toHaveLength(0);

  act(() => {
    jest.advanceTimersByTime(180);
  });
  expect(container.querySelectorAll(".product-card-skeleton")).toHaveLength(8);

  await act(async () => {
    resolveProductRequest({ data: { products: [product] } });
  });
  expect(screen.getAllByText("Test product").length).toBeGreaterThan(0);
  expect(container.querySelectorAll(".product-card-skeleton")).toHaveLength(0);
});

test.each([
  [
    "category listings",
    CategoryByproduct,
    "/products/categorybyproduct/listing-id",
  ],
  ["brand listings", BrandByproduct, "/products/brandbyproduct/listing-id"],
])("shows the shared skeleton in %s", async (_label, ListingPage, endpoint) => {
  let resolveProductRequest;
  api.get.mockImplementation((url) => {
    if (url === endpoint) {
      return new Promise((resolve) => {
        resolveProductRequest = resolve;
      });
    }
    if (url === "/category/Categorysget") {
      return Promise.resolve({ data: { categorys: [] } });
    }
    if (url === "/brand/fetchbrand") {
      return Promise.resolve({ data: { Brands: [] } });
    }
    return Promise.resolve({ data: { products: [product] } });
  });
  jest.useFakeTimers();

  const { container } = render(<ListingPage />);
  expect(container.querySelectorAll(".product-card-skeleton")).toHaveLength(0);

  act(() => {
    jest.advanceTimersByTime(180);
  });
  expect(container.querySelectorAll(".product-card-skeleton")).toHaveLength(8);

  await act(async () => {
    resolveProductRequest({ data: { products: [product] } });
  });
  expect(screen.getByText("Test product")).toBeTruthy();
  expect(container.querySelectorAll(".product-card-skeleton")).toHaveLength(0);
});

test("shows a separate empty state when the API returns no products", async () => {
  api.get.mockImplementation((url) =>
    Promise.resolve({
      data: {
        products: [],
        categorys: [],
        Brands: [],
      },
    }),
  );

  renderShop();
  expect(
    await screen.findByText("No products are available right now."),
  ).toBeTruthy();
});

test("shows an error and retries the product request", async () => {
  let productRequests = 0;
  api.get.mockImplementation((url) => {
    if (url === productEndpoint) {
      productRequests += 1;
      if (productRequests === 1) {
        return Promise.reject(new Error("Network unavailable"));
      }
      return Promise.resolve({ data: { products: [product] } });
    }
    return Promise.resolve({
      data: { categorys: [], Brands: [] },
    });
  });

  renderShop();
  expect(await screen.findByText("Unable to load products.")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByText("Test product")).toBeTruthy();
});
