"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Outfit, Ovo } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "../core/context/AuthContext";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-outfit",
});

const ovo = Ovo({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-ovo",
});

const ThemeContext = createContext({
  isDarkMode: false,
  setIsDarkMode: () => { },
  toggleTheme: () => { },
});

export function useTheme() {
  return useContext(ThemeContext);
}

export default function RootLayout({ children }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark") {
      setIsDarkMode(true);
    } else if (saved === "light") {
      setIsDarkMode(false);
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setIsDarkMode(true);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode, mounted]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  return (
    <html
      lang="en"
      className={`${outfit.variable} ${ovo.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <body className="font-outfit antialiased leading-8 overflow-x-hidden bg-background text-foreground">
        <div className="viewport-gradient-bg" aria-hidden="true" />
        <ThemeContext.Provider
          value={{ isDarkMode, setIsDarkMode, toggleTheme }}
        >
          <AuthProvider>
            <Toaster position="top-right" />
            {children}
          </AuthProvider>
        </ThemeContext.Provider>
      </body>
    </html>
  );
}