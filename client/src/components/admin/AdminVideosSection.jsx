"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import apiClient from "../../core/api/client";

const emptyForm = {
    title: "",
    category: "General",
    youtubeUrlOrId: "",
    thumbnailUrl: "",
    description: "",
    isPublished: true,
};

function extractYouTubeId(input) {
    const raw = String(input ?? "").trim();
    if (!raw) return "";

    // Direct 11-character YouTube video ID
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) {
        return raw;
    }

    // Common YouTube URL patterns
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtube\.com\/watch\?.+&v=)([a-zA-Z0-9_-]{11})/,
        /youtu\.be\/([a-zA-Z0-9_-]{11})/,
        /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
        /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
        /youtube\.com\/v\/([a-zA-Z0-9_-]{11})/,
    ];

    for (const regex of patterns) {
        const match = raw.match(regex);
        if (match?.[1]) {
            return match[1];
        }
    }

    try {
        const parsed = new URL(raw);
        const vParam = parsed.searchParams.get("v");
        if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
            return vParam;
        }
    } catch {
        // Ignore invalid URL parse
    }

    return "";
}

export default function AdminVideosSection({ onCountChange }) {
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    const loadVideos = async () => {
        setLoading(true);
        try {
            const res = await apiClient.get("/videos");
            const list = Array.isArray(res)
                ? res
                : Array.isArray(res?.videos)
                    ? res.videos
                    : Array.isArray(res?.data)
                        ? res.data
                        : [];
            setVideos(list);
            onCountChange?.(list.length);
        } catch (err) {
            toast.error(err?.message || "Failed to load videos.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadVideos();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const titleVal = String(form.title ?? "").trim();
        const rawInput = String(form.youtubeUrlOrId ?? "").trim();
        const parsedVideoId = extractYouTubeId(rawInput);

        if (!titleVal) {
            toast.error("Video title is required.");
            return;
        }

        if (!parsedVideoId) {
            toast.error(
                "Valid YouTube URL or 11-character video ID is required."
            );
            return;
        }

        const normalizedYoutubeUrl = /^[a-zA-Z0-9_-]{11}$/.test(rawInput)
            ? `https://www.youtube.com/watch?v=${parsedVideoId}`
            : rawInput;

        const customThumb = String(form.thumbnailUrl ?? "").trim();
        const resolvedThumbnail =
            customThumb || `https://img.youtube.com/vi/${parsedVideoId}/hqdefault.jpg`;

        setSaving(true);
        try {
            const payload = {
                title: titleVal,
                category: String(form.category ?? "").trim() || "General",
                youtubeUrl: normalizedYoutubeUrl,
                videoId: parsedVideoId,
                embedUrl: `https://www.youtube.com/embed/${parsedVideoId}`,
                thumbnailUrl: resolvedThumbnail,
                description: String(form.description ?? "").trim(),
                isPublished: Boolean(form.isPublished),
            };

            await apiClient.post("/videos", payload);
            toast.success("Video added.");
            setForm(emptyForm);
            loadVideos();
        } catch (err) {
            toast.error(err?.message || "Could not save video.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!id) return;
        try {
            await apiClient.delete(`/videos/${id}`);
            toast.success("Video deleted.");
            const next = videos.filter((v) => (v?._id ?? v?.id) !== id);
            setVideos(next);
            onCountChange?.(next.length);
        } catch (err) {
            toast.error(err?.message || "Could not delete video.");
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
                <div className="mb-4">
                    <p className="text-xs uppercase tracking-wider opacity-60">
                        Section 04 • YouTube
                    </p>
                    <h2 className="text-xl font-ovo text-[#171717] dark:text-white">
                        Add Video
                    </h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        required
                        value={form.title ?? ""}
                        onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                        placeholder="Video Title *"
                        className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                    />

                    <input
                        type="text"
                        value={form.category ?? ""}
                        onChange={(e) =>
                            setForm((p) => ({ ...p, category: e.target.value }))
                        }
                        placeholder="Topic / Category"
                        className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                    />

                    <input
                        type="text"
                        required
                        value={form.youtubeUrlOrId ?? ""}
                        onChange={(e) =>
                            setForm((p) => ({ ...p, youtubeUrlOrId: e.target.value }))
                        }
                        placeholder="YouTube URL or 11-char Video ID *"
                        className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                    />

                    <input
                        type="text"
                        value={form.thumbnailUrl ?? ""}
                        onChange={(e) =>
                            setForm((p) => ({ ...p, thumbnailUrl: e.target.value }))
                        }
                        placeholder="Custom Thumbnail URL (optional)"
                        className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                    />

                    <textarea
                        rows={4}
                        value={form.description ?? ""}
                        onChange={(e) =>
                            setForm((p) => ({ ...p, description: e.target.value }))
                        }
                        placeholder="Video description..."
                        className="w-full rounded-2xl px-4 py-3 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                    />

                    <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
                        <input
                            type="checkbox"
                            checked={Boolean(form.isPublished)}
                            onChange={(e) =>
                                setForm((p) => ({ ...p, isPublished: e.target.checked }))
                            }
                        />
                        <span>Published</span>
                    </label>

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium bg-[#171717] text-white dark:bg-white dark:text-[#11001f] hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
                    >
                        <FiPlus className="w-4 h-4" />
                        <span>{saving ? "Saving..." : "Add Video"}</span>
                    </button>
                </form>
            </div>

            <div className="xl:col-span-7 space-y-4">
                <h3 className="text-lg font-semibold text-[#171717] dark:text-white">
                    Videos Library ({videos.length})
                </h3>
                {loading ? (
                    <p className="text-sm opacity-70">Loading videos...</p>
                ) : videos.length === 0 ? (
                    <div className="rounded-2xl border border-black/15 dark:border-white/20 bg-white/75 dark:bg-[#11001f]/55 p-6 text-sm opacity-75">
                        No videos available.
                    </div>
                ) : (
                    videos.map((video, idx) => {
                        const id = video?._id ?? video?.id ?? idx;
                        return (
                            <div
                                key={id}
                                className="rounded-2xl border border-black/15 dark:border-white/20 bg-white/80 dark:bg-[#11001f]/70 backdrop-blur-xl p-4 flex items-center justify-between gap-4"
                            >
                                <div className="min-w-0">
                                    <h4 className="text-sm sm:text-base font-semibold text-[#171717] dark:text-white truncate">
                                        {video?.title || "Untitled Video"}
                                    </h4>
                                    <p className="text-xs opacity-70 truncate">
                                        {video?.category || video?.topic || "General"} •{" "}
                                        {video?.youtubeUrl ||
                                            video?.videoUrl ||
                                            video?.url ||
                                            video?.videoId ||
                                            ""}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(video?._id ?? video?.id)}
                                        aria-label="Delete video"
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