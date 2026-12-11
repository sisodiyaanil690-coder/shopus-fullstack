import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import api from "../utils/AxiosConfig";
import Contact from "./Contact";

jest.mock("../component/Header", () => () => null);
jest.mock("../component/Footer", () => () => null);
jest.mock("../component/Breadcrumb", () => () => null);
jest.mock("../utils/AxiosConfig", () => ({ post: jest.fn() }));

test("validates required fields and Indian mobile number before sending", async () => {
  render(<Contact />);
  expect(screen.getByRole("link", { name: "Ahmedabad, Gujarat, India" }).getAttribute("href"))
    .toContain("maps/search");
  expect(screen.getByRole("link", { name: "sisodiyaanil690@gmail.com" }).getAttribute("href"))
    .toBe("mailto:sisodiyaanil690@gmail.com");
  expect(screen.getByRole("link", { name: "6354218997" }).getAttribute("href"))
    .toBe("tel:6354218997");
  fireEvent.click(screen.getByRole("button", { name: "Submit Request" }));

  expect(await screen.findByText("Enter your full name.")).toBeTruthy();
  expect(screen.getByText("Enter a valid email address.")).toBeTruthy();
  expect(screen.getByText("Enter a valid Indian mobile number.")).toBeTruthy();
  expect(screen.getByText("Enter a subject.")).toBeTruthy();
  expect(screen.getByText("Enter a message.")).toBeTruthy();
  expect(api.post).not.toHaveBeenCalled();
});

test("clears the form and shows success only after the API confirms saving", async () => {
  api.post.mockResolvedValue({
    status: 201,
    data: { success: true, requestId: "saved-request-id" },
  });
  render(<Contact />);
  fireEvent.change(screen.getByLabelText("Full Name*"), {
    target: { value: "Ada Lovelace" },
  });
  fireEvent.change(screen.getByLabelText("Email Address*"), {
    target: { value: "ada@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Mobile Number*"), {
    target: { value: "6354218997" },
  });
  fireEvent.change(screen.getByLabelText("Subject*"), {
    target: { value: "Order question" },
  });
  fireEvent.change(screen.getByLabelText("Message / Describe Your Problem*"), {
    target: { value: "Please help me." },
  });
  fireEvent.click(screen.getByRole("button", { name: "Submit Request" }));

  expect(await screen.findByRole("status")).toHaveTextContent(
    "Your contact request has been submitted successfully.",
  );
  await waitFor(() => {
    expect(api.post).toHaveBeenCalledWith("/contact", {
      name: "Ada Lovelace",
      email: "ada@example.com",
      phone: "6354218997",
      subject: "Order question",
      message: "Please help me.",
    });
  });
  expect(screen.getByLabelText("Full Name*")).toHaveValue("");
});

test("shows backend failures and keeps the unsent form data", async () => {
  api.post.mockRejectedValue({
    response: { data: { message: "Unable to submit your contact request." } },
  });
  render(<Contact />);
  fireEvent.change(screen.getByLabelText("Full Name*"), {
    target: { value: "Ada Lovelace" },
  });
  fireEvent.change(screen.getByLabelText("Email Address*"), {
    target: { value: "ada@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Mobile Number*"), {
    target: { value: "6354218997" },
  });
  fireEvent.change(screen.getByLabelText("Subject*"), {
    target: { value: "Order question" },
  });
  fireEvent.change(screen.getByLabelText("Message / Describe Your Problem*"), {
    target: { value: "Please help me." },
  });
  fireEvent.click(screen.getByRole("button", { name: "Submit Request" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Unable to submit your contact request.",
  );
  expect(screen.getByLabelText("Full Name*")).toHaveValue("Ada Lovelace");
});
