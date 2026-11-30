
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Plus,
    Edit,
    Trash2,
    FileText,
    Calendar,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import "./MyBlogs.css";

const getImageUrl = (imagePath) => {
    if (!imagePath) return "";

    if (imagePath.startsWith("http")) return imagePath;

    const backendURL = (
        import.meta.env.VITE_API_URL || "http://localhost:5000/api"
    ).replace(/\/api\/?$/, "");

    return `${backendURL}${imagePath}`;
};

function MyBlogs() {
    useAuth();
    const [blogs, setBlogs] = useState([]);
    const [totalBlogs, setTotalBlogs] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchMyBlogs = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/blogs/my-blogs?limit=50");

            setBlogs(response.data.blogs || []);
            setTotalBlogs(response.data.totalBlogs || 0);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch your blogs."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyBlogs();
    }, []);

    const handleDelete = async (blogId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this blog?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/blogs/${blogId}`);

            setBlogs((previousBlogs) =>
                previousBlogs.filter((blog) => blog._id !== blogId)
            );

            setTotalBlogs((previousTotal) => previousTotal - 1);
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to delete blog."
            );
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="mb-page">
            <header className="mb-navbar">
                <Link to="/" className="mb-logo">
                    Blog<span>Sphere</span>
                </Link>

                <Link to="/" className="mb-back">
                    <ArrowLeft size={17} />
                    Back to Home
                </Link>
            </header>

            <main className="mb-container">
                <section className="mb-heading">
                    <div>
                        <p className="mb-eyebrow">YOUR CONTENT</p>
                        <h1>My Blogs</h1>
                        <p className="mb-subtitle">
                            Manage and organize your published stories.
                        </p>
                    </div>

                    <Link to="/create-blog" className="mb-create-btn">
                        <Plus size={18} />
                        Create New Blog
                    </Link>
                </section>

                <section className="mb-stats">
                    <div className="mb-stat-card">
                        <FileText size={25} />
                        <div>
                            <h2>{totalBlogs}</h2>
                            <p>Total Published Blogs</p>
                        </div>
                    </div>
                </section>

                {loading ? (
                    <div className="mb-message">Loading your blogs...</div>
                ) : error ? (
                    <div className="mb-message">
                        <p>{error}</p>
                        <button onClick={fetchMyBlogs}>Try Again</button>
                    </div>
                ) : blogs.length === 0 ? (
                    <div className="mb-empty">
                        <FileText size={45} />
                        <h2>No Blogs Yet</h2>
                        <p>
                            You haven't published any blogs. Start writing your
                            first story!
                        </p>
                        <Link to="/create-blog" className="mb-create-btn">
                            <Plus size={18} />
                            Create Your First Blog
                        </Link>
                    </div>
                ) : (
                    <section className="mb-grid">
                        {blogs.map((blog) => (
                            <article className="mb-card" key={blog._id}>
                                {blog.coverImage ? (
                                    <img
                                        src={getImageUrl(blog.coverImage)}
                                        alt={blog.title}
                                        className="mb-image"
                                    />
                                ) : (
                                    <div className="mb-image-placeholder">
                                        <FileText size={40} />
                                    </div>
                                )}

                                <div className="mb-card-content">
                                    <div className="mb-date">
                                        <Calendar size={14} />
                                        {formatDate(blog.createdAt)}
                                    </div>

                                    <h2>{blog.title}</h2>

                                    <p className="mb-excerpt">
                                        {blog.excerpt ||
                                            blog.content?.substring(0, 150)}
                                    </p>

                                    <div className="mb-card-actions">
                                        <Link
                                            to={`/blog/${blog._id}`}
                                            className="mb-view-btn"
                                        >
                                            View
                                        </Link>

                                        <Link
                                            to={`/edit-blog/${blog._id}`}
                                            className="mb-edit-btn"
                                        >
                                            <Edit size={15} />
                                            Edit
                                        </Link>

                                        <button
                                            type="button"
                                            className="mb-delete-btn"
                                            onClick={() => handleDelete(blog._id)}
                                        >
                                            <Trash2 size={15} />
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </section>
                )}
            </main>
        </div>
    );
}

export default MyBlogs;
