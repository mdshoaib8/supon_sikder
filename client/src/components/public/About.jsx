"use client";

import React from "react";
import { motion } from "motion/react";
import {
    FiCode,
    FiLayers,
    FiCpu,
    FiTerminal,
    FiDatabase,
    FiGitBranch,
    FiLayout,
    FiCloud,
} from "react-icons/fi";

const highlights = [
    {
        icon: FiCode,
        title: "Frontend & UI",
        description:
            "Modular React & Next.js interfaces with responsive layouts, dark mode, and smooth motion.",
    },
    {
        icon: FiDatabase,
        title: "Backend & APIs",
        description:
            "Structured REST APIs, authentication, database modeling, and clean error handling.",
    },
    {
        icon: FiLayers,
        title: "Product Mindset",
        description:
            "Iterative testing, clean folder architecture, and thoughtful micro-interactions.",
    },
];

const tools = [
    { name: "Next.js / React", icon: FiLayout },
    { name: "Node & Express", icon: FiTerminal },
    { name: "MongoDB", icon: FiDatabase },
    { name: "Git & Workflow", icon: FiGitBranch },
    { name: "System & Cloud", icon: FiCloud },
    { name: "Architecture", icon: FiCpu },
];

const About = () => {
    return (
        <section
            id="about"
            className="w-full px-5 sm:px-8 lg:px-14 xl:px-[12%] py-20 scroll-mt-20"
        >
            {/* Section Heading */}
            <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55 }}
                className="text-center mb-14"
            >
                <p className="text-sm sm:text-base font-ovo text-[#171717]/70 dark:text-[#ededed]/70 mb-1.5">
                    Introduction
                </p>
                <h2 className="text-3xl sm:text-5xl font-ovo text-[#171717] dark:text-white">
                    About Me
                </h2>
            </motion.div>

            {/* Main Content Layout */}
            <div className="flex flex-col lg:flex-row items-center lg:items-start gap-12 lg:gap-16 max-w-6xl mx-auto">
                {/* Portrait Placeholder Frame (No image yet; descriptive alt/aria-label for later replacement) */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.6 }}
                    className="w-64 sm:w-80 shrink-0"
                >
                    <div
                        role="img"
                        aria-label="About section portrait placeholder — owner photo to be added later"
                        data-alt="About section personal photo slot — add portrait image later"
                        className="w-full aspect-[4/5] rounded-3xl border-2 border-dashed border-black/25 dark:border-white/30 bg-white/65 dark:bg-[#2a004a]/45 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center shadow-sm"
                    >
                        <FiCode className="w-8 h-8 text-[#171717]/55 dark:text-[#ededed]/65 mb-2" />
                        <span className="text-xs font-medium text-[#171717]/65 dark:text-[#ededed]/70">
                            Portrait Photo Slot
                        </span>
                        <span className="text-[11px] text-[#171717]/45 dark:text-[#ededed]/45 mt-1">
                            Ready for your image later
                        </span>
                    </div>
                </motion.div>

                {/* Bio, Highlights & Tools */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.65, delay: 0.1 }}
                    className="flex-1 w-full"
                >
                    <p className="text-sm sm:text-base font-ovo text-[#171717]/80 dark:text-[#ededed]/85 leading-relaxed mb-8 max-w-2xl">
                        I build fullstack web applications, interactive content feeds, and
                        custom tools with a focus on clean structure, smooth user
                        experience, and reliable backend engineering. Alongside shipping
                        features, I document technical notes, visual moments, and video
                        walkthroughs in one place.
                    </p>

                    {/* 3 Highlight Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        {highlights.map((item, idx) => {
                            const IconComponent = item.icon;
                            return (
                                <motion.div
                                    key={item.title}
                                    initial={{ opacity: 0, y: 16 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.2 }}
                                    transition={{ duration: 0.45, delay: idx * 0.08 }}
                                    className="rounded-2xl border border-black/15 dark:border-white/20 bg-white/70 dark:bg-[#11001f]/60 backdrop-blur-md p-5 transition-all duration-300 hover:-translate-y-1 hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a]/70 hover:shadow-[4px_4px_0_#000] dark:hover:shadow-[4px_4px_0_#fff]"
                                >
                                    <IconComponent className="w-6 h-6 text-[#171717] dark:text-white mb-3.5" />
                                    <h3 className="text-base font-semibold text-[#171717] dark:text-white mb-1.5">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs sm:text-sm text-[#171717]/70 dark:text-[#ededed]/75 leading-relaxed">
                                        {item.description}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Core Stack / Tools */}
                    <div className="mt-9">
                        <h4 className="text-sm font-ovo text-[#171717]/80 dark:text-[#ededed]/80 mb-4">
                            Core Stack &amp; Tools
                        </h4>

                        <div className="flex flex-wrap items-center gap-3">
                            {tools.map((tool) => {
                                const ToolIcon = tool.icon;
                                return (
                                    <motion.div
                                        key={tool.name}
                                        whileHover={{ y: -3, scale: 1.03 }}
                                        transition={{ duration: 0.2 }}
                                        className="inline-flex items-center gap-2 rounded-xl border border-black/15 dark:border-white/20 bg-white/75 dark:bg-[#2a004a]/45 px-3.5 py-2.5 text-xs sm:text-sm text-[#171717] dark:text-[#ededed] hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a] transition-colors cursor-default"
                                    >
                                        <ToolIcon className="w-4 h-4 shrink-0" />
                                        <span>{tool.name}</span>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default About;