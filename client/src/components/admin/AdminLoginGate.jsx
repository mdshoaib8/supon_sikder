"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import { FiLock } from "react-icons/fi";
import { useAuth } from "../../core/context/AuthContext";
import { getMeRequest } from "../../core/api/auth.api";

export default function AdminLoginGate({ children }) {
    const { isAuthenticated, loadingAuth, login, refreshUser } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        const trimmedEmail = String(email ?? "").trim();
        const rawPassword = String(password ?? "");

        if (!trimmedEmail || !rawPassword.trim()) {
            toast.error("Please enter email and password.");
            return;
        }

        setSubmitting(true);
        try {
            if (typeof login === "function") {
                await login({ email: trimmedEmail, password: rawPassword });
            }
            if (typeof refreshUser === "function") {
                await refreshUser();
            } else {
                await getMeRequest();
            }
            setPassword("");
            toast.success("Signed in successfully.");
        } catch (err) {
            toast.error(err?.message || "Invalid credentials.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loadingAuth) {
        return (
            <main className="min-h-dvh flex items-center justify-center px-4 bg-[#fcf4ff] dark:bg-[#11001f] text-[#171717] dark:text-[#ededed]">
                <p className="text-sm opacity-75">Checking session...</p>
            </main>
        );
    }

    if (!isAuthenticated) {
        return (
            <main className="min-h-dvh flex items-center justify-center px-4 py-10 bg-[#fcf4ff] dark:bg-[#11001f]">
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    className="w-full max-w-md rounded-3xl border border-black/15 dark:border-white/20 bg-white/85 dark:bg-[#11001f]/80 backdrop-blur-xl p-6 sm:p-8 shadow-xl"
                >
                    <div className="mb-6">
                        <p className="text-xs uppercase tracking-wider opacity-60 text-[#171717] dark:text-[#ededed]">
                            Admin Access
                        </p>
                        <h1 className="text-2xl font-ovo text-[#171717] dark:text-white mt-0.5">
                            Sign In to Dashboard
                        </h1>
                        <p className="text-xs sm:text-sm text-[#171717]/70 dark:text-[#ededed]/75 mt-1">
                            Enter your admin credentials to unlock management modules.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-xs sm:text-sm font-medium mb-1.5 text-[#171717] dark:text-[#ededed]">
                                Email
                            </label>
                            <input
                                type="email"
                                required
                                value={email ?? ""}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@example.com"
                                className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs sm:text-sm font-medium mb-1.5 text-[#171717] dark:text-[#ededed]">
                                Password
                            </label>
                            <input
                                type="password"
                                required
                                value={password ?? ""}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full rounded-xl px-4 py-2.5 text-sm border border-gray-300/80 dark:border-white/20 bg-white/85 dark:bg-[#2a004a]/35 text-[#171717] dark:text-[#ededed] outline-none"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-medium bg-[#171717] text-white dark:bg-white dark:text-[#11001f] hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
                        >
                            <FiLock className="w-4 h-4" />
                            <span>{submitting ? "Signing In..." : "Sign In"}</span>
                        </button>
                    </form>
                </motion.div>
            </main>
        );
    }

    return children;
}