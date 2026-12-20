"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
    FiArrowLeft,
    FiSun,
    FiMoon,
    FiBookOpen,
    FiImage,
    FiVideo,
    FiMail,
    FiChevronRight,
    FiLogOut,
} from "react-icons/fi";
import toast from "react-hot-toast";
import { useAuth } from "../../core/context/AuthContext";
import { useTheme } from "../layout";
import AdminLoginGate from "../../components/admin/AdminLoginGate";
import AdminBlogsSection from "../../components/admin/AdminBlogsSection";
import AdminPhotosSection from "../../components/admin/AdminPhotosSection";
import AdminVideosSection from "../../components/admin/AdminVideosSection";
import AdminMessagesSection from "../../components/admin/AdminMessagesSection";

const NAV_ITEMS = [
    { id: "blogs", label: "Blogs Manager", icon: FiBookOpen },
    { id: "photos", label: "Photos Manager", icon: FiImage },
    { id: "videos", label: "Videos Manager", icon: FiVideo },
    { id: "messages", label: "Messages Inbox", icon: FiMail },
];

export default function AdminPage() {
    const { user, isAuthenticated, logout } = useAuth();
    const { isDarkMode, setIsDarkMode } = useTheme();

    const [activeTab, setActiveTab] = useState("blogs");
    const [counts, setCounts] = useState({
        blogs: 0,
        photos: 0,
        videos: 0,
        messages: 0,
    });

    const ownerName = user?.name || "Supon Sikder";

    const getBadgeCount = (id) => {
        if (id === "blogs") return counts.blogs;
        if (id === "photos") return counts.photos;
        if (id === "videos") return counts.videos;
        if (id === "messages") return counts.messages;
        return null;
    };

    const handleLogout = async () => {
        if (!isAuthenticated) return;
        try {
            if (typeof logout === "function") {
                await logout();
            }
            toast.success("Signed out.");
        } catch {
            toast.error("Could not sign out.");
        }
    };

    return (
        <AdminLoginGate>
            <div className="min-h-screen pb-20">
                {/* Top Header with Owner Name */}
                <header className="sticky top-0 z-40 w-full px-4 sm:px-8 py-3.5 bg-white/80 dark:bg-[#11001f]/80 backdrop-blur-xl border-b border-gray-200/70 dark:border-white/10">
                    <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium border border-gray-300/80 dark:border-white/20 bg-white/75 dark:bg-[#2a004a]/50 text-[#171717] dark:text-[#ededed] hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a] transition-colors"
                        >
                            <FiArrowLeft className="w-4 h-4" />
                            <span>Portfolio</span>
                        </Link>

                        <h1 className="text-base sm:text-xl font-ovo text-[#171717] dark:text-white truncate">
                            {ownerName}
                        </h1>

                        <div className="flex items-center gap-2">
                            {isAuthenticated && (
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
                                >
                                    <FiLogOut className="w-4 h-4" />
                                    <span className="hidden sm:inline">Logout</span>
                                </button>
                            )}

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
                    </div>
                </header>

                {/* Vertical Sidebar + Active Section Workspace */}
                <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                    <aside className="lg:col-span-3 rounded-3xl border border-black/15 dark:border-white/20 bg-white/80 dark:bg-[#11001f]/70 backdrop-blur-xl p-3 sm:p-4 lg:sticky lg:top-24">
                        <p className="px-3 pb-2.5 text-xs font-medium uppercase tracking-wider opacity-60">
                            Dashboard Menu
                        </p>

                        <nav className="flex flex-col gap-1.5" aria-label="Admin sections">
                            {NAV_ITEMS.map((item) => {
                                const Icon = item.icon;
                                const isActive = activeTab === item.id;
                                const badge = getBadgeCount(item.id);

                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setActiveTab(item.id)}
                                        className={`w-full flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-medium text-left transition-all cursor-pointer ${isActive
                                                ? "bg-[#171717] text-white dark:bg-white dark:text-[#11001f] shadow-xs"
                                                : "text-[#171717]/80 dark:text-[#ededed]/85 hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a]/65"
                                            }`}
                                    >
                                        <span className="inline-flex items-center gap-2.5 min-w-0">
                                            <Icon className="w-4 h-4 shrink-0" />
                                            <span className="truncate">{item.label}</span>
                                        </span>

                                        <span className="inline-flex items-center gap-1.5 shrink-0">
                                            {typeof badge === "number" && (
                                                <span
                                                    className={`rounded-full px-2 py-0.5 text-[11px] ${isActive
                                                            ? "bg-white/20 text-white dark:bg-black/15 dark:text-[#11001f]"
                                                            : "bg-black/5 dark:bg-white/10 opacity-75"
                                                        }`}
                                                >
                                                    {badge}
                                                </span>
                                            )}
                                            <FiChevronRight
                                                className={`w-3.5 h-3.5 transition-transform ${isActive ? "translate-x-0.5" : "opacity-50"
                                                    }`}
                                            />
                                        </span>
                                    </button>
                                );
                            })}
                        </nav>
                    </aside>

                    <main className="lg:col-span-9 min-w-0">
                        {activeTab === "blogs" && (
                            <AdminBlogsSection
                                onCountChange={(count) =>
                                    setCounts((prev) => ({ ...prev, blogs: count }))
                                }
                            />
                        )}
                        {activeTab === "photos" && (
                            <AdminPhotosSection
                                onCountChange={(count) =>
                                    setCounts((prev) => ({ ...prev, photos: count }))
                                }
                            />
                        )}
                        {activeTab === "videos" && (
                            <AdminVideosSection
                                onCountChange={(count) =>
                                    setCounts((prev) => ({ ...prev, videos: count }))
                                }
                            />
                        )}
                        {activeTab === "messages" && (
                            <AdminMessagesSection
                                onCountChange={(count) =>
                                    setCounts((prev) => ({ ...prev, messages: count }))
                                }
                            />
                        )}
                    </main>
                </div>
            </div>
        </AdminLoginGate>
    );
}