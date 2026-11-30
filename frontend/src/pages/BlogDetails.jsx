
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  User,
  Tag,
  Heart,
  MessageCircle,
  Trash2,
  Send,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import "./BlogDetails.css";

const getImageUrl = (imagePath) => {
  if (!imagePath) return "";

  if (imagePath.startsWith("http")) return imagePath;

  const backendURL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
  ).replace(/\/api\/?$/, "");

  return `${backendURL}${imagePath}`;
};

function BlogDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [liking, setLiking] = useState(false);

  const [commentText, setCommentText] = useState("");
  const [commenting, setCommenting] = useState(false);
  const [deletingComment, setDeletingComment] = useState(null);

  const currentUserId = user?._id || user?.id;

  const likedByUser = (likes = []) => {
    return likes.some((like) => {
      const likeId = like?._id || like;
      return String(likeId) === String(currentUserId);
    });
  };

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/blogs/${id}`);

        setBlog(response.data.blog || response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load this blog."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  const handleLike = async () => {
    if (!user) {
      alert("Please login to like this blog.");
      return;
    }

    if (liking) return;

    try {
      setLiking(true);

      const response = await api.post(`/blogs/${id}/like`);

      setBlog((previousBlog) => ({
        ...previousBlog,
        likes: response.data.liked
          ? [...(previousBlog.likes || []), currentUserId]
          : (previousBlog.likes || []).filter((like) => {
              const likeId = like?._id || like;
              return String(likeId) !== String(currentUserId);
            }),
      }));
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update like. Please try again."
      );
    } finally {
      setLiking(false);
    }
  };

  // ADD COMMENT
  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!user) {
      alert("Please login to comment.");
      return;
    }

    if (!commentText.trim()) {
      alert("Please enter a comment.");
      return;
    }

    try {
      setCommenting(true);

      const response = await api.post(`/blogs/${id}/comments`, {
        text: commentText.trim(),
      });

      setBlog((previousBlog) => ({
        ...previousBlog,
        comments: [
          ...(previousBlog.comments || []),
          response.data.comment,
        ],
      }));

      setCommentText("");
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to add comment. Please try again."
      );
    } finally {
      setCommenting(false);
    }
  };

  // DELETE COMMENT
  const handleDeleteComment = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      setDeletingComment(commentId);

      await api.delete(
        `/blogs/${id}/comments/${commentId}`
      );

      setBlog((previousBlog) => ({
        ...previousBlog,
        comments: (previousBlog.comments || []).filter(
          (comment) => comment._id !== commentId
        ),
      }));
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to delete comment."
      );
    } finally {
      setDeletingComment(null);
    }
  };

  if (loading) {
    return <div className="bd-message">Loading blog...</div>;
  }

  if (error || !blog) {
    return (
      <div className="bd-message">
        <h2>Blog Not Found</h2>
        <p>{error || "This blog does not exist."}</p>
        <Link to="/" className="bd-back-btn">
          <ArrowLeft size={17} /> Back to Home
        </Link>
      </div>
    );
  }

  const authorName = blog.author?.name || "Unknown Author";

  const publishedDate = blog.createdAt
    ? new Date(blog.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date unavailable";

  const likesCount = blog.likes?.length || 0;
  const isLiked = likedByUser(blog.likes || []);
  const comments = blog.comments || [];

  return (
    <div className="bd-page">
      <header className="bd-navbar">
        <Link to="/" className="bd-logo">
          Blog<span>Sphere</span>
        </Link>

        <Link to="/" className="bd-back-btn">
          <ArrowLeft size={17} /> Back to Home
        </Link>
      </header>

      <main className="bd-container">
        <article className="bd-article">
          <div className="bd-meta">
            <span><User size={16} /> {authorName}</span>
            <span><Calendar size={16} /> {publishedDate}</span>
          </div>

          <h1>{blog.title}</h1>

          {blog.excerpt && (
            <p className="bd-excerpt">{blog.excerpt}</p>
          )}

          {blog.coverImage && (
            <img
              src={getImageUrl(blog.coverImage)}
              alt={blog.title}
              className="bd-cover-image"
            />
          )}

          <div className="bd-content">
            {blog.content}
          </div>

          {/* LIKE BUTTON */}
          <div className="bd-like-section">
            <button
              type="button"
              className={`bd-like-btn ${isLiked ? "liked" : ""}`}
              onClick={handleLike}
              disabled={liking}
              aria-label={isLiked ? "Unlike blog" : "Like blog"}
            >
              <Heart
                size={21}
                fill={isLiked ? "currentColor" : "none"}
              />

              {liking
                ? "Please wait..."
                : isLiked
                  ? "Liked"
                  : "Like"}
            </button>

            <span className="bd-like-count">
              {likesCount} {likesCount === 1 ? "Like" : "Likes"}
            </span>
          </div>

          {/* TAGS */}
          {blog.tags?.length > 0 && (
            <div className="bd-tags">
              <h3><Tag size={17} /> Tags</h3>

              <div className="bd-tag-list">
                {blog.tags.map((tag, index) => (
                  <span key={index}>{tag}</span>
                ))}
              </div>
            </div>
          )}

          {/* COMMENTS SECTION */}
          <section className="bd-comments">
            <div className="bd-comments-heading">
              <h2>
                <MessageCircle size={22} />
                Comments ({comments.length})
              </h2>
            </div>

            <form
              className="bd-comment-form"
              onSubmit={handleAddComment}
            >
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  user
                    ? "Write your comment..."
                    : "Login to write a comment..."
                }
                maxLength={1000}
                rows={4}
                disabled={!user || commenting}
              />

              <div className="bd-comment-form-bottom">
                <span>{commentText.length}/1000</span>

                <button
                  type="submit"
                  disabled={!user || commenting || !commentText.trim()}
                >
                  <Send size={16} />
                  {commenting ? "Posting..." : "Post Comment"}
                </button>
              </div>

              {!user && (
                <p className="bd-login-note">
                  Please <Link to="/login">login</Link> to post a comment.
                </p>
              )}
            </form>

            {/* COMMENT LIST */}
            <div className="bd-comment-list">
              {comments.length === 0 ? (
                <div className="bd-no-comments">
                  <MessageCircle size={30} />
                  <p>No comments yet. Be the first to comment!</p>
                </div>
              ) : (
                comments.map((comment) => {
                  const commentUserId =
                    comment.user?._id || comment.user;

                  const isOwner =
                    user &&
                    String(commentUserId) === String(currentUserId);

                  const commentDate = comment.createdAt
                    ? new Date(comment.createdAt).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }
                      )
                    : "Just now";

                  return (
                    <div
                      className="bd-comment-card"
                      key={comment._id}
                    >
                      <div className="bd-comment-avatar">
                        {(comment.user?.name || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="bd-comment-body">
                        <div className="bd-comment-top">
                          <div>
                            <h4>
                              {comment.user?.name || "Unknown User"}
                            </h4>
                            <span>{commentDate}</span>
                          </div>

                          {isOwner && (
                            <button
                              type="button"
                              className="bd-delete-comment"
                              onClick={() =>
                                handleDeleteComment(comment._id)
                              }
                              disabled={
                                deletingComment === comment._id
                              }
                              title="Delete comment"
                            >
                              <Trash2 size={17} />
                              {deletingComment === comment._id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          )}
                        </div>

                        <p>{comment.text}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <div className="bd-bottom">
            <Link to="/" className="bd-back-btn">
              <ArrowLeft size={17} /> Back to Blogs
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}

export default BlogDetails;
