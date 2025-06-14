const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { getUserByEmail, createUser } = require('../models/userModel');

const router = express.Router();

router.post('/register', async (req, res) => {
    console.log('Register request body:', req.body);
    const { email, password } = req.body;
    
    if (!email || !password) {
        console.log('Missing email or password');
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        // Check if user already exists
        const existingUser = await getUserByEmail(email);
        if (existingUser) {
            console.log('User already exists:', email);
            return res.status(400).json({ message: 'Email already exists' });
        }

        console.log('Creating new user:', email);
        const hashedPassword = await bcrypt.hash(password, 10);
        await createUser(email, hashedPassword);
        console.log('User created successfully');
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Error registering user', error: error.message });
    }
});

router.post('/login', async (req, res) => {
    console.log('Login request body:', req.body);
    const { email, password } = req.body;

    if (!email || !password) {
        console.log('Missing email or password');
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        console.log('Attempting to find user:', email);
        const user = await getUserByEmail(email);
        
        if (!user) {
            console.log('User not found:', email);
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        console.log('Comparing passwords');
        const passwordMatch = await bcrypt.compare(password, user.password);
        
        if (passwordMatch) {
            console.log('Password match successful');
            const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET);
            res.json({ token });
        } else {
            console.log('Password match failed');
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Error logging in', error: error.message });
    }
});

module.exports = router;
