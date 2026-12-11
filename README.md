# Real-Time Team Chat Application

Hi! This is my submission for the full-stack developer technical task. It is a real-time chat web application built with **Node.js, Express, MongoDB, Socket.IO, React, TypeScript, and Tailwind CSS**.

Users can register and log in, send and receive messages live via WebSockets, see join notifications, view saved chat history from MongoDB, and track total registered users and messages in real time.

---

## What I Built

### Backend
- **Authentication & Authorization**: User registration and login using `bcryptjs` password hashing and JWT (`jsonwebtoken`), with role-based checks (`user` and `admin`).
- **User CRUD API**: Endpoints to create, view, update (self or admin), and delete (admin only) users.
- **Socket.IO Integration**: Authenticated socket connections that emit and listen for `user_join` and `receive_message` events.
- **MongoDB Persistence**: Saves users and chat messages in MongoDB using Mongoose and returns live counts for total users and total chats.

### Frontend
- **Live Chat UI**: Listens for incoming `receive_message` and `user_join` events and updates the message feed and counters immediately without refreshing.
- **Chat Layout**: Clean message feed distinguishing system notifications, incoming messages, and sent messages, paired with a bottom message input bar.

---

## Tech Stack

- **Backend**: Node.js, Express, TypeScript, MongoDB (Mongoose), Socket.IO, JWT, bcryptjs
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Socket.IO Client, Axios, Lucide Icons

---

## How to Run Locally

### Prerequisites
- Node.js (v18 or higher)
- MongoDB running locally or a MongoDB Atlas connection string

### 1. Clone the Repository
```bash
git clone <your-github-repo-url>
cd realtime-chat-app
```

### 2. Setup & Run the Backend
```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env` and add your MongoDB URI and JWT secret:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/realtime_chat
JWT_SECRET=your_secret_key_here
CLIENT_URL=http://localhost:5173
```

Start the backend server:
```bash
npm run dev
```
The backend will run on `http://localhost:5000`.

### 3. Setup & Run the Frontend
Open a second terminal from the root folder:
```bash
cd frontend
npm install
cp .env.example .env
```

Make sure `frontend/.env` points to your backend:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Start the frontend:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## How to Test Two Users Chatting
1. Open `http://localhost:5173` in your main browser window and register/log in as **User 1**.
2. Open a **private/incognito window** (or another browser) at `http://localhost:5173` and register/log in as **User 2**.
3. Send messages from both windows—you will see join alerts, live messages, and updated **Total Users** and **Total Chats** counts in real time. Refreshing the page reloads previous messages from MongoDB.

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create a new user account |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT token |
| `GET` | `/api/users` | Protected | Fetch all users and total user count |
| `GET` | `/api/users/:id` | Protected | Fetch a single user by ID |
| `PUT` | `/api/users/:id` | Owner or Admin | Update user profile details |
| `DELETE` | `/api/users/:id` | Admin only | Delete a user |
| `GET` | `/api/chats` | Protected | Fetch saved chat messages and total counts |

---

