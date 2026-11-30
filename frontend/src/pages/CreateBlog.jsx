
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ImagePlus, X, ArrowLeft, Send } from "lucide-react";
import api from "../services/api";
import "./CreateBlog.css";

function CreateBlog() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    content: "",
    tags: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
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
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(null);
    setPreview("");

    const input = document.getElementById("coverImage");

    if (input) input.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.title.trim() || !formData.content.trim()) {
      setError("Title and content are required.");
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();

      data.append("title", formData.title.trim());
      data.append("excerpt", formData.excerpt.trim());
      data.append("content", formData.content.trim());

      const tagsArray = formData.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

      data.append("tags", JSON.stringify(tagsArray));

      if (image) {
        data.append("coverImage", image);
      }

      const response = await api.post("/blogs", data);

      if (response.data.success) {
        setSuccess("Your blog has been published successfully!");

        setTimeout(() => {
          navigate("/");
        }, 1000);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to publish blog. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-blog-page">
      <div className="create-blog-container">

        <Link to="/" className="back-home-link">
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="create-blog-heading">
          <span className="create-blog-label">BLOGSPHERE EDITOR</span>
          <h1>Create Your Blog</h1>
          <p>Share your thoughts, stories and ideas with the world.</p>
        </div>

        <form className="create-blog-form" onSubmit={handleSubmit}>

          <div className="form-group">
            <label htmlFor="title">Blog Title *</label>

            <input
              type="text"
              id="title"
              name="title"
              placeholder="Enter your blog title"
              value={formData.title}
              onChange={handleChange}
              maxLength={150}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="excerpt">Short Description</label>

            <textarea
              id="excerpt"
              name="excerpt"
              placeholder="Write a short description..."
              value={formData.excerpt}
              onChange={handleChange}
              maxLength={300}
              rows={3}
            />
          </div>

          <div className="form-group">
            <label>Cover Image</label>

            {!preview ? (
              <label
                htmlFor="coverImage"
                className="image-upload-box"
              >
                <div className="upload-icon">
                  <ImagePlus size={34} />
                </div>

                <h3>Choose an image from your device</h3>

                <p>
                  Click here to browse your files
                </p>

                <span>JPG, PNG, WEBP or GIF · Maximum 5 MB</span>

                <input
                  type="file"
                  id="coverImage"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageChange}
                  hidden
                />
              </label>
            ) : (
              <div className="image-preview-container">
                <img
                  src={preview}
                  alt="Selected cover preview"
                  className="image-preview"
                />

                <button
                  type="button"
                  className="remove-image-button"
                  onClick={removeImage}
                  aria-label="Remove selected image"
                >
                  <X size={20} />
                </button>

                <p className="selected-image-name">
                  {image?.name}
                </p>
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="content">Blog Content *</label>

            <textarea
              id="content"
              name="content"
              placeholder="Write your complete blog here..."
              value={formData.content}
              onChange={handleChange}
              rows={12}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="tags">Tags</label>

            <input
              type="text"
              id="tags"
              name="tags"
              placeholder="React, JavaScript, Technology"
              value={formData.tags}
              onChange={handleChange}
            />

            <small>Separate multiple tags using commas.</small>
          </div>

          {error && (
            <div className="form-message error-message">
              {error}
            </div>
          )}

          {success && (
            <div className="form-message success-message">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="publish-blog-button"
            disabled={loading}
          >
            {loading ? (
              "Publishing..."
            ) : (
              <>
                <Send size={18} />
                Publish Blog
              </>
            )}
          </button>

        </form>
      </div>
    </div>
  );
}

export default CreateBlog;
