const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../models/db');
const { authenticateToken } = require('../middleware/authMiddleware');

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const [users] = await db.query(
            'SELECT id, email, created_at FROM users WHERE id = ?',
            [req.userId]
        );
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(users[0]);
    } catch (error) {
        console.error('Error fetching user profile:', error);
        res.status(500).json({ message: 'Failed to fetch user profile: ' + error.message });
    }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
    const { email, currentPassword, newPassword } = req.body;
    
    try {
        // If changing password, verify current password first
        if (newPassword) {
            const [users] = await db.query(
                'SELECT password FROM users WHERE id = ?',
                [req.userId]
            );
            const validPassword = await bcrypt.compare(currentPassword, users[0].password);
            if (!validPassword) {
                return res.status(401).json({ message: 'Current password is incorrect' });
            }
            const hashedPassword = await bcrypt.hash(newPassword, 10);
            await db.query(
                'UPDATE users SET email = ?, password = ? WHERE id = ?',
                [email, hashedPassword, req.userId]
            );
        } else {
            await db.query(
                'UPDATE users SET email = ? WHERE id = ?',
                [email, req.userId]
            );
        }
        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        console.error('Error updating user profile:', error);
        res.status(500).json({ message: 'Failed to update profile: ' + error.message });
    }
});

// Delete user account
router.delete('/profile', authenticateToken, async (req, res) => {
    try {
        // First delete all user's todos and categories
        await db.query('DELETE FROM todos WHERE user_id = ?', [req.userId]);
        await db.query('DELETE FROM categories WHERE user_id = ?', [req.userId]);
        // Then delete the user
        const [result] = await db.query('DELETE FROM users WHERE id = ?', [req.userId]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({ message: 'Account deleted successfully' });
    } catch (error) {
        console.error('Error deleting user account:', error);
        res.status(500).json({ message: 'Failed to delete account: ' + error.message });
    }
});

// Get all users (for admin/user database page)
router.get('/all', authenticateToken, async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, email, created_at FROM users');
        if (!users || users.length === 0) {
            return res.status(404).json({ message: 'No users found' });
        }
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ message: 'Failed to fetch users: ' + error.message });
    }
});

module.exports = router; 