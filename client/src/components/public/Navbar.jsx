"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
    FiSun,
    FiMoon,
    FiMenu,
    FiX,
    FiArrowUpRight,
    FiShield,
} from "react-icons/fi";
import { useAuth } from "../../core/context/AuthContext";

const navLinks = [
    { label: "Home", href: "#top" },
    { label: "About", href: "#about" },
    { label: "Blogs", href: "#blogs" },
    { label: "Gallery", href: "#gallery" },
    { label: "Videos", href: "#videos" },
    { label: "Contact", href: "#contact" },
];

const Navbar = ({ isDarkMode, setIsDarkMode }) => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 40);
        };

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const toggleTheme = () => {
        setIsDarkMode((prev) => !prev);
    };

    return (
        <header className="fixed top-0 left-0 right-0 z-50">
            <motion.nav
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                aria-label="Primary Navigation"
                className={`w-full px-5 sm:px-8 lg:px-14 xl:px-[8%] py-3.5 flex items-center justify-between border-b transition-colors duration-200 ${isScrolled
                        ? "bg-white/80 dark:bg-[#11001f]/80 backdrop-blur-xl border-gray-200/60 dark:border-white/10"
                        : "bg-transparent border-transparent"
                    }`}
            >
                {/* Brand / Logo */}
                <Link
                    href="#top"
                    className="group flex items-center gap-2.5 select-none"
                >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#2a004a]/70 text-sm font-bold tracking-tight transition-transform duration-200 group-hover:scale-105">
                        S
                    </span>
                    <span className="text-lg sm:text-xl font-semibold tracking-tight text-[#171717] dark:text-[#ededed]">
                        Portfolio<span className="opacity-60">.</span>
                    </span>
                </Link>

                {/* Desktop Navigation Links */}
                <ul className="hidden md:flex items-center gap-6 lg:gap-7 rounded-full px-8 py-2.5 text-sm bg-white/75 dark:bg-[#11001f]/65 backdrop-blur-md border border-gray-200/70 dark:border-white/15">
                    {navLinks.map((item) => (
                        <li key={item.href}>
                            <a
                                href={item.href}
                                className="relative py-1 text-[#171717]/85 dark:text-[#ededed]/85 hover:text-black dark:hover:text-white transition-colors duration-200"
                            >
                                {item.label}
                            </a>
                        </li>
                    ))}
                    <li>
                        <Link
                            href="/blogs"
                            className="inline-flex items-center gap-1 py-1 text-[#171717]/85 dark:text-[#ededed]/85 hover:text-black dark:hover:text-white transition-colors duration-200"
                        >
                            Feed
                            <FiArrowUpRight className="w-3.5 h-3.5 opacity-75" />
                        </Link>
                    </li>
                </ul>

                {/* Right Actions: Theme Switch + Admin Link + Mobile Trigger */}
                <div className="flex items-center gap-2.5 sm:gap-3">
                    <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={toggleTheme}
                        aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#2a004a]/60 text-[#171717] dark:text-[#ededed] hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a] transition-colors cursor-pointer"
                    >
                        {isDarkMode ? (
                            <FiSun className="w-4 h-4 text-amber-300" />
                        ) : (
                            <FiMoon className="w-4 h-4 text-[#171717]" />
                        )}
                    </motion.button>

                    <Link
                        href="/admin"
                        className="hidden sm:inline-flex items-center gap-2 rounded-full border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#2a004a]/55 px-4 py-2 text-sm font-medium text-[#171717] dark:text-[#ededed] hover:bg-[#fcf4ff] dark:hover:bg-[#2a004a] transition-colors duration-200"
                    >
                        <FiShield className="w-4 h-4" />
                        <span>{user ? "Admin" : "Admin"}</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(true)}
                        aria-label="Open menu"
                        className="flex md:hidden h-10 w-10 items-center justify-center rounded-full border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#2a004a]/60 text-[#171717] dark:text-[#ededed] transition-colors cursor-pointer"
                    >
                        <FiMenu className="w-5 h-5" />
                    </button>
                </div>
            </motion.nav>

            {/* Mobile Drawer Menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            onClick={() => setMobileMenuOpen(false)}
                            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs md:hidden"
                        />

                        <motion.aside
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ type: "spring", stiffness: 320, damping: 32 }}
                            aria-label="Mobile Navigation"
                            className="fixed top-0 right-0 bottom-0 z-50 w-72 max-w-[82vw] bg-[#fcf4ff] dark:bg-[#11001f] text-[#171717] dark:text-[#ededed] border-l border-gray-200/80 dark:border-white/15 p-6 flex flex-col justify-between md:hidden shadow-2xl"
                        >
                            <div>
                                <div className="flex items-center justify-between pb-6 border-b border-gray-200/80 dark:border-white/15">
                                    <span className="text-lg font-semibold">Navigation</span>
                                    <button
                                        type="button"
                                        onClick={() => setMobileMenuOpen(false)}
                                        aria-label="Close menu"
                                        className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300/80 dark:border-white/20 cursor-pointer"
                                    >
                                        <FiX className="w-4 h-4" />
                                    </button>
                                </div>

                                <ul className="mt-6 flex flex-col gap-4 text-base">
                                    {navLinks.map((item) => (
                                        <li key={item.href}>
                                            <a
                                                href={item.href}
                                                onClick={() => setMobileMenuOpen(false)}
                                                className="block py-1.5 text-[#171717]/90 dark:text-[#ededed]/90 hover:translate-x-1 transition-transform"
                                            >
                                                {item.label}
                                            </a>
                                        </li>
                                    ))}
                                    <li>
                                        <Link
                                            href="/blogs"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="inline-flex items-center gap-1.5 py-1.5 text-[#171717]/90 dark:text-[#ededed]/90 hover:translate-x-1 transition-transform"
                                        >
                                            <span>Blog Feed</span>
                                            <FiArrowUpRight className="w-4 h-4" />
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            <div className="pt-6 border-t border-gray-200/80 dark:border-white/15 flex flex-col gap-3">
                                <Link
                                    href="/admin"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center justify-center gap-2 rounded-full border border-gray-300/80 dark:border-white/20 bg-white/80 dark:bg-[#2a004a] px-4 py-2.5 text-sm font-medium"
                                >
                                    <FiShield className="w-4 h-4" />
                                    <span>Admin Panel</span>
                                </Link>
                            </div>
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Navbar;