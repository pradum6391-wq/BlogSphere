
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  PenSquare,
  LogOut,
  BookOpen,
  Clock,
  Trash2,
  Pencil,
  ChevronLeft,
  ChevronRight,
  UserCircle,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import "./Home.css";

const getImageUrl = (imagePath) => {
  if (!imagePath) return "";

  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://")
  ) {
    return imagePath;
  }

  const backendURL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
  ).replace(/\/api\/?$/, "");

  return `${backendURL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};

function Home() {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  const [blogs, setBlogs] = useState([]);
  const [apiStatus, setApiStatus] = useState("Checking...");
  const [blogsLoading, setBlogsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [deletingBlogId, setDeletingBlogId] = useState(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBlogs, setTotalBlogs] = useState(0);

  const BLOGS_PER_PAGE = 6;

  // Fetch blogs
  const fetchBlogs = async (searchTerm = "", page = 1) => {
    try {
      setBlogsLoading(true);
      setError("");

      const response = await api.get("/blogs", {
        params: {
          page,
          limit: BLOGS_PER_PAGE,
          ...(searchTerm ? { search: searchTerm } : {}),
        },
      });

      setBlogs(response.data.blogs || []);
      setCurrentPage(response.data.currentPage || page);
      setTotalPages(response.data.totalPages || 1);
      setTotalBlogs(response.data.totalBlogs || 0);

      setApiStatus("Connected");
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
      setError("Unable to load blogs. Please try again.");
      setApiStatus("Connection failed");
    } finally {
      setBlogsLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();

    api.get("/health")
      .then(() => setApiStatus("Connected"))
      .catch(() => setApiStatus("Connection failed"));
  }, []);

  // Search
  const handleSearch = (e) => {
    e.preventDefault();
    fetchBlogs(search.trim(), 1);
  };

  // Pagination
  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;

    fetchBlogs(search.trim(), page);

    document.getElementById("latest")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Clear search
  const handleClearSearch = () => {
    setSearch("");
    fetchBlogs("", 1);
  };

  // Logout
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  // Delete blog
  const handleDeleteBlog = async (blogId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this blog? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingBlogId(blogId);

      await api.delete(`/blogs/${blogId}`);

      const remainingBlogs = blogs.filter(
        (blog) => blog._id !== blogId
      );

      if (remainingBlogs.length === 0 && currentPage > 1) {
        fetchBlogs(search.trim(), currentPage - 1);
      } else {
        setBlogs(remainingBlogs);
        setTotalBlogs((previous) => Math.max(0, previous - 1));

        const updatedTotalPages = Math.ceil(
          Math.max(0, totalBlogs - 1) / BLOGS_PER_PAGE
        );

        setTotalPages(Math.max(1, updatedTotalPages));
      }
    } catch (err) {
      console.error("Delete Blog Error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to delete blog. Please try again."
      );
    } finally {
      setDeletingBlogId(null);
    }
  };

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="bs-home">

      {/* Navbar */}
      <header className="bs-navbar">
        <Link to="/" className="bs-brand">
          Blog<span>Sphere</span>.
        </Link>

        <nav className="bs-nav-links">
          <Link to="/">Home</Link>
          <a href="#latest">Explore</a>

          {loading ? null : user ? (
            <>
              <span className="bs-user-name">
                Hi, {user.name}
              </span>

              <Link
                to="/my-blogs"
                className="bs-my-blogs-link"
              >
                <BookOpen size={16} />
                My Blogs
              </Link>

              <Link
                to="/profile"
                className="bs-my-blogs-link"
              >
                <UserCircle size={16} />
                Profile
              </Link>

              <button
                className="bs-nav-btn"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>

              <Link to="/register" className="bs-join-btn">
                Join Us
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero */}
      <section className="bs-hero">
        <div className="bs-hero-content">
          <span className="bs-eyebrow">
            YOUR SPACE. YOUR VOICE. YOUR STORIES.
          </span>

          <h1>
            Ideas Worth <br />
            <span>Sharing.</span>
          </h1>

          <p>
            Discover interesting stories, explore fresh ideas
            and share your thoughts with the world.
          </p>

          <div className="bs-hero-actions">
            <a href="#latest" className="bs-primary-btn">
              Explore Stories
              <BookOpen size={18} />
            </a>

            {!loading && (
              user ? (
                <button
                  className="bs-secondary-btn"
                  onClick={() => navigate("/create-blog")}
                >
                  <PenSquare size={18} />
                  Write a Blog
                </button>
              ) : (
                <Link
                  to="/register"
                  className="bs-secondary-btn"
                >
                  Start Writing
                  <PenSquare size={18} />
                </Link>
              )
            )}
          </div>

          <div className="bs-api-status">
            <span className="bs-status-dot"></span>
            API: {apiStatus}
          </div>
        </div>

        <div className="bs-hero-visual">
          <div className="bs-visual-card">
            <BookOpen size={48} />
            <h3>Every Story Matters.</h3>
            <p>Read. Write. Connect.</p>
          </div>
        </div>
      </section>

      {/* Latest Blogs */}
      <section className="bs-latest" id="latest">

        <div className="bs-section-heading">
          <div>
            <span className="bs-eyebrow">
              DISCOVER SOMETHING NEW
            </span>

            <h2>Latest Stories<span>.</span></h2>

            <p>
              Explore the latest stories from our community.
            </p>
          </div>
        </div>

        {/* Search */}
        <form className="bs-search" onSubmit={handleSearch}>
          <Search size={20} />

          <input
            type="text"
            placeholder="Search blogs, topics and ideas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="submit">Search</button>
        </form>

        {search.trim() && (
          <div className="bs-search-info">
            Searching for: <strong>{search.trim()}</strong>

            <button
              type="button"
              onClick={handleClearSearch}
            >
              Clear Search
            </button>
          </div>
        )}

        {/* Blog List */}
        {blogsLoading ? (
          <div className="bs-message">
            Loading stories...
          </div>
        ) : error ? (
          <div className="bs-message bs-error">
            {error}

            <button
              onClick={() => fetchBlogs(search.trim(), currentPage)}
            >
              Try Again
            </button>
          </div>
        ) : blogs.length === 0 ? (
          <div className="bs-empty">
            <BookOpen size={42} />

            <h3>No stories found</h3>

            <p>
              {search
                ? "Try searching with another keyword."
                : "Be the first to share a story with the community."}
            </p>
          </div>
        ) : (
          <>
            <div className="bs-blog-grid">
              {blogs.map((blog) => {
                const currentUserId = user?._id || user?.id;

                const blogAuthorId =
                  blog.author?._id ||
                  blog.author?.id ||
                  blog.author;

                const isOwner =
                  currentUserId &&
                  blogAuthorId &&
                  String(currentUserId) === String(blogAuthorId);

                return (
                  <article className="bs-blog-card" key={blog._id}>

                    <div className="bs-blog-image">
                      {blog.coverImage ? (
                        <img
                          src={getImageUrl(blog.coverImage)}
                          alt={blog.title}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <BookOpen size={42} />
                      )}
                    </div>

                    <div className="bs-blog-content">

                      <div className="bs-blog-tags">
                        {(blog.tags || []).slice(0, 3).map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>

                      <h3>{blog.title}</h3>

                      <p>
                        {blog.excerpt ||
                          (blog.content || "").slice(0, 160) + "..."}
                      </p>

                      <Link
                        to={`/blog/${blog._id}`}
                        className="bs-read-more"
                      >
                        Read Full Story →
                      </Link>

                      <div className="bs-blog-meta">
                        <span>
                          {blog.author?.name || "Anonymous"}
                        </span>

                        <span>
                          <Clock size={14} />
                          {formatDate(blog.createdAt)}
                        </span>
                      </div>

                      {isOwner && (
                        <div className="bs-blog-actions">

                          <button
                            className="bs-edit-btn"
                            onClick={() =>
                              navigate(`/edit-blog/${blog._id}`)
                            }
                          >
                            <Pencil size={16} />
                            Edit Blog
                          </button>

                          <button
                            className="bs-delete-btn"
                            onClick={() => handleDeleteBlog(blog._id)}
                            disabled={deletingBlogId === blog._id}
                          >
                            <Trash2 size={16} />

                            {deletingBlogId === blog._id
                              ? "Deleting..."
                              : "Delete Blog"}
                          </button>

                        </div>
                      )}

                    </div>
                  </article>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bs-pagination">

                <button
                  type="button"
                  className="bs-page-btn"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1 || blogsLoading}
                >
                  <ChevronLeft size={18} />
                  Previous
                </button>

                <div className="bs-page-numbers">
                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((page) => (
                    <button
                      type="button"
                      key={page}
                      className={`bs-page-number ${
                        currentPage === page ? "active" : ""
                      }`}
                      onClick={() => handlePageChange(page)}
                      disabled={blogsLoading}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="bs-page-btn"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={
                    currentPage === totalPages || blogsLoading
                  }
                >
                  Next
                  <ChevronRight size={18} />
                </button>

              </div>
            )}

            <p className="bs-pagination-info">
              Showing {blogs.length} of {totalBlogs} stories
              {" "}— Page {currentPage} of {totalPages}
            </p>
          </>
        )}
      </section>

      {/* Footer */}
      <footer className="bs-footer">
        <Link to="/" className="bs-brand">
          Blog<span>Sphere</span>.
        </Link>

        <p>© 2026 BlogSphere. All rights reserved.</p>
        <p>Built with React, Node.js and MongoDB.</p>
      </footer>

    </div>
  );
}

export default Home;
