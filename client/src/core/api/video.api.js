import apiClient from "./client";

export const getVideosRequest = (params = {}) => {
    return apiClient.get("/videos", { params });
};

export const getVideoByIdRequest = (id) => {
    return apiClient.get(`/videos/${id}`);
};

export const addVideoRequest = (payload) => {
    return apiClient.post("/videos", payload);
};

export const deleteVideoRequest = (id) => {
    return apiClient.delete(`/videos/${id}`);
};