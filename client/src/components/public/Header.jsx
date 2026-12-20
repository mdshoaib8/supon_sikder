"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { FiArrowRight, FiBookOpen, FiUser } from "react-icons/fi";

const Header = () => {
    return (
        <section
            id="top"
            className="w-11/12 max-w-4xl mx-auto min-h-screen pt-28 pb-16 flex flex-col items-center justify-center text-center gap-5"
        >
            {/* Profile Photo Placeholder (No image yet; clean alt/aria-label provided for later replacement) */}
            <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
            >
                <div
                    role="img"
                    aria-label="Profile portrait placeholder for owner photo to be added later"
                    data-alt="User profile photo placeholder — add personal portrait image later"
                    className="w-32 h-32 sm:w-36 sm:h-36 rounded-full border-2 border-dashed border-black/30 dark:border-white/35 bg-white/60 dark:bg-[#2a004a]/50 backdrop-blur-md flex flex-col items-center justify-center shadow-sm"
                >
                    <FiUser className="w-7 h-7 text-[#171717]/60 dark:text-[#ededed]/70" />
                    <span className="text-[11px] mt-1.5 px-2 text-[#171717]/60 dark:text-[#ededed]/65">
                        Photo Slot
                    </span>
                </div>
            </motion.div>

            {/* Greeting */}
            <motion.p
                initial={{ y: -16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.15 }}
                className="text-lg sm:text-xl md:text-2xl font-ovo text-[#171717]/90 dark:text-[#ededed]/90"
            >
                Hi! Welcome to my space
            </motion.p>

            {/* Main Headline */}
            <motion.h1
                initial={{ y: -22, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.28 }}
                className="text-3xl sm:text-5xl lg:text-[62px] font-ovo leading-[1.15] tracking-tight text-[#171717] dark:text-white"
            >
                Fullstack developer &amp; creator building modern web experiences.
            </motion.h1>

            {/* Short Bio */}
            <motion.p
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.42 }}
                className="max-w-2xl mx-auto text-sm sm:text-base text-[#171717]/75 dark:text-[#ededed]/80 leading-relaxed"
            >
                Exploring clean modular architecture, interactive stories, visual galleries,
                and video notes—crafted with care, clarity, and smooth motion.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.56 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-4"
            >
                <a
                    href="#contact"
                    className="group inline-flex items-center gap-2.5 rounded-full px-8 py-3 text-sm sm:text-base font-medium bg-[#171717] text-white dark:bg-white dark:text-[#11001f] border border-transparent hover:opacity-90 transition-all duration-200 cursor-pointer"
                >
                    <span>Get in Touch</span>
                    <FiArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </a>

                <Link
                    href="/blogs"
                    className="group inline-flex items-center gap-2.5 rounded-full px-8 py-3 text-sm sm:text-base font-medium bg-white/80 dark:bg-[#2a004a]/55 text-[#171717] dark:text-[#ededed] border border-black/20 dark:border-white/25 hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a] transition-all duration-200 cursor-pointer"
                >
                    <FiBookOpen className="w-4 h-4" />
                    <span>Explore Blog Feed</span>
                </Link>
            </motion.div>
        </section>
    );
};

export default Header;