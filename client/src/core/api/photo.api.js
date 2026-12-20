import apiClient from "./client";

export const getPhotosRequest = (params = {}) => {
    return apiClient.get("/photos", { params });
};

export const getPhotoByIdRequest = (id) => {
    return apiClient.get(`/photos/${id}`);
};

export const uploadPhotoRequest = (formData) => {
    return apiClient.post("/photos", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
};

export const deletePhotoRequest = (id) => {
    return apiClient.delete(`/photos/${id}`);
};