# Todo Application

A full-stack todo application with user authentication, category management, and todo tracking.

## Features

- User authentication (register/login)
- Todo management (create, read, update, delete)
- Category management
- Priority levels for todos
- Due date tracking
- User profile management

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MySQL
- Authentication: JWT (JSON Web Tokens)

## Prerequisites

- Node.js
- MySQL
- npm or yarn

## Setup Instructions

1. Clone the repository:
```bash
git clone <your-repository-url>
cd todo-api-upload
```

2. Install dependencies:
```bash
cd backend
npm install
```

3. Set up the database:
- Create a MySQL database named `todo_db`
- Run the SQL commands in `backend/setup.sql` to create the necessary tables

4. Configure environment variables:
- Create a `.env` file in the `backend` directory with the following content:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=todo_db
JWT_SECRET=your-secret-key
PORT=3000
```

5. Start the backend server:
```bash
cd backend
node app.js
```

6. Open the frontend:
- Use Live Server or any static file server to serve the frontend files
- Open `frontend/login.html` in your browser

## API Endpoints

### Authentication
- POST `/auth/register` - Register a new user
- POST `/auth/login` - Login user

### Todos
- GET `/todos` - Get all todos
- POST `/todos` - Create a new todo
- PUT `/todos/:id` - Update a todo
- DELETE `/todos/:id` - Delete a todo

### Categories
- GET `/categories` - Get all categories
- POST `/categories` - Create a new category
- PUT `/categories/:id` - Update a category
- DELETE `/categories/:id` - Delete a category

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details. 