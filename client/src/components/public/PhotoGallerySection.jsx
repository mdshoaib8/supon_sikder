"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
    FiImage,
    FiSearch,
    FiX,
    FiZoomIn,
    FiTag,
} from "react-icons/fi";
import apiClient from "../../core/api/client";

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

function getPhotoCategory(photo) {
    return photo?.category || photo?.album || "General";
}

function getPhotoDescription(photo) {
    if (!photo || typeof photo !== "object") return "";
    const candidates = [
        photo.description,
        photo.caption,
        photo.desc,
        photo.details,
        photo.body,
        photo.text,
        photo.note,
        photo?.data?.description,
        photo?.data?.caption,
    ];

    for (const val of candidates) {
        if (typeof val === "string" && val.trim().length > 0) {
            return val.trim();
        }
    }
    return "";
}

const PhotoGallerySection = () => {
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [activePhoto, setActivePhoto] = useState(null);

    useEffect(() => {
        let active = true;

        const fetchPhotos = async () => {
            setLoading(true);
            setErrorMsg("");
            try {
                const res = await apiClient.get("/photos");
                const list = Array.isArray(res)
                    ? res
                    : Array.isArray(res?.photos)
                        ? res.photos
                        : Array.isArray(res?.data)
                            ? res.data
                            : [];

                if (active) {
                    setPhotos(list);
                }
            } catch (err) {
                if (active) {
                    setErrorMsg(err?.message || "Could not load gallery photos.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchPhotos();
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!activePhoto) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                setActivePhoto(null);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [activePhoto]);

    const categories = [
        "All",
        ...Array.from(
            new Set(
                photos
                    .map((p) => getPhotoCategory(p))
                    .filter((c) => typeof c === "string" && c.trim().length > 0)
            )
        ),
    ];

    const filteredPhotos = photos.filter((photo) => {
        const cat = getPhotoCategory(photo);
        const catOk = selectedCategory === "All" || cat === selectedCategory;
        const q = searchQuery.trim().toLowerCase();
        const desc = getPhotoDescription(photo).toLowerCase();
        const qOk =
            !q ||
            (photo?.title || "").toLowerCase().includes(q) ||
            desc.includes(q) ||
            cat.toLowerCase().includes(q);
        return catOk && qOk;
    });

    return (
        <section
            id="gallery"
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
                    Visual Moments
                </p>
                <h2 className="text-3xl sm:text-5xl font-ovo text-[#171717] dark:text-white">
                    Photo Gallery
                </h2>
                <p className="max-w-2xl mx-auto mt-3.5 text-sm sm:text-base text-[#171717]/75 dark:text-[#ededed]/80">
                    Click any photo to zoom in with a blurred backdrop and inspect its
                    full database details.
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
                        placeholder="Search photos..."
                        className="w-full sm:w-64 rounded-full pl-9 pr-4 py-2 text-xs sm:text-sm border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#11001f]/80 backdrop-blur-md text-[#171717] dark:text-[#ededed] placeholder:text-[#171717]/45 dark:placeholder:text-[#ededed]/45 outline-none"
                    />
                </div>
            </div>

            {/* Gallery Grid */}
            <div className="max-w-6xl mx-auto">
                {loading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((n) => (
                            <div
                                key={n}
                                className="aspect-[4/3] rounded-2xl border border-gray-200/80 dark:border-white/15 bg-white/60 dark:bg-[#2a004a]/30 animate-pulse"
                            />
                        ))}
                    </div>
                )}

                {!loading && errorMsg && (
                    <div className="rounded-2xl border border-gray-300/80 dark:border-white/20 bg-white/75 dark:bg-[#2a004a]/40 p-8 text-center text-sm">
                        {errorMsg}
                    </div>
                )}

                {!loading && !errorMsg && filteredPhotos.length === 0 && (
                    <div className="rounded-2xl border border-gray-300/80 dark:border-white/20 bg-white/75 dark:bg-[#2a004a]/40 p-10 text-center">
                        <FiImage className="w-8 h-8 mx-auto mb-3 opacity-60" />
                        <p className="text-sm text-[#171717]/80 dark:text-[#ededed]/80">
                            No gallery photos found.
                        </p>
                    </div>
                )}

                {!loading && !errorMsg && filteredPhotos.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredPhotos.map((photo, idx) => {
                            const photoId = photo?._id || photo?.id || idx;
                            const src = getPhotoSrc(photo);
                            const category = getPhotoCategory(photo);
                            const title = photo?.title || "Untitled Photo";
                            const description = getPhotoDescription(photo);

                            return (
                                <motion.button
                                    key={photoId}
                                    type="button"
                                    onClick={() => setActivePhoto(photo)}
                                    initial={{ opacity: 0, y: 18 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{
                                        duration: 0.45,
                                        delay: Math.min(idx * 0.05, 0.25),
                                    }}
                                    className="group text-left rounded-2xl border border-black/15 dark:border-white/20 bg-white/75 dark:bg-[#11001f]/65 backdrop-blur-md overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a]/70 hover:shadow-[4px_4px_0_#000] dark:hover:shadow-[4px_4px_0_#fff] cursor-pointer"
                                >
                                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/5 dark:bg-white/5">
                                        {src ? (
                                            <img
                                                src={src}
                                                alt={photo?.alt || title}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div
                                                role="img"
                                                aria-label={
                                                    photo?.alt || `${title} — image source pending`
                                                }
                                                className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-xs text-[#171717]/60 dark:text-[#ededed]/65"
                                            >
                                                <FiImage className="w-7 h-7 mb-2 opacity-60" />
                                                <span>{photo?.alt || title}</span>
                                            </div>
                                        )}

                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-300 flex items-center justify-center">
                                            <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 inline-flex items-center gap-1.5 rounded-full bg-white/90 dark:bg-[#11001f]/90 text-[#171717] dark:text-white px-3.5 py-1.5 text-xs font-medium shadow-md">
                                                <FiZoomIn className="w-3.5 h-3.5" />
                                                <span>Inspect</span>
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

            {/* Zoom + Blurred Backdrop Dedicated Database View */}
            <AnimatePresence>
                {activePhoto && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        onClick={() => setActivePhoto(null)}
                        className="fixed inset-0 z-50 bg-black/65 backdrop-blur-2xl p-4 sm:p-8 flex items-center justify-center overflow-y-auto"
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
                                <div className="flex items-center gap-2.5">
                                    <span className="rounded-full px-3 py-1 text-xs font-medium bg-[#fcf4ff] dark:bg-[#2a004a] border border-black/10 dark:border-white/15">
                                        {getPhotoCategory(activePhoto)}
                                    </span>
                                    <h3 className="text-base sm:text-lg font-semibold text-[#171717] dark:text-white">
                                        {activePhoto?.title || "Untitled Photo"}
                                    </h3>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setActivePhoto(null)}
                                    aria-label="Close photo view"
                                    className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15 dark:border-white/20 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                    <FiX className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-12">
                                <div className="lg:col-span-8 bg-black/5 dark:bg-black/35 flex items-center justify-center p-4 sm:p-6">
                                    {getPhotoSrc(activePhoto) ? (
                                        <img
                                            src={getPhotoSrc(activePhoto)}
                                            alt={
                                                activePhoto?.alt ||
                                                activePhoto?.title ||
                                                "Photo detail"
                                            }
                                            className="max-h-[68vh] w-auto max-w-full rounded-2xl object-contain shadow-lg"
                                        />
                                    ) : (
                                        <div
                                            role="img"
                                            aria-label={
                                                activePhoto?.alt ||
                                                `${activePhoto?.title || "Photo"} — image slot pending`
                                            }
                                            className="w-full h-72 rounded-2xl border border-dashed border-black/20 dark:border-white/25 flex flex-col items-center justify-center p-6 text-center text-sm opacity-75"
                                        >
                                            <FiImage className="w-8 h-8 mb-2" />
                                            <span>
                                                {activePhoto?.alt ||
                                                    activePhoto?.title ||
                                                    "Photo asset pending"}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="lg:col-span-4 p-6 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-black/10 dark:border-white/15 space-y-4">
                                    <div className="space-y-3">
                                        <p className="text-xs uppercase tracking-wider opacity-60">
                                            Record Details
                                        </p>
                                        <h4 className="text-xl font-ovo text-[#171717] dark:text-white">
                                            {activePhoto?.title || "Untitled Photo"}
                                        </h4>
                                        <p className="text-xs sm:text-sm text-[#171717]/80 dark:text-[#ededed]/85 leading-relaxed whitespace-pre-line">
                                            {getPhotoDescription(activePhoto) ||
                                                "No additional description provided for this item."}
                                        </p>
                                    </div>

                                    <div className="pt-4 border-t border-black/10 dark:border-white/15 text-xs text-[#171717]/65 dark:text-[#ededed]/70 space-y-1">
                                        <p>Category: {getPhotoCategory(activePhoto)}</p>
                                        {activePhoto?.createdAt && (
                                            <p>
                                                Added:{" "}
                                                {new Date(activePhoto.createdAt).toLocaleDateString()}
                                            </p>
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

export default PhotoGallerySection;