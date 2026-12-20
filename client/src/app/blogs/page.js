"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import {
    FiArrowLeft,
    FiHeart,
    FiMessageCircle,
    FiSend,
    FiSearch,
    FiUser,
    FiSun,
    FiMoon,
    FiBookOpen,
} from "react-icons/fi";
import { FaHeart } from "react-icons/fa";
import apiClient from "../../core/api/client";
import { useAuth } from "../../core/context/AuthContext";
import { useTheme } from "../layout";

const LIKED_STORAGE_KEY = "portfolio_blog_liked_posts_v1";
const VISITOR_KEY_STORAGE = "portfolio_visitor_id_v1";

function getOrCreateVisitorKey(user) {
    if (user?.id || user?._id || user?.email) {
        return String(user.id || user._id || user.email);
    }
    if (typeof window === "undefined") return "guest";
    let key = localStorage.getItem(VISITOR_KEY_STORAGE);
    if (!key) {
        key = `visitor_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
        localStorage.setItem(VISITOR_KEY_STORAGE, key);
    }
    return key;
}

function getStoredLikedMap(visitorKey) {
    if (typeof window === "undefined") return {};
    try {
        const raw = localStorage.getItem(LIKED_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed[visitorKey] && typeof parsed[visitorKey] === "object"
            ? parsed[visitorKey]
            : {};
    } catch {
        return {};
    }
}

function saveStoredLikedMap(visitorKey, map) {
    if (typeof window === "undefined") return;
    try {
        const raw = localStorage.getItem(LIKED_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        parsed[visitorKey] = map;
        localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(parsed));
    } catch { }
}

function extractLikesCount(blog) {
    if (typeof blog?.likesCount === "number") return Math.max(0, blog.likesCount);
    if (Array.isArray(blog?.likes)) return Math.max(0, blog.likes.length);
    if (typeof blog?.likes === "number") return Math.max(0, blog.likes);
    return 0;
}

function extractComments(blog) {
    return Array.isArray(blog?.comments) ? blog.comments : [];
}

function BlogsFeedContent() {
    const searchParams = useSearchParams();
    const highlightedPostId = searchParams.get("post");
    const { user } = useAuth();
    const { isDarkMode, setIsDarkMode } = useTheme();

    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    const [visitorKey, setVisitorKey] = useState("guest");
    const [likedMap, setLikedMap] = useState({});
    const [likingIds, setLikingIds] = useState({});

    const [commentInputs, setCommentInputs] = useState({});
    const [authorInputs, setAuthorInputs] = useState({});
    const [submittingCommentIds, setSubmittingCommentIds] = useState({});
    const [expandedComments, setExpandedComments] = useState({});

    useEffect(() => {
        const key = getOrCreateVisitorKey(user);
        setVisitorKey(key);
        setLikedMap(getStoredLikedMap(key));
    }, [user]);

    useEffect(() => {
        let active = true;

        const loadFeed = async () => {
            setLoading(true);
            setErrorMsg("");
            try {
                const res = await apiClient.get("/blogs");
                const list = Array.isArray(res)
                    ? res
                    : Array.isArray(res?.blogs)
                        ? res.blogs
                        : Array.isArray(res?.data)
                            ? res.data
                            : [];

                if (!active) return;
                setBlogs(list);

                if (highlightedPostId) {
                    setExpandedComments((prev) => ({ ...prev, [highlightedPostId]: true }));
                }
            } catch (err) {
                if (active) {
                    setErrorMsg(err?.message || "Could not load blog feed.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadFeed();
        return () => {
            active = false;
        };
    }, [highlightedPostId]);

    const categories = [
        "All",
        ...Array.from(
            new Set(
                blogs
                    .map((b) => b?.category)
                    .filter((c) => typeof c === "string" && c.trim().length > 0)
            )
        ),
    ];

    const handleToggleLike = async (blog) => {
        const postId = blog?._id || blog?.id;
        if (!postId || likingIds[postId]) return;

        const currentlyLiked = Boolean(likedMap[postId]);
        const nextLikedState = !currentlyLiked;
        const currentCount = extractLikesCount(blog);
        const nextCount = nextLikedState
            ? currentCount + 1
            : Math.max(0, currentCount - 1);

        setLikingIds((prev) => ({ ...prev, [postId]: true }));

        // Immediately update UI & localStorage so Like / Unlike always toggles cleanly
        setBlogs((prev) =>
            prev.map((item) => {
                const itemId = item?._id || item?.id;
                if (itemId !== postId) return item;
                return {
                    ...item,
                    likesCount: nextCount,
                    likes: Array.isArray(item?.likes)
                        ? nextLikedState
                            ? [...item.likes, visitorKey]
                            : item.likes.slice(0, Math.max(0, item.likes.length - 1))
                        : nextCount,
                };
            })
        );

        const nextMap = { ...likedMap, [postId]: nextLikedState };
        setLikedMap(nextMap);
        saveStoredLikedMap(visitorKey, nextMap);

        try {
            await apiClient.post(`/blogs/${postId}/like`, {
                visitorKey,
                userId: user?.id || user?._id || undefined,
                liked: nextLikedState,
                action: nextLikedState ? "like" : "unlike",
            });
        } catch {
            // Keep optimistic toggle state even if backend endpoint only increments or returns a non-toggle response
        } finally {
            setLikingIds((prev) => ({ ...prev, [postId]: false }));
            toast.success(nextLikedState ? "Liked" : "Unliked");
        }
    };

    const handleAddComment = async (e, blog) => {
        e.preventDefault();
        const postId = blog?._id || blog?.id;
        if (!postId || submittingCommentIds[postId]) return;

        const text = (commentInputs[postId] || "").trim();
        if (!text) {
            toast.error("Write a comment first");
            return;
        }

        const author =
            (authorInputs[postId] || "").trim() ||
            user?.name ||
            user?.email ||
            "Reader";

        setSubmittingCommentIds((prev) => ({ ...prev, [postId]: true }));

        try {
            const res = await apiClient.post(`/blogs/${postId}/comments`, {
                author,
                text,
                content: text,
            });

            const createdComment = res?.comment ||
                res?.data?.comment || {
                _id: `local_${Date.now()}`,
                author,
                text,
                createdAt: new Date().toISOString(),
            };

            const updatedBlog = res?.blog || res?.data?.blog;

            setBlogs((prev) =>
                prev.map((item) => {
                    const itemId = item?._id || item?.id;
                    if (itemId !== postId) return item;

                    if (updatedBlog && Array.isArray(updatedBlog.comments)) {
                        return { ...item, ...updatedBlog };
                    }

                    const currentComments = extractComments(item);
                    return {
                        ...item,
                        comments: [...currentComments, createdComment],
                    };
                })
            );

            setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
            setExpandedComments((prev) => ({ ...prev, [postId]: true }));
            toast.success("Comment posted");
        } catch (err) {
            toast.error(err?.message || "Failed to post comment");
        } finally {
            setSubmittingCommentIds((prev) => ({ ...prev, [postId]: false }));
        }
    };

    const filteredBlogs = blogs.filter((blog) => {
        const catOk =
            selectedCategory === "All" || blog?.category === selectedCategory;
        const q = searchQuery.trim().toLowerCase();
        const qOk =
            !q ||
            (blog?.title || "").toLowerCase().includes(q) ||
            (blog?.excerpt || blog?.content || "").toLowerCase().includes(q) ||
            (blog?.category || "").toLowerCase().includes(q);
        return catOk && qOk;
    });

    return (
        <div className="min-h-screen pb-24">
            {/* Sticky Social Feed Header */}
            <header className="sticky top-0 z-40 w-full px-4 sm:px-8 py-3.5 bg-white/80 dark:bg-[#11001f]/80 backdrop-blur-xl border-b border-gray-200/70 dark:border-white/10">
                <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium border border-gray-300/80 dark:border-white/20 bg-white/75 dark:bg-[#2a004a]/50 text-[#171717] dark:text-[#ededed] hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a] transition-colors"
                    >
                        <FiArrowLeft className="w-4 h-4" />
                        <span>Back to Portfolio</span>
                    </Link>

                    <div className="flex items-center gap-2">
                        <FiBookOpen className="w-4 h-4 text-[#171717] dark:text-white" />
                        <h1 className="text-base sm:text-lg font-ovo text-[#171717] dark:text-white">
                            Social Blog Feed
                        </h1>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsDarkMode((prev) => !prev)}
                        aria-label="Toggle theme"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300/80 dark:border-white/20 bg-white/75 dark:bg-[#2a004a]/50 text-[#171717] dark:text-[#ededed] hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a] transition-colors cursor-pointer"
                    >
                        {isDarkMode ? (
                            <FiSun className="w-4 h-4 text-amber-300" />
                        ) : (
                            <FiMoon className="w-4 h-4" />
                        )}
                    </button>
                </div>
            </header>

            {/* Search & Category Filter */}
            <div className="max-w-2xl mx-auto px-4 pt-7 pb-4">
                <div className="rounded-2xl border border-black/15 dark:border-white/20 bg-white/75 dark:bg-[#11001f]/65 backdrop-blur-xl p-4 flex flex-col gap-3.5">
                    <div className="relative">
                        <FiSearch className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#171717]/50 dark:text-[#ededed]/50" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search feed posts..."
                            className="w-full rounded-full pl-9 pr-4 py-2 text-xs sm:text-sm border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] placeholder:text-[#171717]/45 dark:placeholder:text-[#ededed]/45 outline-none"
                        />
                    </div>

                    {categories.length > 1 && (
                        <div className="flex items-center gap-2 overflow-x-auto pb-1">
                            {categories.map((cat) => {
                                const active = selectedCategory === cat;
                                return (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${active
                                                ? "bg-[#171717] text-white dark:bg-white dark:text-[#11001f] border-transparent"
                                                : "bg-white/70 dark:bg-[#2a004a]/40 text-[#171717] dark:text-[#ededed] border-gray-300/80 dark:border-white/15 hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a]"
                                            }`}
                                    >
                                        {cat}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Main Social Scrolling Stream */}
            <main className="max-w-2xl mx-auto px-4 mt-3 space-y-6">
                {loading &&
                    [1, 2, 3].map((n) => (
                        <div
                            key={n}
                            className="h-72 rounded-3xl border border-gray-200/80 dark:border-white/15 bg-white/60 dark:bg-[#2a004a]/30 animate-pulse p-6"
                        />
                    ))}

                {!loading && errorMsg && (
                    <div className="rounded-3xl border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#2a004a]/40 p-8 text-center text-sm">
                        {errorMsg}
                    </div>
                )}

                {!loading && !errorMsg && filteredBlogs.length === 0 && (
                    <div className="rounded-3xl border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#2a004a]/40 p-10 text-center text-sm">
                        No posts found in this feed.
                    </div>
                )}

                {!loading &&
                    !errorMsg &&
                    filteredBlogs.map((blog, idx) => {
                        const postId = blog?._id || blog?.id || idx;
                        const likesCount = extractLikesCount(blog);
                        const comments = extractComments(blog);
                        const isLiked = Boolean(likedMap[postId]);
                        const isLiking = Boolean(likingIds[postId]);
                        const showComments = Boolean(expandedComments[postId]);
                        const isHighlighted =
                            highlightedPostId && String(postId) === String(highlightedPostId);

                        return (
                            <motion.article
                                key={postId}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25) }}
                                className={`rounded-3xl border bg-white/80 dark:bg-[#11001f]/70 backdrop-blur-xl p-5 sm:p-6 transition-colors ${isHighlighted
                                        ? "border-purple-500/60 dark:border-purple-400/60 shadow-lg"
                                        : "border-black/15 dark:border-white/20"
                                    }`}
                            >
                                {/* Social Post Top Bar (Author avatar slot left empty with clean alt/aria-label) */}
                                <div className="flex items-center justify-between gap-3 mb-4">
                                    <div className="flex items-center gap-3">
                                        <div
                                            role="img"
                                            aria-label="Blog author avatar slot — profile photo to be added later"
                                            data-alt="Author avatar placeholder for future portrait"
                                            className="w-10 h-10 rounded-full border border-dashed border-black/25 dark:border-white/30 bg-[#fcf4ff] dark:bg-[#2a004a]/60 flex items-center justify-center shrink-0"
                                        >
                                            <FiUser className="w-4 h-4 text-[#171717]/65 dark:text-[#ededed]/75" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-[#171717] dark:text-white leading-tight">
                                                {blog?.author || "Author"}
                                            </p>
                                            <span className="text-xs text-[#171717]/60 dark:text-[#ededed]/65">
                                                {blog?.category || "General"}
                                                {blog?.createdAt
                                                    ? ` • ${new Date(blog.createdAt).toLocaleDateString()}`
                                                    : ""}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Post Title & Content */}
                                <h2 className="text-xl sm:text-2xl font-ovo text-[#171717] dark:text-white mb-2.5">
                                    {blog?.title || "Untitled Post"}
                                </h2>

                                <p className="text-sm sm:text-[15px] text-[#171717]/80 dark:text-[#ededed]/85 leading-relaxed whitespace-pre-line">
                                    {blog?.content || blog?.excerpt || ""}
                                </p>

                                {/* Engagement Counts */}
                                <div className="mt-5 pt-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-xs text-[#171717]/65 dark:text-[#ededed]/70">
                                    <span>{likesCount} likes</span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setExpandedComments((prev) => ({
                                                ...prev,
                                                [postId]: !prev[postId],
                                            }))
                                        }
                                        className="hover:underline cursor-pointer"
                                    >
                                        {comments.length} comments
                                    </button>
                                </div>

                                {/* Like / Unlike Toggle & Comment Action Buttons */}
                                <div className="mt-2.5 pt-2.5 border-t border-black/10 dark:border-white/10 grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        disabled={isLiking}
                                        onClick={() => handleToggleLike(blog)}
                                        aria-pressed={isLiked}
                                        className={`flex items-center justify-center gap-2 rounded-xl py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${isLiked
                                                ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                                                : "hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a]/60 text-[#171717] dark:text-[#ededed]"
                                            }`}
                                    >
                                        {isLiked ? (
                                            <FaHeart className="w-4 h-4 text-rose-500" />
                                        ) : (
                                            <FiHeart className="w-4 h-4" />
                                        )}
                                        <span>{isLiked ? "Liked" : "Like"}</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setExpandedComments((prev) => ({
                                                ...prev,
                                                [postId]: !prev[postId],
                                            }))
                                        }
                                        className="flex items-center justify-center gap-2 rounded-xl py-2 text-xs sm:text-sm font-medium hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a]/60 text-[#171717] dark:text-[#ededed] transition-colors cursor-pointer"
                                    >
                                        <FiMessageCircle className="w-4 h-4" />
                                        <span>Comment</span>
                                    </button>
                                </div>

                                {/* Comments Thread + Form */}
                                {(showComments || comments.length > 0) && (
                                    <div className="mt-4 pt-4 border-t border-black/10 dark:border-white/10 space-y-3">
                                        {showComments && comments.length > 0 && (
                                            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                                                {comments.map((c, cIdx) => (
                                                    <div
                                                        key={c?._id || c?.id || cIdx}
                                                        className="rounded-2xl bg-[#fcf4ff]/80 dark:bg-[#2a004a]/40 px-3.5 py-2.5 text-xs sm:text-sm"
                                                    >
                                                        <p className="font-semibold text-[#171717] dark:text-white">
                                                            {c?.author || c?.user || "Reader"}
                                                        </p>
                                                        <p className="text-[#171717]/80 dark:text-[#ededed]/85 mt-0.5">
                                                            {c?.text || c?.content || c?.comment || ""}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <form
                                            onSubmit={(e) => handleAddComment(e, blog)}
                                            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                                        >
                                            <input
                                                type="text"
                                                value={authorInputs[postId] || ""}
                                                onChange={(e) =>
                                                    setAuthorInputs((prev) => ({
                                                        ...prev,
                                                        [postId]: e.target.value,
                                                    }))
                                                }
                                                placeholder="Your name (optional)"
                                                className="sm:w-36 rounded-full px-3.5 py-2 text-xs border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                                            />
                                            <div className="flex-1 flex items-center gap-2">
                                                <input
                                                    type="text"
                                                    value={commentInputs[postId] || ""}
                                                    onChange={(e) =>
                                                        setCommentInputs((prev) => ({
                                                            ...prev,
                                                            [postId]: e.target.value,
                                                        }))
                                                    }
                                                    placeholder="Write a comment..."
                                                    className="flex-1 rounded-full px-4 py-2 text-xs sm:text-sm border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                                                />
                                                <button
                                                    type="submit"
                                                    disabled={Boolean(submittingCommentIds[postId])}
                                                    aria-label="Send comment"
                                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#171717] text-white dark:bg-white dark:text-[#11001f] hover:opacity-90 transition-opacity cursor-pointer"
                                                >
                                                    <FiSend className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                )}
                            </motion.article>
                        );
                    })}
            </main>
        </div>
    );
}

export default function BlogsFeedPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center text-sm">
                    Loading feed...
                </div>
            }
        >
            <BlogsFeedContent />
        </Suspense>
    );
}