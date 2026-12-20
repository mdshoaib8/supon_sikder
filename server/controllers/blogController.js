import fs from "fs";
import Blog from "../models/Blog.js";
import imagekit from "../config/imageKit.js";
import { parseBoolean } from "../utils/parseBoolean.js";

// নতুন ব্লগ তৈরি (isFeatured ও isLatest ফ্ল্যাগসহ)
export const addBlog = async (req, res) => {
    try {
        const {
            title,
            subTitle,
            description,
            category,
            isPublished,
            isFeatured,
            isLatest,
        } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({
                success: false,
                message: "Title, description, and category are required",
            });
        }

        let imageUrl = "";
        let imageFileId = "";

        if (req.file) {
            const fileBuffer = fs.readFileSync(req.file.path);
            const uploadResponse = await imagekit.files.upload({
                file: fileBuffer.toString("base64"),
                fileName: req.file.originalname,
                folder: "/blogs",
            });

            imageUrl = uploadResponse.url;
            imageFileId = uploadResponse.fileId;

            // লোকাল টেম্পোরারি ফাইল ক্লিনআপ
            fs.unlink(req.file.path, () => { });
        }

        const blog = await Blog.create({
            title,
            subTitle: subTitle || "",
            description,
            category,
            image: imageUrl,
            imageFileId,
            isPublished: parseBoolean(isPublished, true),
            isFeatured: parseBoolean(isFeatured, false),
            isLatest: parseBoolean(isLatest, false),
        });

        return res.status(201).json({
            success: true,
            message: "Blog created successfully",
            blog,
        });
    } catch (error) {
        if (req.file?.path) {
            fs.unlink(req.file.path, () => { });
        }
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to create blog",
        });
    }
};

// ব্লগ আপডেট করা (লেখা, ফ্ল্যাগ বা নতুন ছবি)
export const updateBlog = async (req, res, next) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            if (req.file?.path) {
                fs.unlink(req.file.path, () => { });
            }
            return res.status(404).json({
                success: false,
                message: "Blog not found",
            });
        }

        const {
            title,
            subTitle,
            description,
            content,
            summary,
            category,
            tags,
            isPublished,
            isFeatured,
            isLatest,
        } = req.body || {};

        if (title !== undefined) blog.title = title;
        if (subTitle !== undefined) blog.subTitle = subTitle;
        if (description !== undefined) blog.description = description;
        if (content !== undefined) blog.content = content;
        if (summary !== undefined) blog.summary = summary;
        if (category !== undefined) blog.category = category;
        if (tags !== undefined) {
            blog.tags = Array.isArray(tags)
                ? tags
                : String(tags)
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean);
        }
        if (isPublished !== undefined) {
            blog.isPublished = parseBoolean(isPublished, blog.isPublished);
        }
        if (isFeatured !== undefined) {
            blog.isFeatured = parseBoolean(isFeatured, blog.isFeatured);
        }
        if (isLatest !== undefined) {
            blog.isLatest = parseBoolean(isLatest, blog.isLatest);
        }

        // নতুন ছবি আসলে ImageKit-এ আপলোড এবং পুরোনো ছবি ক্লিনআপ
        if (req.file) {
            const oldFileId = blog.imageFileId;
            const fileBuffer = fs.readFileSync(req.file.path);

            const uploadResponse = await imagekit.files.upload({
                file: fileBuffer.toString("base64"),
                fileName: `blog_${Date.now()}_${req.file.originalname}`,
                folder: "/blogs",
            });

            blog.image = uploadResponse.url;
            blog.imageFileId = uploadResponse.fileId;

            fs.unlink(req.file.path, () => { });

            if (oldFileId) {
                try {
                    await imagekit.files.delete(oldFileId);
                } catch (cleanupErr) {
                    console.error("Failed to delete old ImageKit file:", cleanupErr.message);
                }
            }
        }

        const updatedBlog = await blog.save();

        return res.status(200).json({
            success: true,
            message: "Blog updated successfully",
            blog: updatedBlog,
        });
    } catch (error) {
        if (req.file?.path) {
            fs.unlink(req.file.path, () => { });
        }
        next(error);
    }
};

// ব্লগ ডিলিট করা (সাথে ImageKit ছবি ক্লিনআপ)
export const deleteBlog = async (req, res, next) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found",
            });
        }

        if (blog.imageFileId) {
            try {
                await imagekit.files.delete(blog.imageFileId);
            } catch (cleanupErr) {
                console.error("Failed to delete ImageKit file:", cleanupErr.message);
            }
        }

        await blog.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Blog deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};

// সব প্রকাশিত ব্লগ আনা (category, featured, latest এবং search query filter-সহ)
export const getAllBlogs = async (req, res) => {
    try {
        const { category, featured, latest, search } = req.query;
        const filter = { isPublished: true };

        if (category && category.toLowerCase() !== "all") {
            filter.category = category;
        }

        if (featured !== undefined) {
            filter.isFeatured = parseBoolean(featured, false);
        }

        if (latest !== undefined) {
            filter.isLatest = parseBoolean(latest, false);
        }

        if (search && search.trim()) {
            const regex = new RegExp(search.trim(), "i");
            filter.$or = [
                { title: regex },
                { subTitle: regex },
                { description: regex },
                { category: regex },
            ];
        }

        const blogs = await Blog.find(filter).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: blogs.length,
            blogs,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch blogs",
        });
    }
};

// শুধু Featured ব্লগগুলো আনা
export const getFeaturedBlogs = async (req, res) => {
    try {
        const limit = Number(req.query.limit) || 0;

        let query = Blog.find({ isPublished: true, isFeatured: true }).sort({
            createdAt: -1,
        });

        if (limit > 0) {
            query = query.limit(limit);
        }

        const blogs = await query;

        return res.status(200).json({
            success: true,
            count: blogs.length,
            blogs,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch featured blogs",
        });
    }
};

// শুধু Latest ব্লগগুলো আনা
export const getLatestBlogs = async (req, res) => {
    try {
        const limit = Number(req.query.limit) || 0;

        let query = Blog.find({ isPublished: true, isLatest: true }).sort({
            createdAt: -1,
        });

        if (limit > 0) {
            query = query.limit(limit);
        }

        const blogs = await query;

        return res.status(200).json({
            success: true,
            count: blogs.length,
            blogs,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch latest blogs",
        });
    }
};

// ID দিয়ে একটি ব্লগ আনা
export const getBlogById = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found",
            });
        }

        return res.status(200).json({
            success: true,
            blog,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch blog",
        });
    }
};

// বিদ্যমান ব্লগের isFeatured বা isLatest ফ্ল্যাগ আপডেট করা
export const toggleBlogFlags = async (req, res) => {
    try {
        const { isFeatured, isLatest, isPublished } = req.body;
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found",
            });
        }

        if (isFeatured !== undefined) {
            blog.isFeatured = parseBoolean(isFeatured, blog.isFeatured);
        }

        if (isLatest !== undefined) {
            blog.isLatest = parseBoolean(isLatest, blog.isLatest);
        }

        if (isPublished !== undefined) {
            blog.isPublished = parseBoolean(isPublished, blog.isPublished);
        }

        await blog.save();

        return res.status(200).json({
            success: true,
            message: "Blog flags updated successfully",
            blog,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to update blog flags",
        });
    }
};

// ব্লগে লাইক দেওয়া (Social Feed)
export const likeBlog = async (req, res) => {
    try {
        const blog = await Blog.findByIdAndUpdate(
            req.params.id,
            { $inc: { likes: 1 } },
            { new: true }
        );

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Blog liked",
            likes: blog.likes,
            blog,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to like blog",
        });
    }
};

// ফিড থেকে সরাসরি ব্লগে কমেন্ট যোগ করা (Social Feed)
export const addComment = async (req, res) => {
    try {
        const { author, text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment text is required",
            });
        }

        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found",
            });
        }

        blog.comments.push({
            author: author?.trim() || "Anonymous",
            text: text.trim(),
        });

        await blog.save();

        const addedComment = blog.comments[blog.comments.length - 1];

        return res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comment: addedComment,
            comments: blog.comments,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to add comment",
        });
    }
};

// একটি ব্লগের নির্দিষ্ট কমেন্ট ডিলিট করা (Admin Moderation)
export const deleteComment = async (req, res, next) => {
    try {
        const { id, commentId } = req.params;

        const blog = await Blog.findById(id);
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found",
            });
        }

        const comment = blog.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found",
            });
        }

        comment.deleteOne();
        await blog.save();

        return res.status(200).json({
            success: true,
            message: "Comment deleted successfully",
            comments: blog.comments,
        });
    } catch (error) {
        next(error);
    }
};

// একটি ব্লগের সব কমেন্ট আনা (Social Feed)
export const getComments = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id).select("comments");

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found",
            });
        }

        return res.status(200).json({
            success: true,
            count: blog.comments.length,
            comments: blog.comments,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch comments",
        });
    }
};