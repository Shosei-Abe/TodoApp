// Check if user is logged in
const token = localStorage.getItem('token');
if (!token) {
    window.location.href = 'login.html';
}

const userTableBody = document.querySelector('#user-table tbody');
const logoutBtn = document.getElementById('logout-btn');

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

// Load all users
async function loadUsers() {
    try {
        const response = await fetch('http://localhost:3000/users/all', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        const users = await handleApiResponse(response);
        
        if (!users || users.length === 0) {
            userTableBody.innerHTML = '<tr><td colspan="3">No users found.</td></tr>';
            return;
        }
        
        userTableBody.innerHTML = users.map(user => `
            <tr>
                <td>${user.id}</td>
                <td>${user.email}</td>
                <td>${new Date(user.created_at).toLocaleString()}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading users:', error);
        userTableBody.innerHTML = `<tr><td colspan="3">Error: ${error.message}</td></tr>`;
    }
}

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
});

loadUsers(); 