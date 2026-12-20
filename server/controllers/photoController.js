import fs from "fs";
import Photo from "../models/Photo.js";
import imagekit from "../config/imageKit.js";
import { parseBoolean } from "../utils/parseBoolean.js";

// গ্যালারিতে নতুন ছবি আপলোড (Multer + ImageKit)
export const uploadPhoto = async (req, res) => {
    try {
        const { title, caption, category, album, isPublished } = req.body;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Photo file is required",
            });
        }

        const fileBuffer = fs.readFileSync(req.file.path);
        const uploadResponse = await imagekit.files.upload({
            file: fileBuffer.toString("base64"),
            fileName: req.file.originalname,
            folder: "/gallery",
        });

        // লোকাল টেম্পোরারি ফাইল ক্লিনআপ
        fs.unlink(req.file.path, () => { });

        const fallbackTitle = req.file.originalname.replace(/\.[^/.]+$/, "");

        const photo = await Photo.create({
            title: title?.trim() || fallbackTitle,
            caption: caption?.trim() || "",
            category: category?.trim() || "General",
            album: album?.trim() || "Default",
            imageUrl: uploadResponse.url,
            imageFileId: uploadResponse.fileId,
            isPublished: parseBoolean(isPublished, true),
        });

        return res.status(201).json({
            success: true,
            message: "Photo uploaded to gallery successfully",
            photo,
        });
    } catch (error) {
        if (req.file?.path) {
            fs.unlink(req.file.path, () => { });
        }
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to upload photo",
        });
    }
};

// সব প্রকাশিত ছবি আনা (category, album, search query filter-সহ)
export const getAllPhotos = async (req, res) => {
    try {
        const { category, album, search } = req.query;
        const filter = { isPublished: true };

        if (category && category.toLowerCase() !== "all") {
            filter.category = category.trim();
        }

        if (album && album.toLowerCase() !== "all") {
            filter.album = album.trim();
        }

        if (search && search.trim()) {
            const regex = new RegExp(search.trim(), "i");
            filter.$or = [{ title: regex }, { caption: regex }, { category: regex }];
        }

        const photos = await Photo.find(filter).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: photos.length,
            photos,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch photos",
        });
    }
};

// ID দিয়ে একটি ছবি আনা
export const getPhotoById = async (req, res) => {
    try {
        const photo = await Photo.findById(req.params.id);

        if (!photo) {
            return res.status(404).json({
                success: false,
                message: "Photo not found",
            });
        }

        return res.status(200).json({
            success: true,
            photo,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch photo",
        });
    }
};

// ImageKit এবং MongoDB উভয় জায়গা থেকে ছবি ডিলিট করা
export const deletePhoto = async (req, res) => {
    try {
        const photo = await Photo.findById(req.params.id);

        if (!photo) {
            return res.status(404).json({
                success: false,
                message: "Photo not found",
            });
        }

        if (photo.imageFileId) {
            try {
                await imagekit.files.delete(photo.imageFileId);
            } catch (ikError) {
                console.warn("ImageKit delete warning:", ikError.message);
            }
        }

        await photo.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Photo deleted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to delete photo",
        });
    }
};