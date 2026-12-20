"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
    FiVideo,
    FiSearch,
    FiX,
    FiPlay,
    FiTag,
    FiExternalLink,
} from "react-icons/fi";
import apiClient from "../../core/api/client";

function extractYouTubeId(input) {
    if (!input || typeof input !== "string") return "";
    const trimmed = input.trim();

    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
        return trimmed;
    }

    try {
        const url = new URL(trimmed);
        if (url.hostname.includes("youtu.be")) {
            return url.pathname.replace("/", "").slice(0, 11);
        }
        if (url.hostname.includes("youtube.com")) {
            const vParam = url.searchParams.get("v");
            if (vParam && vParam.length >= 11) return vParam.slice(0, 11);

            const parts = url.pathname.split("/").filter(Boolean);
            const embedIdx = parts.findIndex(
                (p) => p === "embed" || p === "shorts" || p === "live"
            );
            if (embedIdx !== -1 && parts[embedIdx + 1]) {
                return parts[embedIdx + 1].slice(0, 11);
            }
        }
    } catch {
        const match = trimmed.match(
            /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([a-zA-Z0-9_-]{11})/
        );
        if (match && match[1]) return match[1];
    }

    return "";
}

function getVideoRawLink(video) {
    return (
        video?.videoUrl ||
        video?.youtubeUrl ||
        video?.url ||
        video?.youtubeId ||
        video?.videoId ||
        ""
    );
}

function getVideoThumbnail(video) {
    if (video?.thumbnailUrl || video?.thumbnail) {
        return video.thumbnailUrl || video.thumbnail;
    }
    const ytId = extractYouTubeId(getVideoRawLink(video));
    return ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : "";
}

function getVideoEmbedSrc(video) {
    const raw = getVideoRawLink(video);
    const ytId = extractYouTubeId(raw);
    if (ytId) {
        return `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`;
    }
    return typeof raw === "string" ? raw : "";
}

function getVideoCategory(video) {
    return video?.category || video?.topic || "General";
}

const VideoSection = () => {
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [activeVideo, setActiveVideo] = useState(null);

    useEffect(() => {
        let active = true;

        const fetchVideos = async () => {
            setLoading(true);
            setErrorMsg("");
            try {
                const res = await apiClient.get("/videos");
                const list = Array.isArray(res)
                    ? res
                    : Array.isArray(res?.videos)
                        ? res.videos
                        : Array.isArray(res?.data)
                            ? res.data
                            : [];

                if (active) {
                    setVideos(list);
                }
            } catch (err) {
                if (active) {
                    setErrorMsg(err?.message || "Could not load videos.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchVideos();
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!activeVideo) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                setActiveVideo(null);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [activeVideo]);

    const categories = [
        "All",
        ...Array.from(
            new Set(
                videos
                    .map((v) => getVideoCategory(v))
                    .filter((c) => typeof c === "string" && c.trim().length > 0)
            )
        ),
    ];

    const filteredVideos = videos.filter((video) => {
        const cat = getVideoCategory(video);
        const catOk = selectedCategory === "All" || cat === selectedCategory;
        const q = searchQuery.trim().toLowerCase();
        const qOk =
            !q ||
            (video?.title || "").toLowerCase().includes(q) ||
            (video?.description || video?.caption || "").toLowerCase().includes(q) ||
            cat.toLowerCase().includes(q);
        return catOk && qOk;
    });

    return (
        <section
            id="videos"
            className="w-full px-5 sm:px-8 lg:px-14 xl:px-[12%] py-20 scroll-mt-20"
        >
            {/* Section Heading */}
            <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55 }}
                className="text-center mb-12"
            >
                <p className="text-sm sm:text-base font-ovo text-[#171717]/70 dark:text-[#ededed]/70 mb-1.5">
                    Watch &amp; Learn
                </p>
                <h2 className="text-3xl sm:text-5xl font-ovo text-[#171717] dark:text-white">
                    Featured Videos
                </h2>
                <p className="max-w-2xl mx-auto mt-3.5 text-sm sm:text-base text-[#171717]/75 dark:text-[#ededed]/80">
                    Select any video to zoom in with a blurred backdrop and watch it in
                    dedicated player mode with full details.
                </p>
            </motion.div>

            {/* Filter & Search */}
            <div className="max-w-6xl mx-auto mb-10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                {categories.length > 1 && (
                    <div className="flex flex-wrap items-center gap-2">
                        {categories.map((cat) => {
                            const active = selectedCategory === cat;
                            return (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${active
                                            ? "bg-[#171717] text-white dark:bg-white dark:text-[#11001f] border-transparent"
                                            : "bg-white/75 dark:bg-[#2a004a]/45 text-[#171717] dark:text-[#ededed] border-gray-300/80 dark:border-white/20 hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a]"
                                        }`}
                                >
                                    {cat}
                                </button>
                            );
                        })}
                    </div>
                )}

                <div className="relative md:ml-auto">
                    <FiSearch className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#171717]/50 dark:text-[#ededed]/50" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search videos..."
                        className="w-full sm:w-64 rounded-full pl-9 pr-4 py-2 text-xs sm:text-sm border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#11001f]/80 backdrop-blur-md text-[#171717] dark:text-[#ededed] placeholder:text-[#171717]/45 dark:placeholder:text-[#ededed]/45 outline-none"
                    />
                </div>
            </div>

            {/* Videos Grid */}
            <div className="max-w-6xl mx-auto">
                {loading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((n) => (
                            <div
                                key={n}
                                className="aspect-video rounded-2xl border border-gray-200/80 dark:border-white/15 bg-white/60 dark:bg-[#2a004a]/30 animate-pulse"
                            />
                        ))}
                    </div>
                )}

                {!loading && errorMsg && (
                    <div className="rounded-2xl border border-gray-300/80 dark:border-white/20 bg-white/75 dark:bg-[#2a004a]/40 p-8 text-center text-sm">
                        {errorMsg}
                    </div>
                )}

                {!loading && !errorMsg && filteredVideos.length === 0 && (
                    <div className="rounded-2xl border border-gray-300/80 dark:border-white/20 bg-white/75 dark:bg-[#2a004a]/40 p-10 text-center">
                        <FiVideo className="w-8 h-8 mx-auto mb-3 opacity-60" />
                        <p className="text-sm text-[#171717]/80 dark:text-[#ededed]/80">
                            No videos available right now.
                        </p>
                    </div>
                )}

                {!loading && !errorMsg && filteredVideos.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredVideos.map((video, idx) => {
                            const videoId = video?._id || video?.id || idx;
                            const thumb = getVideoThumbnail(video);
                            const category = getVideoCategory(video);
                            const title = video?.title || "Untitled Video";
                            const description =
                                video?.description || video?.caption || "";

                            return (
                                <motion.button
                                    key={videoId}
                                    type="button"
                                    onClick={() => setActiveVideo(video)}
                                    initial={{ opacity: 0, y: 18 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{
                                        duration: 0.45,
                                        delay: Math.min(idx * 0.05, 0.25),
                                    }}
                                    className="group text-left rounded-2xl border border-black/15 dark:border-white/20 bg-white/75 dark:bg-[#11001f]/65 backdrop-blur-md overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a]/70 hover:shadow-[4px_4px_0_#000] dark:hover:shadow-[4px_4px_0_#fff] cursor-pointer"
                                >
                                    <div className="relative aspect-video w-full overflow-hidden bg-black/10 dark:bg-white/5">
                                        {thumb ? (
                                            <img
                                                src={thumb}
                                                alt={video?.alt || title}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div
                                                role="img"
                                                aria-label={
                                                    video?.alt || `${title} — video thumbnail placeholder`
                                                }
                                                className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-xs text-[#171717]/60 dark:text-[#ededed]/65"
                                            >
                                                <FiVideo className="w-7 h-7 mb-2 opacity-60" />
                                                <span>{video?.alt || title}</span>
                                            </div>
                                        )}

                                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/35 transition-colors duration-300 flex items-center justify-center">
                                            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 dark:bg-[#11001f]/90 text-[#171717] dark:text-white shadow-lg transition-transform duration-300 group-hover:scale-110">
                                                <FiPlay className="w-5 h-5 ml-0.5" />
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-5 flex-1 flex flex-col justify-between">
                                        <div>
                                            <span className="inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-medium bg-[#fcf4ff] dark:bg-[#2a004a] text-[#171717] dark:text-[#ededed] border border-black/10 dark:border-white/15 mb-2">
                                                <FiTag className="w-3 h-3" />
                                                {category}
                                            </span>
                                            <h3 className="text-base font-semibold text-[#171717] dark:text-white line-clamp-1">
                                                {title}
                                            </h3>
                                            {description && (
                                                <p className="text-xs sm:text-sm text-[#171717]/70 dark:text-[#ededed]/75 line-clamp-2 mt-1">
                                                    {description}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </motion.button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Zoom + Blurred Backdrop Dedicated Video Player View */}
            <AnimatePresence>
                {activeVideo && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        onClick={() => setActiveVideo(null)}
                        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-2xl p-4 sm:p-8 flex items-center justify-center overflow-y-auto"
                    >
                        <motion.div
                            initial={{ scale: 0.84, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.88, opacity: 0, y: 12 }}
                            transition={{ type: "spring", stiffness: 280, damping: 24 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-4xl rounded-3xl border border-white/20 bg-white/90 dark:bg-[#11001f]/90 backdrop-blur-2xl text-[#171717] dark:text-[#ededed] shadow-2xl overflow-hidden my-auto"
                        >
                            <div className="flex items-center justify-between px-6 py-4 border-b border-black/10 dark:border-white/15">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="shrink-0 rounded-full px-3 py-1 text-xs font-medium bg-[#fcf4ff] dark:bg-[#2a004a] border border-black/10 dark:border-white/15">
                                        {getVideoCategory(activeVideo)}
                                    </span>
                                    <h3 className="text-base sm:text-lg font-semibold text-[#171717] dark:text-white truncate">
                                        {activeVideo?.title || "Untitled Video"}
                                    </h3>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setActiveVideo(null)}
                                    aria-label="Close video player"
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/15 dark:border-white/20 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                    <FiX className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-12">
                                <div className="lg:col-span-8 bg-black flex items-center justify-center">
                                    {getVideoEmbedSrc(activeVideo) ? (
                                        <div className="w-full aspect-video">
                                            <iframe
                                                src={getVideoEmbedSrc(activeVideo)}
                                                title={activeVideo?.title || "Video player"}
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                                className="w-full h-full border-0"
                                            />
                                        </div>
                                    ) : (
                                        <div
                                            role="img"
                                            aria-label={
                                                activeVideo?.alt ||
                                                `${activeVideo?.title || "Video"} — video source missing`
                                            }
                                            className="w-full aspect-video flex flex-col items-center justify-center p-6 text-center text-sm text-white/75"
                                        >
                                            <FiVideo className="w-8 h-8 mb-2" />
                                            <span>
                                                {activeVideo?.alt ||
                                                    activeVideo?.title ||
                                                    "Video stream unavailable"}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="lg:col-span-4 p-6 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-black/10 dark:border-white/15 space-y-4">
                                    <div className="space-y-3">
                                        <p className="text-xs uppercase tracking-wider opacity-60">
                                            Video Details
                                        </p>
                                        <h4 className="text-xl font-ovo text-[#171717] dark:text-white">
                                            {activeVideo?.title || "Untitled Video"}
                                        </h4>
                                        <p className="text-xs sm:text-sm text-[#171717]/80 dark:text-[#ededed]/85 leading-relaxed whitespace-pre-line">
                                            {activeVideo?.description ||
                                                activeVideo?.caption ||
                                                "No description available for this video."}
                                        </p>
                                    </div>

                                    <div className="pt-4 border-t border-black/10 dark:border-white/15 space-y-2 text-xs text-[#171717]/65 dark:text-[#ededed]/70">
                                        <p>Topic: {getVideoCategory(activeVideo)}</p>
                                        {getVideoRawLink(activeVideo) && (
                                            <a
                                                href={getVideoRawLink(activeVideo)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1.5 font-medium text-[#171717] dark:text-white hover:underline"
                                            >
                                                <span>Watch Original Link</span>
                                                <FiExternalLink className="w-3.5 h-3.5" />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
};

export default VideoSection;