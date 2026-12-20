"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import {
    FiSend,
    FiMail,
    FiUser,
    FiMessageSquare,
    FiArrowUp,
    FiCheckCircle,
    FiPhone,
} from "react-icons/fi";
import apiClient from "../../core/api/client";

const ContactFormSection = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submittedNotice, setSubmittedNotice] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (submitting) return;

        const trimmedName = name.trim();
        const trimmedEmail = email.trim();
        const trimmedMessage = message.trim();

        if (!trimmedName || !trimmedEmail || !trimmedMessage) {
            toast.error("Please fill in your name, email, and message.");
            return;
        }

        setSubmitting(true);
        setSubmittedNotice(false);

        try {
            await apiClient.post("/messages", {
                name: trimmedName,
                email: trimmedEmail,
                message: trimmedMessage,
            });

            setName("");
            setEmail("");
            setMessage("");
            setSubmittedNotice(true);
            toast.success("Message sent successfully!");
        } catch (err) {
            toast.error(err?.message || "Could not send message. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section
            id="contact"
            className="w-full px-5 sm:px-8 lg:px-14 xl:px-[12%] pt-20 pb-0 scroll-mt-20"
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
                    Get in Touch
                </p>
                <h2 className="text-3xl sm:text-5xl font-ovo text-[#171717] dark:text-white">
                    Contact Me
                </h2>
                <p className="max-w-xl mx-auto mt-3.5 text-sm sm:text-base text-[#171717]/75 dark:text-[#ededed]/80">
                    Have a project idea, feedback on a post or video, or just want to say
                    hello? Drop a message below.
                </p>
            </motion.div>

            {/* Contact Form Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6 }}
                className="max-w-2xl mx-auto rounded-3xl border border-black/15 dark:border-white/20 bg-white/80 dark:bg-[#11001f]/70 backdrop-blur-xl p-6 sm:p-9 shadow-sm"
            >
                {submittedNotice && (
                    <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200 flex items-center gap-2.5">
                        <FiCheckCircle className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
                        <span>
                            Your message has been delivered to the inbox. Thank you for
                            reaching out!
                        </span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label
                                htmlFor="contact-name"
                                className="block text-xs sm:text-sm font-medium text-[#171717] dark:text-white mb-2"
                            >
                                Your Name
                            </label>
                            <div className="relative">
                                <FiUser className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#171717]/50 dark:text-[#ededed]/50" />
                                <input
                                    id="contact-name"
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter your name"
                                    className="w-full rounded-xl pl-10 pr-4 py-3 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] placeholder:text-[#171717]/45 dark:placeholder:text-[#ededed]/45 outline-none focus:border-black/40 dark:focus:border-white/50 transition-colors"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="contact-email"
                                className="block text-xs sm:text-sm font-medium text-[#171717] dark:text-white mb-2"
                            >
                                Your Email
                            </label>
                            <div className="relative">
                                <FiMail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#171717]/50 dark:text-[#ededed]/50" />
                                <input
                                    id="contact-email"
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="w-full rounded-xl pl-10 pr-4 py-3 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] placeholder:text-[#171717]/45 dark:placeholder:text-[#ededed]/45 outline-none focus:border-black/40 dark:focus:border-white/50 transition-colors"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="contact-message"
                            className="block text-xs sm:text-sm font-medium text-[#171717] dark:text-white mb-2"
                        >
                            Message
                        </label>
                        <div className="relative">
                            <FiMessageSquare className="w-4 h-4 absolute left-4 top-3.5 text-[#171717]/50 dark:text-[#ededed]/50" />
                            <textarea
                                id="contact-message"
                                rows={5}
                                required
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Write your message here..."
                                className="w-full rounded-2xl pl-10 pr-4 py-3 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] placeholder:text-[#171717]/45 dark:placeholder:text-[#ededed]/45 outline-none focus:border-black/40 dark:focus:border-white/50 transition-colors resize-y"
                            />
                        </div>
                    </div>

                    <div className="pt-2 flex justify-center">
                        <motion.button
                            type="submit"
                            disabled={submitting}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="group inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-medium bg-[#171717] text-white dark:bg-white dark:text-[#11001f] hover:opacity-90 disabled:opacity-60 transition-all duration-200 cursor-pointer"
                        >
                            <span>{submitting ? "Sending..." : "Send Message"}</span>
                            <FiSend className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </motion.button>
                    </div>
                </form>
            </motion.div>

            {/* Footer + Half-Cut Full-Width Signature */}
            <footer className="max-w-6xl mx-auto mt-20 pt-8 border-t border-black/15 dark:border-white/15">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#171717]/70 dark:text-[#ededed]/75">
                    <div className="text-center sm:text-left space-y-1">
                        <p>© {new Date().getFullYear()} Portfolio &amp; Journal. All rights reserved.</p>
                        <p className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1 text-xs text-[#171717]/75 dark:text-[#ededed]/80">
                            <span>
                                Developed by{" "}
                                <strong className="font-semibold text-[#171717] dark:text-white">
                                    Mohammad Shoaib
                                </strong>
                            </span>
                            <span aria-hidden="true" className="opacity-45">
                                •
                            </span>
                            <a
                                href="tel:01770120066"
                                className="inline-flex items-center gap-1 font-medium text-[#171717] dark:text-white hover:underline"
                            >
                                <FiPhone className="w-3.5 h-3.5 opacity-80" />
                                <span>01770120066</span>
                            </a>
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-5">
                        <a href="#top" className="hover:text-black dark:hover:text-white transition-colors">
                            Home
                        </a>
                        <a href="#about" className="hover:text-black dark:hover:text-white transition-colors">
                            About
                        </a>
                        <Link href="/blogs" className="hover:text-black dark:hover:text-white transition-colors">
                            Blog Feed
                        </Link>
                        <a href="#gallery" className="hover:text-black dark:hover:text-white transition-colors">
                            Gallery
                        </a>
                        <a href="#videos" className="hover:text-black dark:hover:text-white transition-colors">
                            Videos
                        </a>
                        <Link href="/admin" className="hover:text-black dark:hover:text-white transition-colors">
                            Admin
                        </Link>
                    </div>

                    <a
                        href="#top"
                        aria-label="Scroll back to top"
                        className="inline-flex items-center gap-1.5 rounded-full border border-black/15 dark:border-white/20 bg-white/75 dark:bg-[#2a004a]/50 px-3.5 py-1.5 text-xs font-medium text-[#171717] dark:text-[#ededed] hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a] transition-colors"
                    >
                        <FiArrowUp className="w-3.5 h-3.5" />
                        <span>Top</span>
                    </a>
                </div>

                {/* Oversized Half-Anchored Name at Bottom Edge */}
                <div
                    aria-hidden="true"
                    className="relative mt-8 h-16 sm:h-24 md:h-28 lg:h-32 w-full overflow-hidden select-none pointer-events-none flex items-end justify-center"
                >
                    <span className="font-ovo font-bold uppercase tracking-[-0.04em] leading-[0.78] whitespace-nowrap text-[14.5vw] sm:text-[13.5vw] lg:text-[118px] translate-y-[36%] bg-gradient-to-b from-[#171717] via-[#171717]/85 to-[#171717]/25 dark:from-white dark:via-[#e8d5ff]/85 dark:to-[#2a004a]/20 bg-clip-text text-transparent">
                        Supon Sikder
                    </span>
                </div>
            </footer>
        </section>
    );
};

export default ContactFormSection;