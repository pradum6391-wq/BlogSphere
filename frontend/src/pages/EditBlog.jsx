
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, ImagePlus, Save, X } from "lucide-react";

import api from "../services/api";
import "./EditBlog.css";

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

function EditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    tags: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/blogs/${id}`);

        const blog = response.data.blog || response.data;

        setForm({
          title: blog.title || "",
          excerpt: blog.excerpt || "",
          content: blog.content || "",
          tags: Array.isArray(blog.tags)
            ? blog.tags.join(", ")
            : "",
        });

        setPreview(getImageUrl(blog.coverImage));
      } catch (err) {
        console.error("Fetch Blog Error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load this blog. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Only JPG, PNG, WEBP and GIF images are allowed.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setImage(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const handleRemoveImage = () => {
    setImage(null);
    setPreview("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const formData = new FormData();

      formData.append("title", form.title.trim());
      formData.append("excerpt", form.excerpt.trim());
      formData.append("content", form.content);
      formData.append(
        "tags",
        JSON.stringify(
          form.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        )
      );

      if (image) {
        formData.append("coverImage", image);
      }

      await api.put(`/blogs/${id}`, formData);

      setSuccess("Blog updated successfully!");

      setTimeout(() => {
        navigate("/");
      }, 1000);
    } catch (err) {
      console.error("Update Blog Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update blog. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="eb-page">
        <div className="eb-message">Loading blog details...</div>
      </div>
    );
  }

  if (error && !form.title && !form.content) {
    return (
      <div className="eb-page">
        <div className="eb-message eb-error">
          {error}
          <Link to="/">Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="eb-page">
      <header className="eb-navbar">
        <Link to="/" className="eb-brand">
          Blog<span>Sphere</span>.
        </Link>

        <Link to="/" className="eb-back-link">
          <ArrowLeft size={17} />
          Back to Home
        </Link>
      </header>

      <main className="eb-container">
        <div className="eb-heading">
          <span className="eb-eyebrow">UPDATE YOUR STORY</span>
          <h1>Edit <span>Blog.</span></h1>
          <p>Make changes to your story and share the latest version.</p>
        </div>

        <form className="eb-form" onSubmit={handleSubmit}>
          {error && <div className="eb-alert eb-error">{error}</div>}
          {success && (
            <div className="eb-alert eb-success">{success}</div>
          )}

          <div className="eb-field">
            <label htmlFor="title">Blog Title *</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="Enter your blog title"
              value={form.title}
              onChange={handleChange}
              maxLength={150}
              required
            />
          </div>

          <div className="eb-field">
            <label htmlFor="excerpt">Short Description</label>
            <textarea
              id="excerpt"
              name="excerpt"
              placeholder="Write a short description..."
              value={form.excerpt}
              onChange={handleChange}
              maxLength={300}
              rows={3}
            />
          </div>

          <div className="eb-field">
            <label htmlFor="content">Blog Content *</label>
            <textarea
              id="content"
              name="content"
              placeholder="Write your blog content here..."
              value={form.content}
              onChange={handleChange}
              rows={12}
              required
            />
          </div>

          <div className="eb-field">
            <label htmlFor="tags">Tags</label>
            <input
              id="tags"
              name="tags"
              type="text"
              placeholder="React, JavaScript, Technology"
              value={form.tags}
              onChange={handleChange}
            />
            <small>Separate multiple tags with commas.</small>
          </div>

          <div className="eb-field">
            <label>Cover Image</label>

            {preview ? (
              <div className="eb-image-preview">
                <img src={preview} alt="Blog cover preview" />

                <button
                  type="button"
                  className="eb-remove-image"
                  onClick={handleRemoveImage}
                  title="Remove cover image"
                >
                  <X size={18} />
                  Remove Image
                </button>
              </div>
            ) : (
              <label className="eb-upload-box">
                <ImagePlus size={34} />
                <strong>Choose a cover image</strong>
                <span>JPG, PNG, WEBP or GIF · Maximum 5MB</span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageChange}
                />
              </label>
            )}

            {preview && (
              <label className="eb-change-image">
                <ImagePlus size={17} />
                Choose another image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageChange}
                />
              </label>
            )}
          </div>

          <div className="eb-actions">
            <button
              type="button"
              className="eb-cancel-btn"
              onClick={() => navigate("/")}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="eb-submit-btn"
              disabled={saving}
            >
              <Save size={18} />
              {saving ? "Updating..." : "Update Blog"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default EditBlog;
