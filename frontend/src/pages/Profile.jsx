
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Mail,
  FileText,
  Calendar,
  Edit,
  Save,
  X,
  BookOpen,
  Camera,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Profile.css";

const getImageUrl = (imagePath) => {
  if (!imagePath) return "";

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  const baseURL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

  return `${baseURL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};

function Profile() {
  const { user, updateProfile } = useAuth();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");

  const [blogs, setBlogs] = useState([]);
  const [blogsLoading, setBlogsLoading] = useState(true);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await api.get("/blogs/my-blogs?limit=50");
        setBlogs(response.data.blogs || []);
      } catch (err) {
        console.error("Profile Blogs Error:", err);
      } finally {
        setBlogsLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // Preview URL cleanup
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG, WEBP and GIF images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setMessage("");
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const formData = new FormData();

      formData.append("name", name);
      formData.append("bio", bio);

      if (selectedFile) {
        formData.append("avatar", selectedFile);
      }

      const response = await updateProfile(formData);

      setName(response.user.name);
      setBio(response.user.bio || "");
      setSelectedFile(null);
      setPreview("");

      setEditing(false);
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setName(user?.name || "");
    setBio(user?.bio || "");
    setSelectedFile(null);
    setPreview("");
    setEditing(false);
    setError("");
    setMessage("");
  };

  const formatDate = (date) => {
    if (!date) return "Recently";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const currentAvatar = preview || getImageUrl(user?.avatar);

  return (
    <div className="profile-page">
      <nav className="profile-navbar">
        <Link to="/" className="profile-logo">
          <BookOpen size={24} />
          <span>BlogSphere</span>
        </Link>

        <Link to="/" className="profile-back">
          <ArrowLeft size={18} />
          Back to Home
        </Link>
      </nav>

      <main className="profile-container">
        <div className="profile-heading">
          <p className="profile-eyebrow">YOUR ACCOUNT</p>
          <h1>My Profile</h1>
          <p>Manage your personal information and published stories.</p>
        </div>

        <section className="profile-card">
          <div className="profile-top">
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar">
                {currentAvatar ? (
                  <img src={currentAvatar} alt="Profile" />
                ) : (
                  <span>{user?.name?.charAt(0)?.toUpperCase() || "U"}</span>
                )}
              </div>

              {editing && (
                <label className="profile-upload-btn">
                  <Camera size={17} />
                  Choose Photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleFileChange}
                    className="profile-file-input"
                  />
                </label>
              )}

              {editing && (
                <p className="profile-file-hint">
                  JPG, PNG, WEBP or GIF · Maximum 5MB
                </p>
              )}
            </div>

            <div className="profile-identity">
              <h2>{user?.name}</h2>
              <p>{user?.email}</p>
              <span className="profile-member-badge">
                BlogSphere Member
              </span>
            </div>

            {!editing && (
              <button
                className="profile-edit-btn"
                onClick={() => {
                  setEditing(true);
                  setMessage("");
                  setError("");
                }}
              >
                <Edit size={16} />
                Edit Profile
              </button>
            )}
          </div>

          {message && <div className="profile-success">{message}</div>}
          {error && <div className="profile-error">{error}</div>}

          {editing ? (
            <form className="profile-form" onSubmit={handleSave}>
              <div className="profile-field">
                <label>Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={60}
                />
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <input type="email" value={user?.email || ""} disabled />
              </div>

              <div className="profile-field">
                <label>About Me</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell something about yourself..."
                  rows={4}
                  maxLength={500}
                />
              </div>

              <div className="profile-form-actions">
                <button
                  type="submit"
                  className="profile-save-btn"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  <X size={17} />
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-details">
              <div className="profile-detail-item">
                <User size={19} />
                <div>
                  <span>Full Name</span>
                  <strong>{user?.name || "Not provided"}</strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <Mail size={19} />
                <div>
                  <span>Email Address</span>
                  <strong>{user?.email}</strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <FileText size={19} />
                <div>
                  <span>Published Blogs</span>
                  <strong>{blogs.length}</strong>
                </div>
              </div>

              <div className="profile-bio">
                <h3>About Me</h3>
                <p>{user?.bio || "No bio added yet. Tell readers something about yourself."}</p>
              </div>
            </div>
          )}
        </section>

        <section className="profile-blogs">
          <div className="profile-section-heading">
            <div>
              <p className="profile-eyebrow">YOUR WRITING</p>
              <h2>My Published Blogs</h2>
            </div>

            <Link to="/my-blogs">View All</Link>
          </div>

          {blogsLoading ? (
            <div className="profile-empty">Loading your blogs...</div>
          ) : blogs.length === 0 ? (
            <div className="profile-empty">
              <BookOpen size={35} />
              <h3>No blogs published yet</h3>
              <p>Your published stories will appear here.</p>
              <Link to="/create-blog">Write Your First Blog</Link>
            </div>
          ) : (
            <div className="profile-blog-grid">
              {blogs.slice(0, 3).map((blog) => (
                <article className="profile-blog-card" key={blog._id}>
                  {blog.coverImage ? (
                    <img
                      src={getImageUrl(blog.coverImage)}
                      alt={blog.title}
                    />
                  ) : (
                    <div className="profile-blog-placeholder">
                      <BookOpen size={30} />
                    </div>
                  )}

                  <div className="profile-blog-content">
                    <h3>{blog.title}</h3>
                    <p>
                      {(blog.excerpt || blog.content || "").slice(0, 110)}
                      ...
                    </p>

                    <div className="profile-blog-meta">
                      <span>
                        <Calendar size={14} />
                        {formatDate(blog.createdAt)}
                      </span>

                      <Link to={`/blog/${blog._id}`}>
                        Read Story
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Profile;
