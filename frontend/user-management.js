// Check if user is logged in
const token = localStorage.getItem('token');
if (!token) {
    window.location.href = 'login.html';
}

// DOM Elements
const profileInfo = document.getElementById('profile-info');
const updateProfileForm = document.getElementById('update-profile-form');
const deleteAccountBtn = document.getElementById('delete-account-btn');
const logoutBtn = document.getElementById('logout-btn');

// Load user profile
async function loadProfile() {
    try {
        const response = await fetch('http://localhost:3000/users/profile', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load profile');
        }
        
        const user = await response.json();
        displayProfile(user);
    } catch (error) {
        console.error('Error loading profile:', error);
        alert('Failed to load profile. Please try again.');
    }
}

// Display profile information
function displayProfile(user) {
    profileInfo.innerHTML = `
        <div class="profile-details">
            <p><strong>Email:</strong> ${user.email}</p>
            <p><strong>Member since:</strong> ${new Date(user.created_at).toLocaleDateString()}</p>
        </div>
    `;
    
    // Pre-fill the update form
    document.getElementById('email').value = user.email;
}

// Update profile
async function updateProfile(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;

    if (!email) {
        alert('Email is required');
        return;
    }

    // If changing password, both current and new password are required
    if (newPassword && !currentPassword) {
        alert('Current password is required to set a new password');
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/users/profile', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                email,
                currentPassword: currentPassword || undefined,
                newPassword: newPassword || undefined
            })
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to update profile');
        }
        
        alert('Profile updated successfully!');
        loadProfile();
        updateProfileForm.reset();
    } catch (error) {
        console.error('Error updating profile:', error);
        alert(error.message || 'Failed to update profile. Please try again.');
    }
}

// Delete account
async function deleteAccount() {
    if (!confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/users/profile', {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to delete account');
        }
        
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    } catch (error) {
        console.error('Error deleting account:', error);
        alert('Failed to delete account. Please try again.');
    }
}

// Event Listeners
updateProfileForm.addEventListener('submit', updateProfile);
deleteAccountBtn.addEventListener('click', deleteAccount);
logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
});

// Load profile when page loads
loadProfile(); 