const express = require('express');
const { getTodos, addTodo, updateTodo, deleteTodo } = require('../models/todoModel');
const router = express.Router();

// Get all todos
router.get('/', async (req, res) => {
    try {
        const todos = await getTodos(req.userId);
        res.json(todos);
    } catch (error) {
        console.error('Error fetching todos:', error);
        res.status(500).json({ message: 'Failed to fetch todos: ' + error.message });
    }
});

// Add new todo
router.post('/', async (req, res) => {
    try {
        const { title, description, category_id } = req.body;
        await addTodo(req.userId, title, description, category_id);
        res.status(201).json({ message: 'Todo added' });
    } catch (error) {
        console.error('Error adding todo:', error);
        res.status(500).json({ message: 'Failed to add todo: ' + error.message });
    }
});

// Get a single todo by id
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await require('../models/db').query('SELECT * FROM todos WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Todo not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error('Error fetching todo:', error);
        res.status(500).json({ message: 'Failed to fetch todo: ' + error.message });
    }
});

// Update a todo
router.put('/:id', async (req, res) => {
    try {
        await updateTodo(req.params.id, req.body, req.userId);
        res.json({ message: 'Todo updated successfully' });
    } catch (error) {
        console.error('Error updating todo:', error);
        if (error.message === 'Todo not found or unauthorized') {
            res.status(404).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Failed to update todo: ' + error.message });
        }
    }
});

// Delete a todo
router.delete('/:id', async (req, res) => {
    try {
        await deleteTodo(req.params.id, req.userId);
        res.json({ message: 'Todo deleted successfully' });
    } catch (error) {
        console.error('Error deleting todo:', error);
        if (error.message === 'Todo not found or unauthorized') {
            res.status(404).json({ message: error.message });
        } else {
            res.status(500).json({ message: 'Failed to delete todo: ' + error.message });
        }
    }
});

module.exports = router;
