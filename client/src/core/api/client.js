import axios from "axios";

const TOKEN_STORAGE_KEY = "portfolio_admin_token";

const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api",
    timeout: 15000,
});

export const getStoredToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(TOKEN_STORAGE_KEY);
};

export const setStoredToken = (token) => {
    if (typeof window === "undefined") return;
    if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
};

apiClient.interceptors.request.use(
    (config) => {
        const token = getStoredToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const message =
            error?.response?.data?.message ||
            error?.message ||
            "Something went wrong while calling API";

        const normalizedError = new Error(message);
        normalizedError.status = error?.response?.status;
        normalizedError.data = error?.response?.data;
        return Promise.reject(normalizedError);
    }
);

export default apiClient;