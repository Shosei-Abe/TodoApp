const db = require('./db');

async function getTodos(userId) {
    const [rows] = await db.query('SELECT * FROM todos WHERE user_id = ?', [userId]);
    return rows;
}

async function addTodo(userId, title, description, category_id) {
    await db.query('INSERT INTO todos (title, description, user_id, category_id) VALUES (?, ?, ?, ?)', [title, description, userId, category_id]);
}

async function updateTodo(id, fields, userId) {
    // Build dynamic query based on provided fields
    const allowed = ['title', 'description', 'completed', 'category_id'];
    const set = [];
    const values = [];
    for (const key of allowed) {
        if (fields[key] !== undefined) {
            set.push(`${key} = ?`);
            values.push(fields[key]);
        }
    }
    if (set.length === 0) return;
    values.push(id, userId);
    const [result] = await db.query(`UPDATE todos SET ${set.join(', ')} WHERE id = ? AND user_id = ?`, values);
    if (result.affectedRows === 0) {
        throw new Error('Todo not found or unauthorized');
    }
}

async function deleteTodo(id, userId) {
    const [result] = await db.query('DELETE FROM todos WHERE id = ? AND user_id = ?', [id, userId]);
    if (result.affectedRows === 0) {
        throw new Error('Todo not found or unauthorized');
    }
}

module.exports = { getTodos, addTodo, updateTodo, deleteTodo };
