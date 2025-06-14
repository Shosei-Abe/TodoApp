const db = require('./db');

async function getUserByEmail(email) {
    try {
        console.log('Getting user by email:', email);
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        console.log('User found:', rows[0] ? 'Yes' : 'No');
        return rows[0];
    } catch (error) {
        console.error('Error in getUserByEmail:', error);
        throw error;
    }
}

async function createUser(email, password) {
    try {
        console.log('Creating user with email:', email);
        const [result] = await db.query('INSERT INTO users (email, password) VALUES (?, ?)', [email, password]);
        console.log('User created with ID:', result.insertId);
        return result.insertId;
    } catch (error) {
        console.error('Error in createUser:', error);
        throw error;
    }
}

module.exports = { getUserByEmail, createUser };
