const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const authRoutes = require('./routes/auth');
const todoRoutes = require('./routes/todos');
const categoryRoutes = require('./routes/categories');
const userRoutes = require('./routes/users');
const { authenticateToken } = require('./middleware/authMiddleware');

dotenv.config();
const app = express();

// Middleware
app.use(express.json());

// CORS configuration
const cors = require('cors');
app.use(cors({
    // Reflect the request origin so the deployed frontend (same origin on
    // Vercel) and local Live Server both work.
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

// Serve static files from the frontend directory
app.use(express.static(path.join(__dirname, '../frontend')));

// API Routes
app.use('/auth', authRoutes);
app.use('/todos', authenticateToken, todoRoutes);
app.use('/categories', authenticateToken, categoryRoutes);
app.use('/users', authenticateToken, userRoutes);

// Serve frontend routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/register.html'));
});

app.get('/index', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.get('/profile', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/profile.html'));
});

app.get('/user-management', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/user-management.html'));
});

app.get('/user-database', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/user-database.html'));
});

app.get('/category-management', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/category-management.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        message: err.message || 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

// 404 handler - must be after all routes
app.use((req, res) => {
    res.status(404).json({ message: 'Not Found' });
});

// Export for Vercel serverless (api/index.js); only listen when run directly.
module.exports = app;

if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}


