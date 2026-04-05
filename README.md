# 📌 LocalBoard — Community Event Notice Board

A full-stack web app for posting and discovering local events, built with **Node.js + Express + MongoDB**.

---

## 🗂️ Project Structure

```
noticeboard/
├── backend/
│   ├── models/
│   │   ├── User.js         # User schema (auth)
│   │   └── Event.js        # Event schema
│   ├── routes/
│   │   ├── auth.js         # Register, Login, Me
│   │   └── events.js       # CRUD + search/filter
│   ├── middleware/
│   │   └── auth.js         # JWT protect middleware
│   ├── server.js           # Express app entry point
│   ├── .env.example        # Environment variables template
│   └── package.json
├── frontend/
│   └── public/
│       └── index.html      # Single-page frontend
└── README.md
```

---

## ⚙️ Setup

### Prerequisites
- Node.js v16+
- MongoDB (local or [MongoDB Atlas](https://cloud.mongodb.com))

### 1. Install dependencies
```bash
cd backend
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/noticeboard
JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRE=7d
```

### 3. Run the app
```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

Visit **http://localhost:5000**

---

## 🚀 Features

| Feature | Details |
|---------|---------|
| 🔐 Auth | JWT-based register/login, protected routes |
| 📅 Events | Create, edit, delete (owner only) |
| 🏷️ Categories | 9 categories with colour-coding |
| 🔍 Search | Full-text search (title, description, tags, city) |
| 🎛️ Filters | Category, city, status, free/paid |
| 📄 Pagination | 9 events per page |
| 📱 Responsive | Works on mobile, tablet, desktop |

---

## 📡 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Current user (🔒) |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | List events (supports ?search, ?category, ?city, ?status, ?isFree, ?page) |
| GET | `/api/events/:id` | Get single event |
| POST | `/api/events` | Create event (🔒) |
| PUT | `/api/events/:id` | Update event (🔒 owner) |
| DELETE | `/api/events/:id` | Delete event (🔒 owner) |
| GET | `/api/events/user/my-events` | Current user's events (🔒) |

---

## 🌱 Using MongoDB Atlas (Cloud)

1. Create free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Get connection string from "Connect > Drivers"
3. Set in `.env`:
   ```
   MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/noticeboard?retryWrites=true&w=majority
   ```

---

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js, Mongoose
- **Database**: MongoDB
- **Auth**: JWT + bcryptjs
- **Frontend**: Vanilla HTML/CSS/JS (no framework needed)
- **Fonts**: Fraunces + DM Sans
