"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { likeBlogRequest, getBlogByIdRequest } from "../../core/api/blog.api";
import BlogCommentBox from "./BlogCommentBox";

export default function BlogCard({ blog }) {
    const blogId = blog._id || blog.id;
    const [likes, setLikes] = useState(blog.likes ?? 0);
    const [detail, setDetail] = useState(null);
    const [liking, setLiking] = useState(false);

    const imageSrc = blog.image || blog.imageUrl || "";
    const bodyText = blog.description || blog.content || "";

    const handleLike = async () => {
        setLiking(true);
        try {
            const res = await likeBlogRequest(blogId);
            const nextLikes =
                res?.likes ?? res?.blog?.likes ?? res?.data?.likes ?? likes + 1;
            setLikes(nextLikes);
            toast.success(res?.message || "Liked blog");
        } catch (error) {
            toast.error(error.message || "Failed to like blog");
        } finally {
            setLiking(false);
        }
    };

    const handleInspectById = async () => {
        try {
            const res = await getBlogByIdRequest(blogId);
            setDetail(res?.blog || res?.data || res);
            toast.success("Fetched blog by ID");
        } catch (error) {
            toast.error(error.message || "Failed to fetch blog detail");
        }
    };

    return (
        <article>
            <hr />
            <h3>{blog.title}</h3>
            {blog.subTitle && <p><em>{blog.subTitle}</em></p>}
            <p>
                Category: <strong>{blog.category || "Uncategorized"}</strong> |{" "}
                {blog.isFeatured && "[Featured] "}
                {blog.isLatest && "[Latest]"}
            </p>

            {imageSrc && (
                <div>
                    <img src={imageSrc} alt={blog.title} width={240} />
                </div>
            )}

            {bodyText && <p>{bodyText}</p>}

            <div>
                <button type="button" onClick={handleLike} disabled={liking}>
                    {liking ? "Liking..." : `Like (${likes})`}
                </button>
                <button type="button" onClick={handleInspectById}>
                    Inspect GET /blogs/:id
                </button>
            </div>

            {detail && <pre>{JSON.stringify(detail, null, 2)}</pre>}

            <BlogCommentBox blogId={blogId} initialComments={blog.comments || []} />
        </article>
    );
}