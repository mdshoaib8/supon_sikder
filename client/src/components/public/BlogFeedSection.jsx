"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
    FiBookOpen,
    FiSearch,
    FiHeart,
    FiMessageCircle,
    FiArrowRight,
    FiStar,
    FiClock,
    FiLayers,
    FiChevronDown,
    FiCheck,
    FiFilter,
} from "react-icons/fi";
import apiClient from "../../core/api/client";

const tabs = [
    { id: "all", label: "All Posts", icon: FiLayers },
    { id: "featured", label: "Featured", icon: FiStar },
    { id: "latest", label: "Latest", icon: FiClock },
];

const BlogFeedSection = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [activeTab, setActiveTab] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        let isMounted = true;

        const fetchBlogs = async () => {
            setLoading(true);
            setErrorMsg("");

            try {
                let endpoint = "/blogs";
                if (activeTab === "featured") {
                    endpoint = "/blogs/featured";
                } else if (activeTab === "latest") {
                    endpoint = "/blogs/latest";
                }

                const res = await apiClient.get(endpoint);
                const list = Array.isArray(res)
                    ? res
                    : Array.isArray(res?.blogs)
                        ? res.blogs
                        : Array.isArray(res?.data)
                            ? res.data
                            : [];

                if (isMounted) {
                    setBlogs(list);
                }
            } catch (err) {
                if (isMounted) {
                    setErrorMsg(err?.message || "Failed to load blogs.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchBlogs();
        return () => {
            isMounted = false;
        };
    }, [activeTab]);

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);

    const categories = [
        "All",
        ...Array.from(
            new Set(
                blogs
                    .map((item) => item?.category)
                    .filter((cat) => typeof cat === "string" && cat.trim().length > 0)
            )
        ),
    ];

    const filteredBlogs = blogs.filter((blog) => {
        const matchesCategory =
            selectedCategory === "All" || blog?.category === selectedCategory;
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
            !q ||
            (blog?.title || "").toLowerCase().includes(q) ||
            (blog?.excerpt || blog?.content || "").toLowerCase().includes(q) ||
            (blog?.category || "").toLowerCase().includes(q);
        return matchesCategory && matchesSearch;
    });

    return (
        <section
            id="blogs"
            className="w-full px-5 sm:px-8 lg:px-14 xl:px-[12%] py-20 scroll-mt-20"
        >
            {/* Section Header */}
            <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55 }}
                className="text-center mb-12"
            >
                <p className="text-sm sm:text-base font-ovo text-[#171717]/70 dark:text-[#ededed]/70 mb-1.5">
                    Stories &amp; Notes
                </p>
                <h2 className="text-3xl sm:text-5xl font-ovo text-[#171717] dark:text-white">
                    Latest from the Blog
                </h2>
                <p className="max-w-2xl mx-auto mt-3.5 text-sm sm:text-base text-[#171717]/75 dark:text-[#ededed]/80">
                    Browse posts here or open the full social-style feed to scroll, like,
                    and join the comment conversation.
                </p>

                <div className="mt-6 flex justify-center">
                    <Link
                        href="/blogs"
                        className="group inline-flex items-center gap-2.5 rounded-full px-7 py-3 text-sm font-medium bg-[#171717] text-white dark:bg-white dark:text-[#11001f] hover:opacity-90 transition-all duration-200"
                    >
                        <FiBookOpen className="w-4 h-4" />
                        <span>Open Full Social Feed</span>
                        <FiArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                </div>
            </motion.div>

            {/* Filter & Search Bar */}
            <div className="max-w-6xl mx-auto mb-10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                {/* Tabs: All / Featured / Latest */}
                <div className="flex flex-wrap items-center gap-2">
                    {tabs.map((tab) => {
                        const TabIcon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium border transition-colors duration-200 cursor-pointer ${active
                                        ? "bg-[#171717] text-white dark:bg-white dark:text-[#11001f] border-transparent"
                                        : "bg-white/75 dark:bg-[#2a004a]/45 text-[#171717] dark:text-[#ededed] border-gray-300/80 dark:border-white/20 hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a]"
                                    }`}
                            >
                                <TabIcon className="w-3.5 h-3.5" />
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Glossy Category Dropdown + Search */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    {categories.length > 1 && (
                        <div ref={dropdownRef} className="relative">
                            <button
                                type="button"
                                onClick={() => setDropdownOpen((prev) => !prev)}
                                aria-expanded={dropdownOpen}
                                aria-label="Filter blogs by category"
                                className="w-full sm:w-auto min-w-[165px] inline-flex items-center justify-between gap-3 rounded-full pl-4 pr-4 py-2 text-xs sm:text-sm font-medium border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#2a004a]/55 backdrop-blur-xl text-[#171717] dark:text-[#ededed] hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a]/75 transition-colors duration-200 cursor-pointer shadow-xs"
                            >
                                <span className="inline-flex items-center gap-2">
                                    <FiFilter className="w-3.5 h-3.5 opacity-70 shrink-0" />
                                    <span>{selectedCategory}</span>
                                </span>
                                <FiChevronDown
                                    className={`w-4 h-4 opacity-75 shrink-0 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""
                                        }`}
                                />
                            </button>

                            <AnimatePresence>
                                {dropdownOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                                        className="absolute right-0 mt-2 w-52 rounded-2xl border border-black/15 dark:border-white/20 bg-white/85 dark:bg-[#1a032e]/90 backdrop-blur-2xl p-1.5 shadow-xl z-30"
                                    >
                                        {categories.map((cat) => {
                                            const isSelected = selectedCategory === cat;
                                            return (
                                                <button
                                                    key={cat}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedCategory(cat);
                                                        setDropdownOpen(false);
                                                    }}
                                                    className={`w-full flex items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-left transition-colors duration-150 cursor-pointer ${isSelected
                                                            ? "bg-[#fcf4ff] dark:bg-[#2a004a] font-semibold text-[#171717] dark:text-white"
                                                            : "text-[#171717]/80 dark:text-[#ededed]/85 hover:bg-[#fcf4ff]/80 dark:hover:bg-[#2a004a]/60"
                                                        }`}
                                                >
                                                    <span>{cat}</span>
                                                    {isSelected && <FiCheck className="w-4 h-4 shrink-0" />}
                                                </button>
                                            );
                                        })}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}

                    <div className="relative">
                        <FiSearch className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#171717]/50 dark:text-[#ededed]/50" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search articles..."
                            className="w-full sm:w-60 rounded-full pl-9 pr-4 py-2 text-xs sm:text-sm border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#11001f]/80 backdrop-blur-md text-[#171717] dark:text-[#ededed] placeholder:text-[#171717]/45 dark:placeholder:text-[#ededed]/45 outline-none transition-colors"
                        />
                    </div>
                </div>
            </div>

            {/* Content States */}
            <div className="max-w-6xl mx-auto">
                {loading && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((n) => (
                            <div
                                key={n}
                                className="h-64 rounded-2xl border border-gray-200/80 dark:border-white/15 bg-white/60 dark:bg-[#2a004a]/30 animate-pulse p-6"
                            />
                        ))}
                    </div>
                )}

                {!loading && errorMsg && (
                    <div className="rounded-2xl border border-gray-300/80 dark:border-white/20 bg-white/75 dark:bg-[#2a004a]/40 p-8 text-center">
                        <p className="text-sm text-[#171717]/80 dark:text-[#ededed]/80">
                            {errorMsg}
                        </p>
                    </div>
                )}

                {!loading && !errorMsg && filteredBlogs.length === 0 && (
                    <div className="rounded-2xl border border-gray-300/80 dark:border-white/20 bg-white/75 dark:bg-[#2a004a]/40 p-10 text-center">
                        <FiBookOpen className="w-8 h-8 mx-auto mb-3 opacity-60" />
                        <p className="text-sm sm:text-base text-[#171717]/80 dark:text-[#ededed]/80">
                            No blog posts matched your current filter.
                        </p>
                    </div>
                )}

                {!loading && !errorMsg && filteredBlogs.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredBlogs.slice(0, 6).map((blog, idx) => {
                            const blogId = blog?._id || blog?.id || idx;
                            const likesCount = Array.isArray(blog?.likes)
                                ? blog.likes.length
                                : typeof blog?.likesCount === "number"
                                    ? blog.likesCount
                                    : typeof blog?.likes === "number"
                                        ? blog.likes
                                        : 0;
                            const commentsCount = Array.isArray(blog?.comments)
                                ? blog.comments.length
                                : typeof blog?.commentsCount === "number"
                                    ? blog.commentsCount
                                    : 0;

                            return (
                                <motion.article
                                    key={blogId}
                                    initial={{ opacity: 0, y: 18 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{ duration: 0.45, delay: idx * 0.06 }}
                                    className="group rounded-2xl border border-black/15 dark:border-white/20 bg-white/75 dark:bg-[#11001f]/65 backdrop-blur-md p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a]/70 hover:shadow-[4px_4px_0_#000] dark:hover:shadow-[4px_4px_0_#fff]"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-3">
                                            <span className="inline-block rounded-full px-3 py-1 text-xs font-medium bg-[#fcf4ff] dark:bg-[#2a004a] text-[#171717] dark:text-[#ededed] border border-black/10 dark:border-white/15">
                                                {blog?.category || "General"}
                                            </span>
                                            {blog?.isFeatured && (
                                                <span className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-300">
                                                    <FiStar className="w-3.5 h-3.5" />
                                                    Featured
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="text-lg font-semibold text-[#171717] dark:text-white mb-2 line-clamp-2">
                                            {blog?.title || "Untitled Post"}
                                        </h3>

                                        <p className="text-xs sm:text-sm text-[#171717]/75 dark:text-[#ededed]/80 line-clamp-3 leading-relaxed">
                                            {blog?.excerpt || blog?.content || ""}
                                        </p>
                                    </div>

                                    <div className="mt-6 pt-4 border-t border-black/10 dark:border-white/15 flex items-center justify-between">
                                        <div className="flex items-center gap-4 text-xs text-[#171717]/70 dark:text-[#ededed]/75">
                                            <span className="inline-flex items-center gap-1">
                                                <FiHeart className="w-3.5 h-3.5" />
                                                {likesCount}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <FiMessageCircle className="w-3.5 h-3.5" />
                                                {commentsCount}
                                            </span>
                                        </div>

                                        <Link
                                            href={`/blogs?post=${encodeURIComponent(blogId)}`}
                                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#171717] dark:text-white group-hover:translate-x-0.5 transition-transform"
                                        >
                                            <span>Read in Feed</span>
                                            <FiArrowRight className="w-3.5 h-3.5" />
                                        </Link>
                                    </div>
                                </motion.article>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};

export default BlogFeedSection;