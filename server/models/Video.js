import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        youtubeUrl: {
            type: String,
            required: true,
            trim: true,
        },
        videoId: {
            type: String,
            required: true,
            trim: true,
            index: true,
        },
        embedUrl: {
            type: String,
            required: true,
            trim: true,
        },
        thumbnailUrl: {
            type: String,
            required: true,
            trim: true,
        },
        category: {
            type: String,
            trim: true,
            default: "General",
        },
        description: {
            type: String,
            trim: true,
            default: "",
        },
        isPublished: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

videoSchema.index({ isPublished: 1, createdAt: -1 });

const Video = mongoose.model("Video", videoSchema);

export default Video;