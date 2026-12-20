"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import { FiCheck, FiTrash2 } from "react-icons/fi";
import apiClient from "../../core/api/client";

export default function AdminMessagesSection({ onCountChange }) {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);

    const loadMessages = async () => {
        setLoading(true);
        try {
            const res = await apiClient.get("/messages");
            const list = Array.isArray(res)
                ? res
                : Array.isArray(res?.messages)
                    ? res.messages
                    : Array.isArray(res?.data)
                        ? res.data
                        : [];
            setMessages(list);
            onCountChange?.(list.length);
        } catch (err) {
            toast.error(err?.message || "Failed to load messages.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMessages();
    }, []);

    const handleMarkRead = async (msg) => {
        const id = msg?._id || msg?.id;
        if (!id) return;
        try {
            await apiClient.patch(`/messages/${id}/read`, { isRead: true });
            setMessages((prev) =>
                prev.map((m) =>
                    (m?._id || m?.id) === id ? { ...m, isRead: true, read: true } : m
                )
            );
            toast.success("Marked as read.");
        } catch {
            setMessages((prev) =>
                prev.map((m) =>
                    (m?._id || m?.id) === id ? { ...m, isRead: true, read: true } : m
                )
            );
        }
    };

    const handleDelete = async (id) => {
        if (!id) return;
        try {
            await apiClient.delete(`/messages/${id}`);
            toast.success("Message deleted.");
            const next = messages.filter((m) => (m?._id || m?.id) !== id);
            setMessages(next);
            onCountChange?.(next.length);
        } catch (err) {
            toast.error(err?.message || "Could not delete message.");
        }
    };

    return (
        <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-4"
        >
            <div>
                <p className="text-xs uppercase tracking-wider opacity-60">
                    Section 05
                </p>
                <h2 className="text-2xl font-ovo text-[#171717] dark:text-white">
                    Visitor Messages ({messages.length})
                </h2>
            </div>

            {loading ? (
                <p className="text-sm opacity-70">Loading messages...</p>
            ) : messages.length === 0 ? (
                <div className="rounded-3xl border border-black/15 dark:border-white/20 bg-white/80 dark:bg-[#11001f]/70 p-8 text-center text-sm opacity-75">
                    No visitor messages yet.
                </div>
            ) : (
                messages.map((msg) => {
                    const id = msg?._id || msg?.id;
                    const isRead = Boolean(msg?.isRead || msg?.read);
                    return (
                        <div
                            key={id}
                            className={`rounded-2xl border bg-white/80 dark:bg-[#11001f]/70 backdrop-blur-xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${isRead
                                    ? "border-black/10 dark:border-white/15 opacity-80"
                                    : "border-black/20 dark:border-white/30"
                                }`}
                        >
                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="text-sm sm:text-base font-semibold text-[#171717] dark:text-white">
                                        {msg?.name || "Visitor"}
                                    </h3>
                                    <span className="text-xs opacity-70">
                                        ({msg?.email || "No email"})
                                    </span>
                                    {!isRead && (
                                        <span className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                            New
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs sm:text-sm text-[#171717]/85 dark:text-[#ededed]/90 whitespace-pre-line pt-1">
                                    {msg?.message || ""}
                                </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                {!isRead && (
                                    <button
                                        type="button"
                                        onClick={() => handleMarkRead(msg)}
                                        className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-medium border border-black/15 dark:border-white/20 hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a] cursor-pointer"
                                    >
                                        <FiCheck className="w-3.5 h-3.5" />
                                        <span>Mark Read</span>
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => handleDelete(id)}
                                    aria-label="Delete message"
                                    className="p-2 rounded-full border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                >
                                    <FiTrash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    );
                })
            )}
        </motion.section>
    );
}