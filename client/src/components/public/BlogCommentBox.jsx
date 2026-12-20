"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
    getBlogCommentsRequest,
    addBlogCommentRequest,
} from "../../core/api/blog.api";

export default function BlogCommentBox({ blogId, initialComments = [] }) {
    const [comments, setComments] = useState(initialComments);
    const [author, setAuthor] = useState("");
    const [text, setText] = useState("");
    const [loadingComments, setLoadingComments] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const fetchComments = async () => {
        setLoadingComments(true);
        try {
            const res = await getBlogCommentsRequest(blogId);
            const list = res?.comments || res?.data || [];
            setComments(Array.isArray(list) ? list : []);
            toast.success("Comments loaded");
        } catch (error) {
            toast.error(error.message || "Failed to load comments");
        } finally {
            setLoadingComments(false);
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!text.trim()) {
            toast.error("Comment text is required");
            return;
        }

        setSubmitting(true);
        try {
            const res = await addBlogCommentRequest(blogId, {
                author: author.trim() || "Anonymous",
                text: text.trim(),
            });
            if (Array.isArray(res?.comments)) {
                setComments(res.comments);
            } else if (res?.comment) {
                setComments((prev) => [...prev, res.comment]);
            } else {
                await fetchComments();
            }
            setText("");
            toast.success(res?.message || "Comment added");
        } catch (error) {
            toast.error(error.message || "Failed to add comment");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div>
            <h4>Comments ({comments.length})</h4>
            <button
                type="button"
                onClick={fetchComments}
                disabled={loadingComments}
            >
                {loadingComments ? "Loading..." : "Refresh Comments"}
            </button>

            <ul>
                {comments.map((c, idx) => (
                    <li key={c._id || c.id || idx}>
                        <strong>{c.author || "Anonymous"}:</strong> {c.text}
                    </li>
                ))}
            </ul>

            <form onSubmit={handleAddComment}>
                <input
                    type="text"
                    placeholder="Your name (optional)"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Write a comment..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
                <button type="submit" disabled={submitting}>
                    {submitting ? "Posting..." : "Add Comment"}
                </button>
            </form>
        </div>
    );
}