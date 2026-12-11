import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import api from "../utils/AxiosConfig";
import CreateAccount from "./CreateAccount";

jest.mock("../component/Header", () => () => null);
jest.mock("../component/Footer", () => () => null);
jest.mock("../utils/AxiosConfig", () => ({ post: jest.fn() }));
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
  window.alert = jest.fn();
});

test("signup password stays independently toggleable and resets after successful signup", async () => {
  api.post.mockResolvedValue({ data: { success: true } });
  const { container } = render(<CreateAccount />);
  fireEvent.change(screen.getByLabelText("UserName*"), {
    target: { value: "Ada" },
  });
  fireEvent.change(screen.getByLabelText("Phone*"), {
    target: { value: "6354218997" },
  });
  fireEvent.change(screen.getByLabelText("Email*"), {
    target: { value: "ada@example.com" },
  });
  const password = screen.getByLabelText("Password*");
  fireEvent.change(password, { target: { value: "newSecret123" } });
  fireEvent.click(screen.getByRole("button", { name: "Show password" }));

  expect(password).toHaveAttribute("type", "text");
  expect(api.post).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText("profile*"), {
    target: { value: "https://example.com/profile.png" },
  });
  fireEvent.submit(container.querySelector("form"));

  await waitFor(() => {
    expect(api.post).toHaveBeenCalledWith(
      "/auth/signup",
      {
        username: "Ada",
        phone: "6354218997",
        email: "ada@example.com",
        password: "newSecret123",
        profile: "https://example.com/profile.png",
      },
      { skipAuth: true },
    );
  });
  await waitFor(() => {
    expect(password).toHaveAttribute("type", "password");
    expect(password).toHaveValue("");
  });
});
