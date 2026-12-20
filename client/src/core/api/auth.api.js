import apiClient from "./client";

export const loginRequest = (payload) => {
    return apiClient.post("/auth/login", payload);
};

export const getMeRequest = () => {
    return apiClient.get("/auth/me");
};