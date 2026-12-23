# 📚 BookNest – Library Management System

BookNest is a full-stack library management application designed to simplify book inventory, member management, lending operations and library administration through a modern, responsive dashboard.

## 🌐 Live Demo

- **Live Application:** https://booknest-green-eta.vercel.app
- **GitHub Repository:** https://github.com/tharuntharun2250-ship-it/Booknest

## ✨ Features

### Manager Authentication
- Manager registration and login
- JWT-based authentication
- Password hashing using bcrypt
- Protected application routes
- Session restoration after page refresh
- Individual manager workspaces

### Interactive Dashboard
- Total book titles and copies
- Available book copies
- Registered members
- Currently issued books
- Returned and overdue books
- Recent lending activity
- Quick navigation and actions

### Book Management
- Add, edit and delete books
- Search library books
- Manage book titles, authors and ISBN numbers
- Organize books by category and publisher
- Track total and available copies

### Member Management
- Register library members
- Manage member contact information
- Search and manage member records

### Issue and Return
- Search and select available books
- Record borrower information
- Set book return deadlines
- Track issued and returned books
- Identify overdue books
- Manage book availability

### Reports
- Library inventory summaries
- Lending activity overview
- Issued and returned book statistics
- Overdue book tracking

### Settings
- Manager profile information
- Account session information
- Secure logout

## 🛠️ Technologies Used

| Technology | Purpose |
|------------|---------|
| React.js | Frontend development |
| Vite | Frontend build tool |
| CSS3 | Responsive user interface |
| Lucide React | Icons |
| Axios | HTTP requests |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Git & GitHub | Version control |
| Vercel | Frontend deployment |
| Render | Backend deployment |

## 🏗️ System Architecture

Frontend (React + Vite)
        ↓
REST API (Node.js + Express.js)
        ↓
MongoDB Database

The frontend communicates with the backend using Axios.
The backend handles authentication, business logic and
database operations.

## 📁 Project Structure

BookNest/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── Auth.jsx
│   │   ├── Auth.css
│   │   ├── Books.jsx
│   │   ├── Members.jsx
│   │   ├── IssueReturn.jsx
│   │   ├── Reports.jsx
│   │   └── api.js
│   └── package.json
├── server/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── package.json
├── .gitignore
└── README.md

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB or MongoDB Atlas
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/tharuntharun2250-ship-it/Booknest.git
cd Booknest
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal.

```bash
cd client
npm install
```

Create a `.env` file inside the client folder.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## 🔐 Authentication and Security

- JWT-based user authentication
- Password hashing with bcrypt
- Authentication middleware
- Manager-specific database records
- Environment variables for sensitive credentials
- CORS configuration

Never commit database credentials, JWT secrets
or private environment variables to GitHub.

## ☁️ Deployment

| Component | Platform |
|-----------|----------|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Source Code | GitHub |

## 📸 Screenshots

Application screenshots will be added to showcase:

- Login and registration
- Library dashboard
- Book management
- Member management
- Issue and return
- Reports

## 🔮 Future Enhancements

- Barcode and QR code scanning
- Automated overdue reminders
- Fine calculation
- PDF and Excel report exports
- Advanced analytics
- Password recovery
- Role-based access control
- Book reservation system

## 🎯 Learning Outcomes

This project provided practical experience in:

- Full-stack web development
- REST API integration
- Database design and management
- CRUD operations
- User authentication
- Responsive UI development
- Git and GitHub version control
- Cloud deployment
- Production debugging

## 👨‍💻 Developer

**Tharun P.**

B.Sc. Computer Science Graduate

Aspiring Full-Stack Developer

GitHub: https://github.com/tharuntharun2250-ship-it

---

Built with React, Node.js, Express.js and MongoDB.
