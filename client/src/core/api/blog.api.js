import apiClient from "./client";

export const getBlogsRequest = (params = {}) => {
    return apiClient.get("/blogs", { params });
};

export const getFeaturedBlogsRequest = (params = {}) => {
    return apiClient.get("/blogs/featured", { params });
};

export const getLatestBlogsRequest = (params = {}) => {
    return apiClient.get("/blogs/latest", { params });
};

export const getBlogByIdRequest = (id) => {
    return apiClient.get(`/blogs/${id}`);
};

export const getBlogCommentsRequest = (id) => {
    return apiClient.get(`/blogs/${id}/comments`);
};

export const likeBlogRequest = (id) => {
    return apiClient.post(`/blogs/${id}/like`);
};

export const addBlogCommentRequest = (id, payload) => {
    return apiClient.post(`/blogs/${id}/comments`, payload);
};

export const deleteBlogCommentRequest = (blogId, commentId) => {
    return apiClient.delete(`/blogs/${blogId}/comments/${commentId}`);
};

export const createBlogRequest = (formData) => {
    return apiClient.post("/blogs", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
};

export const updateBlogRequest = (id, payload) => {
    const isFormData = payload instanceof FormData;
    return apiClient.patch(
        `/blogs/${id}`,
        payload,
        isFormData
            ? { headers: { "Content-Type": "multipart/form-data" } }
            : undefined
    );
};

export const updateBlogFlagsRequest = (id, payload) => {
    return apiClient.patch(`/blogs/${id}/flags`, payload);
};

export const deleteBlogRequest = (id) => {
    return apiClient.delete(`/blogs/${id}`);
};