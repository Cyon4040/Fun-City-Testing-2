// Global State
let currentUser = localStorage.getItem('currentUser');

document.addEventListener('DOMContentLoaded', () => {
    updateUI();
    setActiveLink();
    setupMobileMenu();
});

function updateUI() {
    const triggerText = document.getElementById('trigger-text');
    const dropdown = document.getElementById('dropdown');
    if (!dropdown) return;

    if (currentUser) {
        triggerText.textContent = currentUser;
        dropdown.innerHTML = `
            <a href="profile.html">👤 My Profile</a>
            <a href="#" onclick="logout()">🚪 Logout</a>
        `;
    } else {
        triggerText.textContent = 'Account';
        dropdown.innerHTML = `
            <a href="login.html">🔑 Login</a>
            <a href="login.html" onclick="localStorage.setItem('tab',1)">📝 Register</a>
        `;
    }
}

function toggleDropdown() {
    document.getElementById('dropdown').classList.toggle('show');
}

// Mobile Menu Functions
function setupMobileMenu() {
    // Create mobile menu toggle button
    const header = document.querySelector('header');
    const headerLeft = document.querySelector('.header-left');
    
    // Check if mobile toggle already exists
    if (!document.querySelector('.mobile-menu-toggle')) {
        const menuToggle = document.createElement('button');
        menuToggle.className = 'mobile-menu-toggle';
        menuToggle.innerHTML = '☰';
        menuToggle.onclick = toggleSidebar;
        headerLeft.prepend(menuToggle);
    }

    // Create sidebar overlay
    if (!document.querySelector('.sidebar-overlay')) {
        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        overlay.onclick = closeSidebar;
        document.querySelector('.container').appendChild(overlay);
    }
}

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    
    sidebar.classList.toggle('active');
    
    if (overlay) {
        overlay.classList.toggle('active');
    }
    
    if (menuToggle) {
        menuToggle.innerHTML = sidebar.classList.contains('active') ? '✕' : '☰';
    }
}

function closeSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    
    sidebar.classList.remove('active');
    
    if (overlay) {
        overlay.classList.remove('active');
    }
    
    if (menuToggle) {
        menuToggle.innerHTML = '☰';
    }
}

// Close sidebar when a link is clicked (mobile)
document.addEventListener('click', function(e) {
    if (e.target.closest('.sidebar a')) {
        closeSidebar();
    }
});

// Close dropdown when clicking outside
window.onclick = (e) => {
    if (!e.target.closest('.profile-trigger')) {
        const d = document.getElementById('dropdown');
        if (d) d.classList.remove('show');
    }
};

// Handle window resize
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Close sidebar on resize to desktop
        if (window.innerWidth > 768) {
            closeSidebar();
        }
    }, 250);
});

// Auth Functions
function showTab(idx) {
    document.getElementById('login-form').style.display = idx === 0 ? 'block' : 'none';
    document.getElementById('signup-form').style.display = idx === 1 ? 'block' : 'none';
    document.getElementById('l-tab').classList.toggle('active', idx === 0);
    document.getElementById('s-tab').classList.toggle('active', idx === 1);
}

function performSignup() {
    const u = document.getElementById('signup-username').value.trim();
    const p = document.getElementById('signup-password').value;
    if (!u || !p) return alert("Fields cannot be empty!");

    let users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.some(user => user.username === u)) return alert("Username exists!");

    users.push({ username: u, password: p, scores: { rps: 0, memory: 0, guess: 0 }, history: [] });
    localStorage.setItem('users', JSON.stringify(users));
    alert("Account Created!");
    showTab(0);
}

function performLogin() {
    const u = document.getElementById('login-username').value.trim();
    const p = document.getElementById('login-password').value;
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(user => user.username === u && user.password === p);

    if (user) {
        localStorage.setItem('currentUser', u);
        window.location.href = 'index.html';
    } else {
        alert("Invalid Credentials!");
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Scoring Logic
function saveScore(game, score) {
    if (!currentUser) return;
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const idx = users.findIndex(u => u.username === currentUser);
    
    if (idx !== -1) {
        if (score > (users[idx].scores[game] || 0)) {
            users[idx].scores[game] = score;
        }
        users[idx].history.push({ game, score, date: new Date().toLocaleDateString() });
        localStorage.setItem('users', JSON.stringify(users));
    }
}

function setActiveLink() {
    const path = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll('.sidebar a').forEach(a => {
        if (a.getAttribute('href') === path) a.classList.add('active');
    });
}