// Check if user is logged in
const token = localStorage.getItem('token');
if (!token) {
    window.location.href = 'login.html';
}

// DOM Elements
const categoryList = document.getElementById('category-list');
const addCategoryBtn = document.getElementById('add-category-btn');
const categoryModal = document.getElementById('category-modal');
const categoryForm = document.getElementById('category-form');
const deleteModal = document.getElementById('delete-modal');
const confirmDeleteBtn = document.getElementById('confirm-delete');
const logoutBtn = document.getElementById('logout-btn');

let currentCategoryId = null;

// Load categories
async function loadCategories() {
    try {
        const response = await fetch('http://localhost:3000/categories', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        if (!response.ok) throw new Error('Failed to load categories');
        
        const categories = await response.json();
        displayCategories(categories);
    } catch (error) {
        console.error('Error loading categories:', error);
        alert('Failed to load categories. Please try again.');
    }
}

// Display categories
function displayCategories(categories) {
    categoryList.innerHTML = categories.length ? categories.map(category => `
        <div class="category-item" data-id="${category.id}">
            <div class="category-content">
                <h3 class="category-name">${category.name}</h3>
                <p class="category-count">${category.todo_count || 0} todos</p>
            </div>
            <div class="category-actions">
                <button class="btn btn-primary" onclick="editCategory(${category.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger" onclick="showDeleteModal(${category.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('') : '<p class="no-categories">No categories found. Add one to get started!</p>';
}

// Add/Edit Category
async function saveCategory(event) {
    event.preventDefault();
    
    const name = document.getElementById('category-name').value.trim();
    if (!name) {
        alert('Please enter a category name');
        return;
    }

    try {
        const url = currentCategoryId 
            ? `http://localhost:3000/categories/${currentCategoryId}`
            : 'http://localhost:3000/categories';
        
        const response = await fetch(url, {
            method: currentCategoryId ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ name })
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to save category');
        }
        
        closeModal(categoryModal);
        loadCategories();
        categoryForm.reset();
        currentCategoryId = null;
    } catch (error) {
        console.error('Error saving category:', error);
        alert(error.message || 'Failed to save category. Please try again.');
    }
}

// Edit Category
async function editCategory(id) {
    try {
        const response = await fetch(`http://localhost:3000/categories/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        if (!response.ok) throw new Error('Failed to load category');
        
        const category = await response.json();
        currentCategoryId = category.id;
        
        document.getElementById('category-name').value = category.name;
        document.getElementById('modal-title').innerHTML = '<i class="fas fa-edit"></i> Edit Category';
        openModal(categoryModal);
    } catch (error) {
        console.error('Error loading category:', error);
        alert('Failed to load category. Please try again.');
    }
}

// Delete Category
async function deleteCategory(id) {
    try {
        const response = await fetch(`http://localhost:3000/categories/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Failed to delete category');
        
        closeModal(deleteModal);
        loadCategories();
    } catch (error) {
        console.error('Error deleting category:', error);
        alert('Failed to delete category. Please try again.');
    }
}

// Modal Functions
function openModal(modal) {
    modal.style.display = 'block';
}

function closeModal(modal) {
    modal.style.display = 'none';
    if (modal === categoryModal) {
        categoryForm.reset();
        currentCategoryId = null;
        document.getElementById('modal-title').innerHTML = '<i class="fas fa-folder-plus"></i> Add Category';
    }
}

function showDeleteModal(id) {
    currentCategoryId = id;
    openModal(deleteModal);
}

// Event Listeners
addCategoryBtn.addEventListener('click', () => {
    currentCategoryId = null;
    categoryForm.reset();
    document.getElementById('modal-title').innerHTML = '<i class="fas fa-folder-plus"></i> Add Category';
    openModal(categoryModal);
});

categoryForm.addEventListener('submit', saveCategory);

confirmDeleteBtn.addEventListener('click', () => {
    if (currentCategoryId) {
        deleteCategory(currentCategoryId);
    }
});

document.querySelectorAll('.close-modal').forEach(button => {
    button.addEventListener('click', () => {
        closeModal(categoryModal);
        closeModal(deleteModal);
    });
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
});

// Close modals when clicking outside
window.addEventListener('click', (event) => {
    if (event.target === categoryModal) closeModal(categoryModal);
    if (event.target === deleteModal) closeModal(deleteModal);
});

// Initial load
loadCategories(); 