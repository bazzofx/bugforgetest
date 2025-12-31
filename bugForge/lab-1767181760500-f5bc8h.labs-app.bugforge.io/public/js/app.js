// FurHire Client-side JavaScript

// Initialize Socket.io connection
const socket = io();

// Auth helper - cookies are now handled automatically by the browser
function getAuthHeaders() {
  return {
    'Content-Type': 'application/json'
  };
}

// Toast notification
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <strong>${type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ'}</strong>
    <span>${message}</span>
  `;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s ease-out reverse';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Socket.io event handlers
socket.on('connect', () => {
  console.log('Connected to server');
});

socket.on('new_application', (data) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (user.id === data.recruiterId) {
    showToast(data.message, 'info');
    // Reload job counts if on dashboard
    if (window.location.pathname.includes('dashboard')) {
      location.reload();
    }
  }
});

socket.on('status_update', (data) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (user.id === data.userId) {
    showToast(data.message, 'success');
  }
});

// API helper functions
async function apiRequest(url, options = {}) {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...getAuthHeaders(),
        ...options.headers
      }
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Request failed');
    }
    
    return data;
  } catch (error) {
    showToast(error.message, 'error');
    throw error;
  }
}

// Form handling
function handleFormSubmit(formId, onSubmit) {
  const form = document.getElementById(formId);
  if (!form) return;
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  });
}

// Skill tag selection
function initSkillTags() {
  const skillTags = document.querySelectorAll('.skill-tag');
  const skillsInput = document.getElementById('skills-hidden');
  const selected = new Set();
  
  skillTags.forEach(tag => {
    tag.addEventListener('click', () => {
      tag.classList.toggle('selected');
      const skill = tag.textContent.trim();
      
      if (selected.has(skill)) {
        selected.delete(skill);
      } else {
        selected.add(skill);
      }
      
      if (skillsInput) {
        skillsInput.value = JSON.stringify(Array.from(selected));
      }
    });
  });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  initSkillTags();
});

// Logout function
async function logout() {
  try {
    await fetch('/api/logout', { method: 'POST' });
  } catch (error) {
    console.error('Logout error:', error);
  }
  localStorage.removeItem('user');
  window.location.href = '/';
}

// HTML escape function to prevent XSS
function escapeHtml(unsafe) {
  if (unsafe === null || unsafe === undefined) return '';
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Export for use in templates
window.FurHire = {
  apiRequest,
  showToast,
  logout,
  handleFormSubmit,
  escapeHtml
};
