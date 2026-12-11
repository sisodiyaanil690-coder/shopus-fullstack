import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import api from "../utils/AxiosConfig";
import {
  clearLegacyAuthCookies,
  setAuthenticatedSession,
} from "../utils/authState";
import Login from "./Login";

jest.mock("../component/Header", () => () => null);
jest.mock("../component/Footer", () => () => null);
jest.mock("../utils/AxiosConfig", () => ({ post: jest.fn() }));
jest.mock("../utils/authState", () => ({
  clearLegacyAuthCookies: jest.fn(),
  setAuthenticatedSession: jest.fn(),
}));
jest.mock("react-router-dom", () => {
  const React = require("react");
  return {
    Link: ({ to, children, ...props }) =>
      React.createElement("a", { href: to, ...props }, children),
    useNavigate: () => jest.fn(),
  };
});

beforeEach(() => {
  api.post.mockReset();
  clearLegacyAuthCookies.mockReset();
  setAuthenticatedSession.mockReset();
  window.alert = jest.fn();
});

test("customer login submits the password while visible without changing auth flow", async () => {
  api.post.mockResolvedValue({ data: { success: true } });
  const { container } = render(<Login />);
  fireEvent.change(screen.getByLabelText("Email Address**"), {
    target: { value: "customer@example.com" },
  });
  const password = screen.getByLabelText("Password*");
  fireEvent.change(password, { target: { value: "secret123" } });
  fireEvent.click(screen.getByRole("button", { name: "Show password" }));

  expect(password).toHaveAttribute("type", "text");
  expect(api.post).not.toHaveBeenCalled();
  fireEvent.submit(container.querySelector("form"));

  await waitFor(() => {
    expect(api.post).toHaveBeenCalledWith("/auth/login", {
      email: "customer@example.com",
      password: "secret123",
    });
  });
  expect(clearLegacyAuthCookies).toHaveBeenCalled();
  expect(setAuthenticatedSession).toHaveBeenCalledWith({ success: true });
  expect(password).toHaveAttribute("type", "text");
});
