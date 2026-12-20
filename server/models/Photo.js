import mongoose from "mongoose";

const photoSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        caption: {
            type: String,
            trim: true,
            default: "",
        },
        category: {
            type: String,
            trim: true,
            default: "General",
            index: true,
        },
        album: {
            type: String,
            trim: true,
            default: "Default",
            index: true,
        },
        imageUrl: {
            type: String,
            required: true,
            trim: true,
        },
        imageFileId: {
            type: String,
            required: true,
            trim: true,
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

photoSchema.index({ isPublished: 1, category: 1, createdAt: -1 });
photoSchema.index({ isPublished: 1, album: 1, createdAt: -1 });

const Photo = mongoose.model("Photo", photoSchema);

export default Photo;