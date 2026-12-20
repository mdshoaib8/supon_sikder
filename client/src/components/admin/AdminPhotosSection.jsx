"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import {
    FiUploadCloud,
    FiTrash2,
    FiX,
    FiImage,
} from "react-icons/fi";
import apiClient from "../../core/api/client";

const emptyForm = {
    title: "",
    category: "General",
    description: "",
};

function getPhotoSrc(photo) {
    return (
        photo?.imageUrl ||
        photo?.url ||
        photo?.photoUrl ||
        photo?.src ||
        photo?.image ||
        ""
    );
}

export default function AdminPhotoManager({ onCountChange }) {
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [saving, setSaving] = useState(false);

    const loadPhotos = async () => {
        setLoading(true);
        try {
            const res = await apiClient.get("/photos");
            const list = Array.isArray(res)
                ? res
                : Array.isArray(res?.photos)
                    ? res.photos
                    : Array.isArray(res?.data)
                        ? res.data
                        : [];
            setPhotos(list);
            onCountChange?.(list.length);
        } catch (err) {
            toast.error(err?.message || "Failed to load gallery photos.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPhotos();
    }, []);

    useEffect(() => {
        return () => {
            if (previewUrl && previewUrl.startsWith("blob:")) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0] || null;
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image file.");
            return;
        }

        if (previewUrl && previewUrl.startsWith("blob:")) {
            URL.revokeObjectURL(previewUrl);
        }

        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const resetForm = () => {
        if (previewUrl && previewUrl.startsWith("blob:")) {
            URL.revokeObjectURL(previewUrl);
        }
        setSelectedFile(null);
        setPreviewUrl("");
        setForm(emptyForm);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const titleVal = String(form.title ?? "").trim();
        const categoryVal = String(form.category ?? "").trim() || "General";
        const descriptionVal = String(form.description ?? "").trim();

        if (!titleVal) {
            toast.error("Photo title is required.");
            return;
        }

        if (!selectedFile) {
            toast.error("Please select an image file to upload.");
            return;
        }

        setSaving(true);
        try {
            const formData = new FormData();
            formData.append("image", selectedFile);
            formData.append("title", titleVal);
            formData.append("category", categoryVal);
            formData.append("caption", descriptionVal);
            formData.append("description", descriptionVal);

            await apiClient.post("/photos", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            toast.success("Photo uploaded successfully.");
            resetForm();
            loadPhotos();
        } catch (err) {
            toast.error(err?.message || "Could not upload photo.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!id) return;
        try {
            await apiClient.delete(`/photos/${id}`);
            toast.success("Photo deleted.");
            const next = photos.filter((p) => (p?._id ?? p?.id) !== id);
            setPhotos(next);
            onCountChange?.(next.length);
        } catch (err) {
            toast.error(err?.message || "Could not delete photo.");
        }
    };

    return (
        <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 xl:grid-cols-12 gap-6"
        >
            <div className="xl:col-span-5 rounded-3xl border border-black/15 dark:border-white/20 bg-white/80 dark:bg-[#11001f]/70 backdrop-blur-xl p-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <p className="text-xs uppercase tracking-wider opacity-60">
                            Section 03 • Photos
                        </p>
                        <h2 className="text-xl font-ovo text-[#171717] dark:text-white">
                            Upload Gallery Photo
                        </h2>
                    </div>
                    {selectedFile && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="text-xs inline-flex items-center gap-1 opacity-75 hover:opacity-100 cursor-pointer"
                        >
                            <FiX className="w-3.5 h-3.5" />
                            <span>Clear</span>
                        </button>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        required
                        value={form.title ?? ""}
                        onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                        placeholder="Photo Title *"
                        className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                    />

                    <input
                        type="text"
                        value={form.category ?? ""}
                        onChange={(e) =>
                            setForm((p) => ({ ...p, category: e.target.value }))
                        }
                        placeholder="Category / Album"
                        className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                    />

                    <label className="block rounded-2xl border border-dashed border-black/25 dark:border-white/30 bg-[#fcf4ff]/70 dark:bg-[#2a004a]/35 p-4 text-center cursor-pointer hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a]/50 transition-colors">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="sr-only"
                        />
                        {previewUrl ? (
                            <div className="space-y-2.5">
                                <img
                                    src={previewUrl}
                                    alt={form.title || "Selected photo preview"}
                                    className="w-full h-40 object-cover rounded-xl border border-black/10 dark:border-white/15"
                                />
                                <p className="text-xs font-medium text-[#171717] dark:text-white truncate">
                                    {selectedFile ? selectedFile.name : "Selected photo"}
                                </p>
                                <span className="inline-block text-[11px] opacity-70 underline">
                                    Click to choose another image
                                </span>
                            </div>
                        ) : (
                            <div className="py-4 flex flex-col items-center justify-center gap-2">
                                <FiUploadCloud className="w-7 h-7 opacity-75" />
                                <p className="text-xs sm:text-sm font-medium text-[#171717] dark:text-white">
                                    Choose image file *
                                </p>
                                <p className="text-[11px] opacity-65">
                                    PNG, JPG, WEBP supported
                                </p>
                            </div>
                        )}
                    </label>

                    <textarea
                        rows={4}
                        value={form.description ?? ""}
                        onChange={(e) =>
                            setForm((p) => ({ ...p, description: e.target.value }))
                        }
                        placeholder="Photo description..."
                        className="w-full rounded-2xl px-4 py-3 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                    />

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium bg-[#171717] text-white dark:bg-white dark:text-[#11001f] hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
                    >
                        <FiUploadCloud className="w-4 h-4" />
                        <span>{saving ? "Uploading..." : "Upload Photo"}</span>
                    </button>
                </form>
            </div>

            <div className="xl:col-span-7 space-y-4">
                <h3 className="text-lg font-semibold text-[#171717] dark:text-white">
                    Gallery Photos ({photos.length})
                </h3>
                {loading ? (
                    <p className="text-sm opacity-70">Loading photos...</p>
                ) : photos.length === 0 ? (
                    <div className="rounded-2xl border border-black/15 dark:border-white/20 bg-white/75 dark:bg-[#11001f]/55 p-6 text-sm opacity-75">
                        No gallery photos available.
                    </div>
                ) : (
                    photos.map((photo, idx) => {
                        const id = photo?._id ?? photo?.id ?? idx;
                        const src = getPhotoSrc(photo);
                        return (
                            <div
                                key={id}
                                className="rounded-2xl border border-black/15 dark:border-white/20 bg-white/80 dark:bg-[#11001f]/70 backdrop-blur-xl p-4 flex items-center justify-between gap-4"
                            >
                                <div className="flex items-center gap-3.5 min-w-0">
                                    {src ? (
                                        <img
                                            src={src}
                                            alt={photo?.title || "Gallery photo"}
                                            className="w-16 h-12 rounded-xl object-cover shrink-0 border border-black/10 dark:border-white/15"
                                        />
                                    ) : (
                                        <div
                                            role="img"
                                            aria-label={`${photo?.title || "Photo"} — image slot`}
                                            className="w-16 h-12 rounded-xl border border-dashed border-black/20 dark:border-white/25 flex items-center justify-center shrink-0"
                                        >
                                            <FiImage className="w-4 h-4 opacity-60" />
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <h4 className="text-sm sm:text-base font-semibold text-[#171717] dark:text-white truncate">
                                            {photo?.title || "Untitled Photo"}
                                        </h4>
                                        <p className="text-xs opacity-70">
                                            {photo?.category || photo?.album || "General"}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(photo?._id ?? photo?.id)}
                                        aria-label="Delete photo"
                                        className="p-2 rounded-full border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                    >
                                        <FiTrash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </motion.section>
    );
}