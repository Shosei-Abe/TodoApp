// main.js – Handles fetching and managing todos for the authenticated user

// Get reference to UI elements
const logoutBtn     = document.getElementById('logout-btn');
const filterAllBtn  = document.getElementById('filter-all');
const filterPendBtn = document.getElementById('filter-pending');
const filterCompBtn = document.getElementById('filter-completed');
const todoListElem  = document.getElementById('todo-list');
const addForm       = document.getElementById('add-form');
const newTodoInput  = document.getElementById('new-todo-text');

// State variables
let todosList    = [];        // will hold the list of todos fetched from API
let currentFilter = 'all';    // current filter: 'all', 'pending', or 'completed'

// Helper: redirect to login page (and clear token)
function logout() {
  localStorage.removeItem('token');
  window.location.href = 'login.html';
}

// On page load, ensure user is logged in by checking token
const token = localStorage.getItem('token');
if (!token) {
  // No token found, redirect to login
  logout();
} else {
  // Token exists, proceed to fetch todos
  fetchTodos();
}

// Fetch todos from API and render them
async function fetchTodos() {
  try {
    const response = await fetch('http://localhost:3000/todos', {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer ' + token
      }
    });
    if (response.status === 401) {
      // Unauthorized (token may be invalid/expired)
      alert('Session expired or unauthorized. Please log in again.');
      logout();
      return;
    }
    if (!response.ok) {
      console.error('Failed to fetch todos:', response.statusText);
      alert('Failed to load todos. Please try again later.');
      return;
    }
    const data = await response.json();
    // Assume data is either an array of todos or an object containing the array
    todosList = Array.isArray(data) ? data : data.todos || [];
    renderTodos();  // initial render of list
  } catch (error) {
    console.error('Error fetching todos:', error);
    alert('Could not retrieve todos. Please check your connection.');
  }
}

// Render the todos based on current state and filter
function renderTodos() {
  // Clear current list display
  todoListElem.innerHTML = '';
  // Determine which todos to show based on filter
  let filteredTodos = todosList;
  if (currentFilter === 'pending') {
    filteredTodos = todosList.filter(todo => !todo.completed);
  } else if (currentFilter === 'completed') {
    filteredTodos = todosList.filter(todo => todo.completed);
  }
  // Create list items for each todo in filtered list
  for (const todo of filteredTodos) {
    const li = document.createElement('li');
    li.className = todo.completed ? 'completed' : '';
    // Checkbox for completion status
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!todo.completed;
    checkbox.className = 'toggle';
    checkbox.dataset.id = todo.id;
    // When checkbox is toggled, update the todo
    checkbox.addEventListener('change', () => updateTodoStatus(todo.id, checkbox.checked));
    // Span for todo text (safe assignment via textContent to prevent HTML injection)
    const span = document.createElement('span');
    span.textContent = todo.title || todo.text || '';  // using whichever field represents the text
    // Delete button
    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.className = 'delete';
    delBtn.dataset.id = todo.id;
    // When delete button is clicked, remove the todo
    delBtn.addEventListener('click', () => deleteTodo(todo.id));
    // Append elements to list item and list
    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(delBtn);
    todoListElem.appendChild(li);
  }
}

// Update UI filter buttons to reflect active filter
function updateFilterButtons() {
  filterAllBtn.classList.remove('active');
  filterPendBtn.classList.remove('active');
  filterCompBtn.classList.remove('active');
  if (currentFilter === 'all') {
    filterAllBtn.classList.add('active');
  } else if (currentFilter === 'pending') {
    filterPendBtn.classList.add('active');
  } else if (currentFilter === 'completed') {
    filterCompBtn.classList.add('active');
  }
}

// Event Listeners for filter buttons
filterAllBtn.addEventListener('click', () => {
  currentFilter = 'all';
  updateFilterButtons();
  renderTodos();
});
filterPendBtn.addEventListener('click', () => {
  currentFilter = 'pending';
  updateFilterButtons();
  renderTodos();
});
filterCompBtn.addEventListener('click', () => {
  currentFilter = 'completed';
  updateFilterButtons();
  renderTodos();
});

// Event Listener for adding a new todo
addForm.addEventListener('submit', async function(e) {
  e.preventDefault();

  const text = newTodoInput.value.trim();
  const description = document.getElementById('description').value.trim();
  const categoryId = parseInt(document.getElementById('category').value);


  if (text === '') return;

  try {
    const response = await fetch('http://localhost:3000/todos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({ 
        title: text, 
        description: description, 
        category_id: categoryId 
      })
    });

    if (!response.ok) {
      console.error('Failed to add todo:', response.statusText);
      alert('Could not add todo. Please try again.');
      return;
    }

    // ✅ ここが今なかった！
    const result = await response.json();
    console.log(result.message);  // "Todo added"

    // ✅ 成功後にリスト更新
    await fetchTodos();
    newTodoInput.value = '';
    document.getElementById('description').value = '';
    document.getElementById('category').selectedIndex = 0;

  } catch (error) {
    console.error('Error adding todo:', error);
    alert('Unable to add todo at this time.');
  }
});

// Function to update a todo's completion status
async function updateTodoStatus(id, isCompleted) {
  try {
    // Find the todo object to get its current text (if needed for full update)
    const todo = todosList.find(t => t.id === id);
    const response = await fetch(`http://localhost:3000/todos/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({ 
        title: todo ? todo.title : undefined,   // preserve title
        completed: isCompleted 
      })
    });
    if (response.status === 401) {
      alert('Session expired. Please log in again.');
      logout();
      return;
    }
    if (!response.ok) {
      console.error('Failed to update todo:', response.statusText);
      alert('Could not update todo. Please try again.');
      // Revert checkbox state if update failed
      return;
    }
    // If update is successful, update local list and re-render
    if (todo) {
      todo.completed = isCompleted;
    }
    await fetchTodos();
  } catch (error) {
    console.error('Error updating todo status:', error);
    alert('Unable to update todo. Please try again later.');
  }
}

// Function to delete a todo
async function deleteTodo(id) {
  try {
    const response = await fetch(`http://localhost:3000/todos/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': 'Bearer ' + token
      }
    });
    if (response.status === 401) {
      alert('Session expired. Please log in again.');
      logout();
      return;
    }
    if (!response.ok) {
      console.error('Failed to delete todo:', response.statusText);
      alert('Could not delete todo. Please try again.');
      return;
    }
    // On successful deletion, remove from local list and re-render
    todosList = todosList.filter(todo => todo.id !== id);
    renderTodos();
  } catch (error) {
    console.error('Error deleting todo:', error);
    alert('Unable to delete todo. Please try again later.');
  }
}

// Logout button event
logoutBtn.addEventListener('click', () => {
  logout();
});
