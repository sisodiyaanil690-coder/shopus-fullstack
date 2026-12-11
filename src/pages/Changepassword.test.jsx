import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import api from "../utils/AxiosConfig";
import Logout from "../utils/logout";
import PasswordChange from "./Changepassword";

jest.mock("../utils/AxiosConfig", () => ({ post: jest.fn() }));
jest.mock("../utils/logout", () => jest.fn());
jest.mock("react-router-dom", () => ({
  useNavigate: () => jest.fn(),
}));

beforeEach(() => {
  api.post.mockReset();
  Logout.mockReset();
  window.alert = jest.fn();
});

test("change-password fields toggle independently and reset after successful submission", async () => {
  api.post.mockResolvedValue({ data: { success: true } });
  render(<PasswordChange />);
  const oldPassword = screen.getByLabelText("Current Password*");
  const newPassword = screen.getByLabelText("New Password*");
  const confirmPassword = screen.getByLabelText("Re-enter Password*");
  fireEvent.change(oldPassword, { target: { value: "oldSecret" } });
  fireEvent.change(newPassword, { target: { value: "newSecret123" } });
  fireEvent.change(confirmPassword, { target: { value: "newSecret123" } });
  fireEvent.click(screen.getByRole("button", { name: "Show current password" }));
  fireEvent.click(screen.getByRole("button", { name: "Show confirm password" }));

  expect(oldPassword).toHaveAttribute("type", "text");
  expect(newPassword).toHaveAttribute("type", "password");
  expect(confirmPassword).toHaveAttribute("type", "text");

  fireEvent.click(screen.getByRole("button", { name: "Update Password" }));
  await waitFor(() => {
    expect(api.post).toHaveBeenCalledWith("users/changepassword", {
      oldPassword: "oldSecret",
      newPassword: "newSecret123",
      confirmPassword: "newSecret123",
    });
  });
  await waitFor(() => {
    expect(oldPassword).toHaveValue("");
    expect(oldPassword).toHaveAttribute("type", "password");
    expect(confirmPassword).toHaveAttribute("type", "password");
  });
  expect(Logout).toHaveBeenCalledWith({
    sessionRevoked: true,
    navigate: expect.any(Function),
  });
});
