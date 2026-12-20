"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiX } from "react-icons/fi";
import apiClient from "../../core/api/client";
import { useAuth } from "../../core/context/AuthContext";

const emptyForm = {
    title: "",
    category: "General",
    author: "",
    description: "",
    excerpt: "",
    content: "",
    isFeatured: false,
};

export default function AdminBlogsSection({ onCountChange }) {
    const { user } = useAuth();
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);

    const loadBlogs = async () => {
        setLoading(true);
        try {
            const res = await apiClient.get("/blogs");
            const list = Array.isArray(res)
                ? res
                : Array.isArray(res?.blogs)
                    ? res.blogs
                    : Array.isArray(res?.data)
                        ? res.data
                        : [];
            setBlogs(list);
            onCountChange?.(list.length);
        } catch (err) {
            toast.error(err?.message || "Failed to load blogs.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBlogs();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const titleVal = String(form.title ?? "").trim();
        const categoryVal = String(form.category ?? "").trim() || "General";
        const contentVal = String(form.content ?? "").trim();
        const descriptionVal =
            String(form.description ?? "").trim() ||
            String(form.excerpt ?? "").trim() ||
            contentVal.slice(0, 200).trim();

        if (!titleVal || !descriptionVal || !categoryVal) {
            toast.error("Title, description and category are required.");
            return;
        }

        setSaving(true);
        try {
            const payload = {
                title: titleVal,
                category: categoryVal,
                author: String(form.author ?? "").trim() || user?.name || "Supon Sikder",
                description: descriptionVal,
                excerpt: String(form.excerpt ?? "").trim() || descriptionVal.slice(0, 150),
                content: contentVal || descriptionVal,
                isFeatured: Boolean(form.isFeatured),
            };

            if (editingId) {
                await apiClient.put(`/blogs/${editingId}`, payload);
                toast.success("Blog post updated.");
            } else {
                await apiClient.post("/blogs", payload);
                toast.success("Blog post created.");
            }

            setForm(emptyForm);
            setEditingId(null);
            loadBlogs();
        } catch (err) {
            toast.error(err?.message || "Could not save blog post.");
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (blog) => {
        setEditingId(blog?._id ?? blog?.id ?? null);
        setForm({
            title: String(blog?.title ?? ""),
            category: String(blog?.category ?? "General"),
            author: String(blog?.author ?? ""),
            description: String(blog?.description ?? blog?.excerpt ?? ""),
            excerpt: String(blog?.excerpt ?? ""),
            content: String(blog?.content ?? blog?.description ?? ""),
            isFeatured: Boolean(blog?.isFeatured),
        });
    };

    const handleDelete = async (id) => {
        if (!id) return;
        try {
            await apiClient.delete(`/blogs/${id}`);
            toast.success("Blog post deleted.");
            const next = blogs.filter((b) => (b?._id ?? b?.id) !== id);
            setBlogs(next);
            onCountChange?.(next.length);
        } catch (err) {
            toast.error(err?.message || "Could not delete blog post.");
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
                            Section 02
                        </p>
                        <h2 className="text-xl font-ovo text-[#171717] dark:text-white">
                            {editingId ? "Edit Blog Post" : "Create Blog Post"}
                        </h2>
                    </div>
                    {editingId && (
                        <button
                            type="button"
                            onClick={() => {
                                setEditingId(null);
                                setForm(emptyForm);
                            }}
                            className="text-xs inline-flex items-center gap-1 opacity-75 hover:opacity-100 cursor-pointer"
                        >
                            <FiX className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                        </button>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        required
                        value={form.title ?? ""}
                        onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                        placeholder="Post Title *"
                        className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                    />

                    <div className="grid grid-cols-2 gap-3">
                        <input
                            type="text"
                            required
                            value={form.category ?? ""}
                            onChange={(e) =>
                                setForm((p) => ({ ...p, category: e.target.value }))
                            }
                            placeholder="Category *"
                            className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                        />
                        <input
                            type="text"
                            value={form.author ?? ""}
                            onChange={(e) =>
                                setForm((p) => ({ ...p, author: e.target.value }))
                            }
                            placeholder="Author"
                            className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                        />
                    </div>

                    <input
                        type="text"
                        required
                        value={form.description ?? ""}
                        onChange={(e) =>
                            setForm((p) => ({ ...p, description: e.target.value }))
                        }
                        placeholder="Description *"
                        className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                    />

                    <input
                        type="text"
                        value={form.excerpt ?? ""}
                        onChange={(e) =>
                            setForm((p) => ({ ...p, excerpt: e.target.value }))
                        }
                        placeholder="Short excerpt (optional)"
                        className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                    />

                    <textarea
                        rows={5}
                        required
                        value={form.content ?? ""}
                        onChange={(e) =>
                            setForm((p) => ({ ...p, content: e.target.value }))
                        }
                        placeholder="Write your full blog content... *"
                        className="w-full rounded-2xl px-4 py-3 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                    />

                    <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
                        <input
                            type="checkbox"
                            checked={Boolean(form.isFeatured)}
                            onChange={(e) =>
                                setForm((p) => ({ ...p, isFeatured: e.target.checked }))
                            }
                        />
                        <span>Mark as Featured</span>
                    </label>

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium bg-[#171717] text-white dark:bg-white dark:text-[#11001f] hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
                    >
                        <FiPlus className="w-4 h-4" />
                        <span>
                            {saving ? "Saving..." : editingId ? "Update Post" : "Publish Post"}
                        </span>
                    </button>
                </form>
            </div>

            <div className="xl:col-span-7 space-y-4">
                <h3 className="text-lg font-semibold text-[#171717] dark:text-white">
                    Published Blogs ({blogs.length})
                </h3>
                {loading ? (
                    <p className="text-sm opacity-70">Loading blogs...</p>
                ) : blogs.length === 0 ? (
                    <div className="rounded-2xl border border-black/15 dark:border-white/20 bg-white/75 dark:bg-[#11001f]/55 p-6 text-sm opacity-75">
                        No blog posts available.
                    </div>
                ) : (
                    blogs.map((blog, idx) => {
                        const id = blog?._id ?? blog?.id ?? idx;
                        return (
                            <div
                                key={id}
                                className="rounded-2xl border border-black/15 dark:border-white/20 bg-white/80 dark:bg-[#11001f]/70 backdrop-blur-xl p-5 flex items-start justify-between gap-4"
                            >
                                <div className="min-w-0">
                                    <span className="inline-block rounded-full px-2.5 py-0.5 text-[11px] bg-[#fcf4ff] dark:bg-[#2a004a] mb-1.5">
                                        {blog?.category || "General"}
                                    </span>
                                    <h4 className="text-base font-semibold text-[#171717] dark:text-white truncate">
                                        {blog?.title || "Untitled"}
                                    </h4>
                                    <p className="text-xs opacity-75 line-clamp-2 mt-1">
                                        {blog?.description || blog?.excerpt || blog?.content || ""}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => handleEdit(blog)}
                                        aria-label="Edit blog post"
                                        className="p-2 rounded-full border border-black/15 dark:border-white/20 hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a] cursor-pointer"
                                    >
                                        <FiEdit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(blog?._id ?? blog?.id)}
                                        aria-label="Delete blog post"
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