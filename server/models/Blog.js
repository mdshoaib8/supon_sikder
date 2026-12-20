import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
    {
        author: {
            type: String,
            required: true,
            trim: true,
            default: "Anonymous",
        },
        text: {
            type: String,
            required: true,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

const blogSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        subTitle: {
            type: String,
            trim: true,
            default: "",
        },
        description: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            required: true,
            trim: true,
        },
        image: {
            type: String,
            default: "",
        },
        imageFileId: {
            type: String,
            default: "",
        },
        isPublished: {
            type: Boolean,
            default: true,
        },
        isFeatured: {
            type: Boolean,
            default: false,
        },
        isLatest: {
            type: Boolean,
            default: false,
        },
        likes: {
            type: Number,
            default: 0,
            min: 0,
        },
        comments: {
            type: [commentSchema],
            default: [],
        },
    },
    {
        timestamps: true,
    }
);

blogSchema.index({ isPublished: 1, createdAt: -1 });
blogSchema.index({ title: "text", subTitle: "text", description: "text", category: "text" });

const Blog = mongoose.model("Blog", blogSchema);

export default Blog;