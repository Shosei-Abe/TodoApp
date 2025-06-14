const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { authenticateToken } = require('../middleware/authMiddleware');

// Get all categories for a user
router.get('/', authenticateToken, async (req, res) => {
    try {
        const [categories] = await db.query(
            'SELECT * FROM categories WHERE user_id = ?',
            [req.userId]
        );
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get a specific category
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const [categories] = await db.query(
            'SELECT * FROM categories WHERE id = ? AND user_id = ?',
            [req.params.id, req.userId]
        );
        if (categories.length === 0) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.json(categories[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create a new category
router.post('/', authenticateToken, async (req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ message: 'Category name is required' });
    }
    
    try {
        const [result] = await db.query(
            'INSERT INTO categories (name, user_id) VALUES (?, ?)',
            [name, req.userId]
        );
        res.status(201).json({
            id: result.insertId,
            name,
            user_id: req.userId
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update a category
router.put('/:id', authenticateToken, async (req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ message: 'Category name is required' });
    }
    
    try {
        const [result] = await db.query(
            'UPDATE categories SET name = ? WHERE id = ? AND user_id = ?',
            [name, req.params.id, req.userId]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.json({
            id: parseInt(req.params.id),
            name,
            user_id: req.userId
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete a category
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        // First update todos that use this category to have no category
        await db.query(
            'UPDATE todos SET category_id = NULL WHERE category_id = ? AND user_id = ?',
            [req.params.id, req.userId]
        );
        
        // Then delete the category
        const [result] = await db.query(
            'DELETE FROM categories WHERE id = ? AND user_id = ?',
            [req.params.id, req.userId]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router; 