# 📋 ToDo List RESTful API

This project is a simple RESTful web application using **Node.js**, **Express**, and **MySQL** to manage ToDo items with **JWT-based authentication**.

## ✨ Features

- 🔐 User registration and login
- ✅ JWT authentication middleware
- 📌 CRUD operations on ToDo items
- 🗂️ Categorization of ToDos
- 💾 Persistent storage with MySQL

## ⚙️ Technologies Used

- Node.js
- Express.js
- MySQL
- bcrypt (for password hashing)
- jsonwebtoken (JWT)
- dotenv

## 📁 Project Structure

todo-api-upload/
├── app.js
├── .env.example
├── routes/
│ ├── auth.js
│ └── todos.js
├── models/
│ ├── userModel.js
│ ├── todoModel.js
│ └── db.js
├── middleware/
│ └── authMiddleware.js
└── package.json

## 📌 API Endpoints

### Auth
- `POST /auth/register` – Register new user
- `POST /auth/login` – Login and receive JWT token

### Todos (Requires JWT token)
- `GET /todos` – Get all ToDos of the logged-in user
- `POST /todos` – Add a new ToDo
- `PUT /todos/:id` – Update a ToDo
- `DELETE /todos/:id` – Delete a ToDo

## 🚀 Setup Instructions

### 1. MySQL Database Setup

Create a database named `todo_db` and run the following SQL:

```sql
CREATE DATABASE todo_db;
USE todo_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL
);

CREATE TABLE todos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT false,
  user_id INT,
  category_id INT,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

### 2. Configure `.env`
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password
DB_NAME=todo_db
JWT_SECRET=supersecretkey
PORT=3000

### 3. Install Dependencies
npm install

### 4. Run the App
node app.js
Should see:
Server running on port 3000

## 🔐 Example Usage (cURL)
# Register
curl -X POST http://localhost:3000/auth/register \
-H "Content-Type: application/json" \
-d '{"username":"testuser","password":"12345678"}'

# Login
curl -X POST http://localhost:3000/auth/login \
-H "Content-Type: application/json" \
-d '{"username":"testuser","password":"12345678"}'

## 🛠️ Troubleshooting

- `ER_ACCESS_DENIED_ERROR`: Check your `.env` DB_USER / DB_PASSWORD
- `Forbidden`: Ensure you pass a valid JWT in the `Authorization` header
- `MySQL connection error`: Confirm MySQL server is running (`brew services start mysql`)

## ✅ Assignment Requirements

✔ RESTful API with Node.js + Express  
✔ MySQL database with at least 3 tables (users, categories, todos)  
✔ JWT-based authentication  
✔ Supports registration, login, and CRUD operations  
✔ Data stored in MySQL  
✔ Fully functional via cURL or Postman

### Access /todos (Replace `<your_token>` with actual JWT)
👤 Author
Shosei Abe

Computer Science Student, Eszterházy Károly Catholic University
📅 Submission
This assignment was created for the Web Programming III course and submitted before the deadline of May 25.