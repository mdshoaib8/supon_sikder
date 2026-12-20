import apiClient from "./client";

export const sendMessageRequest = (payload) => {
    return apiClient.post("/messages", payload);
};

export const getMessagesRequest = (params = {}) => {
    return apiClient.get("/messages", { params });
};

export const markMessageReadRequest = (id, payload = { isRead: true }) => {
    return apiClient.patch(`/messages/${id}/read`, payload);
};

export const deleteMessageRequest = (id) => {
    return apiClient.delete(`/messages/${id}`);
};