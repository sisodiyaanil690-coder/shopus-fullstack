import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import ShowHidePasswordInput from "./ShowHidePasswordInput";

function PasswordForm({ onSubmit }) {
  const [resetKey, setResetKey] = useState(0);
  return (
    <form onSubmit={onSubmit}>
      <label htmlFor="current">Current password</label>
      <ShowHidePasswordInput id="current" name="current" resetKey={resetKey} visibilityLabel="current password" />
      <label htmlFor="new">New password</label>
      <ShowHidePasswordInput id="new" name="new" resetKey={resetKey} visibilityLabel="new password" />
      <label htmlFor="confirm">Confirm password</label>
      <ShowHidePasswordInput id="confirm" name="confirm" resetKey={resetKey} visibilityLabel="confirm password" />
      <button type="button" onClick={() => setResetKey((current) => current + 1)}>
        Reset
      </button>
      <button type="submit">Submit</button>
    </form>
  );
}

test("password fields toggle independently and reset to hidden", async () => {
  const onSubmit = jest.fn((event) => event.preventDefault());
  render(<PasswordForm onSubmit={onSubmit} />);
  const current = screen.getByLabelText("Current password");
  const next = screen.getByLabelText("New password");
  const confirm = screen.getByLabelText("Confirm password");

  expect(current).toHaveAttribute("type", "password");
  expect(next).toHaveAttribute("type", "password");
  expect(confirm).toHaveAttribute("type", "password");

  fireEvent.click(screen.getByRole("button", { name: "Show new password" }));
  expect(next).toHaveAttribute("type", "text");
  expect(current).toHaveAttribute("type", "password");
  expect(confirm).toHaveAttribute("type", "password");

  fireEvent.click(screen.getByRole("button", { name: "Show confirm password" }));
  expect(confirm).toHaveAttribute("type", "text");
  fireEvent.click(screen.getByRole("button", { name: "Hide new password" }));
  expect(next).toHaveAttribute("type", "password");
  expect(confirm).toHaveAttribute("type", "text");

  fireEvent.click(screen.getByRole("button", { name: "Reset" }));
  await waitFor(() => {
    expect(confirm).toHaveAttribute("type", "password");
  });
  expect(next).toHaveAttribute("type", "password");
});

test("toggle is keyboard reachable and never submits its containing form", async () => {
  const onSubmit = jest.fn((event) => event.preventDefault());
  render(<PasswordForm onSubmit={onSubmit} />);
  await userEvent.tab();
  await userEvent.tab();
  expect(screen.getByRole("button", { name: "Show current password" })).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(screen.getByLabelText("Current password")).toHaveAttribute("type", "text");
  expect(onSubmit).not.toHaveBeenCalled();
});
