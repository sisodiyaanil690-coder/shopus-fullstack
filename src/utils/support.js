import api from "./AxiosConfig";

export const supportCategories = [
  "Order Issue",
  "Payment Issue",
  "Refund Request",
  "Product Issue",
  "Delivery Issue",
  "Account Issue",
  "Other",
];

export const supportPriorities = ["low", "medium", "high", "urgent"];
export const supportStatuses = [
  "open",
  "in_progress",
  "waiting_for_customer",
  "resolved",
  "closed",
  "reopened",
];

export const statusLabel = (status) =>
  ({
    in_progress: "In Progress",
    waiting_for_customer: "Waiting for Customer",
  })[status] || status?.replaceAll("_", " ") || "Unknown";

export const formatSupportDate = (value) =>
  value ? new Date(value).toLocaleString() : "—";

export const downloadSupportAttachment = async (url, filename) => {
  const response = await api.get(url, { responseType: "blob" });
  const objectUrl = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename || "support-attachment";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
};
