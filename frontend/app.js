// Check if user is logged in
const token = localStorage.getItem('token');
if (!token) {
    window.location.href = 'login.html';
}

// DOM Elements
const todoList = document.getElementById('todo-list');
const addTodoBtn = document.getElementById('add-todo-btn');
const todoModal = document.getElementById('todo-modal');
const todoForm = document.getElementById('todo-form');
const categoryFilter = document.getElementById('category-filter');
const todoCategory = document.getElementById('todo-category');
const deleteModal = document.getElementById('delete-modal');
const confirmDeleteBtn = document.getElementById('confirm-delete');
const logoutBtn = document.getElementById('logout-btn');

let currentTodoId = null;
let categories = [];

// Load categories for dropdown
async function loadCategories() {
    try {
        const response = await fetch('http://localhost:3000/categories', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        if (!response.ok) throw new Error('Failed to load categories');
        
        categories = await response.json();
        
        // Update both category dropdowns
        const categoryOptions = categories.map(category => 
            `<option value="${category.id}">${category.name}</option>`
        ).join('');
        
        categoryFilter.innerHTML = '<option value="">All Categories</option>' + categoryOptions;
        todoCategory.innerHTML = '<option value="">Select a category</option>' + categoryOptions;
    } catch (error) {
        console.error('Error loading categories:', error);
        alert('Failed to load categories. Please try again.');
    }
}

// Load todos
async function loadTodos() {
    try {
        const response = await fetch('http://localhost:3000/todos', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        const todos = await handleApiResponse(response);
        displayTodos(todos);
    } catch (error) {
        console.error('Error loading todos:', error);
        alert(error.message || 'Failed to load todos. Please try again.');
    }
}

// Display todos
function displayTodos(todos) {
    const selectedCategory = categoryFilter.value;
    const filteredTodos = selectedCategory 
        ? todos.filter(todo => todo.category_id === parseInt(selectedCategory))
        : todos;

    todoList.innerHTML = filteredTodos.length ? filteredTodos.map(todo => `
        <div class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
            <div class="todo-content">
                <h3 class="todo-title">${todo.title}</h3>
                <p class="todo-description">${todo.description || ''}</p>
                <div class="todo-meta">
                    <span><i class="fas fa-folder"></i> ${getCategoryName(todo.category_id)}</span>
                    ${todo.due_date ? `<span><i class="fas fa-calendar"></i> ${formatDate(todo.due_date)}</span>` : ''}
                </div>
            </div>
            <div class="todo-actions">
                <button class="btn btn-success" onclick="toggleTodoComplete(${todo.id}, ${!todo.completed})">
                    <i class="fas ${todo.completed ? 'fa-undo' : 'fa-check'}"></i>
                </button>
                <button class="btn btn-primary" onclick="editTodo(${todo.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger" onclick="showDeleteModal(${todo.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('') : '<p class="no-todos">No todos found. Add one to get started!</p>';
}

// Get category name by ID
function getCategoryName(categoryId) {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : 'Uncategorized';
}

// Format date
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString();
}

// Helper function to handle API responses
async function handleApiResponse(response) {
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
        console.error('Non-JSON response:', await response.text());
        throw new Error('Server returned non-JSON response');
    }

    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || `Request failed with status ${response.status}`);
    }
    return data;
}

// Add/Edit Todo
async function saveTodo(event) {
    event.preventDefault();
    
    const formData = {
        title: document.getElementById('todo-title').value,
        description: document.getElementById('todo-description').value,
        category_id: document.getElementById('todo-category').value,
        due_date: document.getElementById('todo-due-date').value || null
    };

    try {
        const url = currentTodoId 
            ? `http://localhost:3000/todos/${currentTodoId}`
            : 'http://localhost:3000/todos';
        
        const response = await fetch(url, {
            method: currentTodoId ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(formData)
        });

        await handleApiResponse(response);
        
        closeModal(todoModal);
        loadTodos();
        todoForm.reset();
        currentTodoId = null;
    } catch (error) {
        console.error('Error saving todo:', error);
        alert('Failed to save todo. Please try again.');
    }
}

// Edit Todo
async function editTodo(id) {
    try {
        const response = await fetch(`http://localhost:3000/todos/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        const data = await handleApiResponse(response);
        currentTodoId = data.id;
        
        document.getElementById('todo-title').value = data.title;
        document.getElementById('todo-description').value = data.description || '';
        document.getElementById('todo-category').value = data.category_id;
        document.getElementById('todo-due-date').value = data.due_date || '';
        
        document.getElementById('modal-title').innerHTML = '<i class="fas fa-edit"></i> Edit Todo';
        openModal(todoModal);
    } catch (error) {
        console.error('Error loading todo:', error);
        alert(error.message || 'Failed to load todo. Please try again.');
    }
}

// Toggle Todo Complete
async function toggleTodoComplete(id, completed) {
    try {
        const response = await fetch(`http://localhost:3000/todos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                completed: completed
            })
        });

        await handleApiResponse(response);
        await loadTodos();
    } catch (error) {
        console.error('Error updating todo:', error);
        alert(error.message || 'Failed to update todo. Please try again.');
    }
}

// Delete Todo
async function deleteTodo(id) {
    try {
        const response = await fetch(`http://localhost:3000/todos/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Failed to delete todo');
        
        closeModal(deleteModal);
        loadTodos();
    } catch (error) {
        console.error('Error deleting todo:', error);
        alert('Failed to delete todo. Please try again.');
    }
}

// Modal Functions
function openModal(modal) {
    modal.style.display = 'block';
}

function closeModal(modal) {
    modal.style.display = 'none';
    if (modal === todoModal) {
        todoForm.reset();
        currentTodoId = null;
        document.getElementById('modal-title').innerHTML = '<i class="fas fa-plus-circle"></i> Add Todo';
    }
}

function showDeleteModal(id) {
    currentTodoId = id;
    openModal(deleteModal);
}

// Event Listeners
addTodoBtn.addEventListener('click', () => {
    currentTodoId = null;
    todoForm.reset();
    document.getElementById('modal-title').innerHTML = '<i class="fas fa-plus-circle"></i> Add Todo';
    openModal(todoModal);
});

todoForm.addEventListener('submit', saveTodo);

categoryFilter.addEventListener('change', loadTodos);

confirmDeleteBtn.addEventListener('click', () => {
    if (currentTodoId) {
        deleteTodo(currentTodoId);
    }
});

document.querySelectorAll('.close-modal').forEach(button => {
    button.addEventListener('click', () => {
        closeModal(todoModal);
        closeModal(deleteModal);
    });
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
});

// Close modals when clicking outside
window.addEventListener('click', (event) => {
    if (event.target === todoModal) closeModal(todoModal);
    if (event.target === deleteModal) closeModal(deleteModal);
});

// Initial load
loadCategories();
loadTodos(); 