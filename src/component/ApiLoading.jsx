import { useSyncExternalStore } from "react";
import {
  getApiLoadingSnapshot,
  subscribeToApiLoading,
} from "../utils/apiLoading";
import "./ApiLoading.css";

function ApiLoading() {
  const isLoading = useSyncExternalStore(
    subscribeToApiLoading,
    getApiLoadingSnapshot,
    getApiLoadingSnapshot
  );

  if (!isLoading) {
    return null;
  }

  return (
    <div className="api-loading-overlay" role="status" aria-live="polite">
      <span className="api-loading-spinner" aria-hidden="true" />
      <span className="api-loading-label">Loading...</span>
    </div>
  );
}

export default ApiLoading;
