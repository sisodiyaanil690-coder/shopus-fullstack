let pendingRequests = 0;
const listeners = new Set();
const trackedRequests = new WeakSet();

const notifyListeners = () => {
  listeners.forEach((listener) => listener());
};

export const startApiRequest = (config) => {
  if (!trackedRequests.has(config)) {
    trackedRequests.add(config);
    pendingRequests += 1;
    notifyListeners();
  }
  return config;
};

export const finishApiRequest = (config) => {
  if (config && trackedRequests.delete(config)) {
    pendingRequests -= 1;
    notifyListeners();
  }
};

export const subscribeToApiLoading = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getApiLoadingSnapshot = () => pendingRequests > 0;
