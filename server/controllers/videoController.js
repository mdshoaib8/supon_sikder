import Video from "../models/Video.js";
import { extractYouTubeId, buildYouTubeUrls } from "../utils/extractYouTubeId.js";
import { parseBoolean } from "../utils/parseBoolean.js";

// Save a new YouTube video for the Lightbox grid
export const addVideo = async (req, res) => {
    try {
        const { title, youtubeUrl, videoId: rawVideoId, category, description, isPublished } =
            req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                message: "Title is required",
            });
        }

        const videoId =
            extractYouTubeId(youtubeUrl) || extractYouTubeId(rawVideoId);

        if (!videoId) {
            return res.status(400).json({
                success: false,
                message: "Valid YouTube URL or 11-character video ID is required",
            });
        }

        const { embedUrl, thumbnailUrl } = buildYouTubeUrls(videoId);
        const normalizedUrl =
            typeof youtubeUrl === "string" && youtubeUrl.trim()
                ? youtubeUrl.trim()
                : `https://www.youtube.com/watch?v=${videoId}`;

        const video = await Video.create({
            title: title.trim(),
            youtubeUrl: normalizedUrl,
            videoId,
            embedUrl,
            thumbnailUrl,
            category: category?.trim() || "General",
            description: description?.trim() || "",
            isPublished: parseBoolean(isPublished, true),
        });

        return res.status(201).json({
            success: true,
            message: "Video added successfully",
            video,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to add video",
        });
    }
};

// Fetch published videos for the Lightbox gallery
export const getAllVideos = async (req, res) => {
    try {
        const { category } = req.query;
        const filter = { isPublished: true };

        if (category && category.toLowerCase() !== "all") {
            filter.category = category;
        }

        const videos = await Video.find(filter).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: videos.length,
            videos,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch videos",
        });
    }
};

// Fetch a single video by ID
export const getVideoById = async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({
                success: false,
                message: "Video not found",
            });
        }

        return res.status(200).json({
            success: true,
            video,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch video",
        });
    }
};

// Delete a video by ID
export const deleteVideo = async (req, res) => {
    try {
        const video = await Video.findByIdAndDelete(req.params.id);

        if (!video) {
            return res.status(404).json({
                success: false,
                message: "Video not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Video deleted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to delete video",
        });
    }
};