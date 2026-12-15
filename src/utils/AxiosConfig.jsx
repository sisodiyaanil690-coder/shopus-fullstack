
import axios from "axios";
import {
    clearAuthenticatedSession,
    getCsrfToken,
} from "./authState";
import {
    finishApiRequest,
    startApiRequest
} from "./apiLoading";

const baseURL = (
    process.env.REACT_APP_API_URL ||
    "https://shopus-backend-2.onrender.com/api"
).replace(/\/+$/, "");

const api = axios.create({
    baseURL,
    withCredentials: true,
});

// Loading interceptors
const addLoadingInterceptors = (client) => {
    client.interceptors.request.use(
        (config) => startApiRequest(config),
        (error) => {
            finishApiRequest(error.config);
            return Promise.reject(error);
        }
    );

    client.interceptors.response.use(
        (response) => {
            finishApiRequest(response.config);
            return response;
        },
        (error) => {
            finishApiRequest(error.config);
            return Promise.reject(error);
        }
    );
};

addLoadingInterceptors(axios);
addLoadingInterceptors(api);

const safeMethods = new Set(["get", "head", "options"]);

api.interceptors.request.use(
    (config) => {
        config.withCredentials = true;
        if (!safeMethods.has((config.method || "get").toLowerCase())) {
            const csrfToken = getCsrfToken();
            if (csrfToken) {
                config.headers = config.headers || {};
                config.headers["X-CSRF-Token"] = csrfToken;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const requestUrl = error.config?.url || "";
        const isPublicAuthRequest =
            requestUrl.endsWith("/auth/login") ||
            requestUrl.endsWith("/auth/signup");
        if (error.response?.status === 401 && !isPublicAuthRequest) {
            clearAuthenticatedSession();
        }
        return Promise.reject(error);
    }
);

export default api;
