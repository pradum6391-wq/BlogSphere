# BlogSphere – Full Stack Blogging Platform

BlogSphere is a full-stack blogging platform where users can create, publish, edit, delete, and explore blog posts. It provides secure authentication, profile management, image uploads, likes, comments, search, and pagination.

The project is built using React.js, Node.js, Express.js, and MongoDB.

## 🚀 Features

### Authentication & Security
- User Registration and Login
- JWT-based Authentication
- Access Token and Refresh Token
- Secure HTTP-only Refresh Token Cookie
- Password Hashing
- Protected Routes
- Secure Logout

### Blog Management
- Create New Blog Posts
- Edit Existing Blogs
- Delete Blog Posts
- Upload Blog Cover Images
- View Full Blog Details
- My Blogs Dashboard

### User Profile
- View User Profile
- Update Name and Bio
- Upload Profile Picture from Device
- Image Preview Before Upload
- View Published Blogs

### Engagement
- Like and Unlike Blog Posts
- Add Comments
- Delete Own Comments

### Search & Navigation
- Search Blogs
- Server-side Pagination
- Responsive User Interface
- Browse Published Stories

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- React Router DOM
- Axios
- Lucide React
- Vite

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Multer
- Cookie Parser
- CORS
- dotenv

## 📁 Project Structure

```text
BlogSphere/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── blogController.js
│   │   │
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   └── uploadMiddleware.js
│   │   │
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   └── Blog.js
│   │   │
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   └── blogRoutes.js
│   │   │
│   │   └── server.js
│   │
│   ├── uploads/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── public/
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/pradum6391-wq/BlogSphere.git
```

```bash
cd BlogSphere
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

Add the following environment variables:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_access_token_secret

JWT_REFRESH_SECRET=your_refresh_token_secret

CLIENT_URL=http://localhost:5173

NODE_ENV=development
```

Replace the placeholder values with your own configuration. Never commit your actual `.env` file.

Start the backend server:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder.

Add:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## 🔗 API Endpoints

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register User |
| POST | `/api/auth/login` | User Login |
| POST | `/api/auth/refresh` | Refresh Access Token |
| GET | `/api/auth/me` | Get Current User |
| PUT | `/api/auth/profile` | Update User Profile |
| POST | `/api/auth/logout` | User Logout |

### Blog APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/blogs` | Get All Blogs |
| GET | `/api/blogs/my-blogs` | Get User's Blogs |
| GET | `/api/blogs/:id` | Get Blog Details |
| POST | `/api/blogs` | Create Blog |
| PUT | `/api/blogs/:id` | Update Blog |
| DELETE | `/api/blogs/:id` | Delete Blog |
| POST | `/api/blogs/:id/like` | Like / Unlike Blog |
| POST | `/api/blogs/:id/comments` | Add Comment |
| DELETE | `/api/blogs/:id/comments/:commentId` | Delete Comment |

**Note:** Protected endpoints require authentication. Blog creation and profile image upload use multipart form data where applicable.

## 🖼️ Image Upload

BlogSphere supports image uploads using Multer.

- Blog cover image upload
- User profile picture upload
- Image preview before saving
- Supported formats: JPG, JPEG, PNG, WEBP, GIF
- Maximum image size: 5MB

Uploaded images are stored in the backend `uploads` directory and served through the `/uploads` route.

## 🔐 Security

- Passwords are hashed before database storage.
- JWT access tokens protect private routes.
- Refresh tokens are stored as HTTP-only cookies.
- Refresh token hashes are stored in the database.
- User authorization prevents unauthorized blog modifications.
- Environment variables protect sensitive configuration.

## 📱 Responsive Design

BlogSphere provides a responsive interface for desktop, tablet, and mobile devices.

## 🧪 Testing

The following functionalities were tested:

- User Registration and Login
- Authentication and Token Refresh
- Blog CRUD Operations
- Blog Image Upload
- Profile Update and Photo Upload
- Like and Unlike Functionality
- Comment Creation and Deletion
- Search and Pagination
- My Blogs
- Logout and Protected Routes

## 🔮 Future Improvements

- Forgot Password and Reset Password
- Email Verification
- Categories and Tags
- Admin Dashboard
- Rich Text Blog Editor
- Cloud Image Storage
- Social Sharing
- Deployment and Production Optimization

## 👨‍💻 Developer

**Pradum Maurya**

- GitHub: https://github.com/pradum6391-wq
- LinkedIn: https://linkedin.com/in/pradum-maurya-902a0b379

## 📄 License

This project is developed for educational and portfolio purposes.

---

**BlogSphere – Share Your Stories with the World!**