"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import apiClient from "../core/api/client";
import { useAuth } from "../core/context/AuthContext";
import { useTheme } from "./layout";
import BlogFeedSection from "../components/public/BlogFeedSection";
import PhotoGallerySection from "../components/public/PhotoGallerySection";
import VideoSection from "../components/public/VideoSection";
import ContactFormSection from "../components/public/ContactFormSection";
import Navbar from "@/components/public/Navbar";
import Header from "@/components/public/Header";
import About from "@/components/public/About";

export default function HomePage() {
  const { user, isAuthenticated, loadingAuth, logout } = useAuth();
  const { isDarkMode, setIsDarkMode } = useTheme();
  const [healthData, setHealthData] = useState(null);

  const checkHealth = async () => {
    try {
      const res = await apiClient.get("/health");
      setHealthData(res);
      toast.success(res?.message || "Backend is healthy");
    } catch (error) {
      toast.error(error.message || "Health check failed");
    }
  };

  return (
    <main>
      <Navbar isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
      <Header />
      <About />
      <BlogFeedSection />
      <PhotoGallerySection />
      <VideoSection />
      <ContactFormSection />
    </main>
  );
}