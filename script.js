// Global variables
let users = JSON.parse(localStorage.getItem('users')) || {};
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let loginAttempts = JSON.parse(localStorage.getItem('loginAttempts')) || {};
let activities = JSON.parse(localStorage.getItem('activities')) || [];
let announcements = JSON.parse(localStorage.getItem('announcements')) || [];
let uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles')) || {
    cloud: [],
    os: [],
    c: [],
    networking: [],
    java: []
};
let studyStreak = JSON.parse(localStorage.getItem('studyStreak')) || { count: 0, lastLogin: null };
let topicViews = JSON.parse(localStorage.getItem('topicViews')) || {};
let userNotifications = JSON.parse(localStorage.getItem('userNotifications')) || [];
let userAchievements = JSON.parse(localStorage.getItem('userAchievements')) || {};
let studyNotes = JSON.parse(localStorage.getItem('studyNotes')) || [];
let passwordResetRequests = JSON.parse(localStorage.getItem('passwordResetRequests')) || [];

// CAPTCHA questions
const captchaQuestions = [
    { question: '5 + 3 = ?', answer: '8' },
    { question: '10 - 4 = ?', answer: '6' },
    { question: '7 + 2 = ?', answer: '9' },
    { question: '15 - 8 = ?', answer: '7' },
    { question: '4 × 2 = ?', answer: '8' },
    { question: '12 ÷ 3 = ?', answer: '4' },
    { question: '9 + 6 = ?', answer: '15' },
    { question: '20 - 12 = ?', answer: '8' },
    { question: '3 × 4 = ?', answer: '12' },
    { question: '18 ÷ 6 = ?', answer: '3' }
];

// Topic notes database
const topicNotes = {
    'IaaS - Infrastructure as a Service': {
        title: 'Infrastructure as a Service (IaaS)',
        content: `Infrastructure as a Service (IaaS) is a form of cloud computing that provides virtualized computing resources over the internet.`,
        examples: ['Amazon EC2', 'Google Compute Engine', 'Microsoft Azure VMs'],
        keyPoints: ['Virtualized resources', 'Pay-as-you-go', 'Scalable']
    },
    'PaaS - Platform as a Service': {
        title: 'Platform as a Service (PaaS)',
        content: `Platform as a Service (PaaS) provides a platform allowing customers to develop, run, and manage applications.`,
        examples: ['Google App Engine', 'Heroku', 'AWS Elastic Beanstalk'],
        keyPoints: ['No infrastructure management', 'Built-in tools', 'Auto-scaling']
    },
    'SaaS - Software as a Service': {
        title: 'Software as a Service (SaaS)',
        content: `Software as a Service is a software distribution model where applications are hosted by a provider.`,
        examples: ['Google Workspace', 'Microsoft 365', 'Salesforce'],
        keyPoints: ['Subscription-based', 'Automatic updates', 'Access anywhere']
    },
    'Process Management': {
        title: 'Process Management',
        content: `Process management involves creating, scheduling, and terminating processes in an operating system.`,
        examples: ['Fork() in C', 'Round Robin scheduling', 'IPC'],
        keyPoints: ['Process states', 'Scheduling algorithms', 'IPC']
    },
    'C Basics': {
        title: 'C Programming Basics',
        content: `C is a procedural programming language developed by Dennis Ritchie at Bell Labs.`,
        examples: ['Hello World', 'Calculator', 'File handling'],
        keyPoints: ['Data types', 'Control structures', 'Functions']
    },
    'Pointers': {
        title: 'Pointers in C',
        content: `Pointers are variables that store memory addresses of other variables.`,
        examples: ['Pointer arithmetic', 'Dynamic memory', 'Arrays'],
        keyPoints: ['Memory addresses', 'Dereferencing', 'Dynamic allocation']
    }
};

// Default admin user
if (!users['admin']) {
    users['admin'] = {
        password: 'admin123',
        email: 'admin@cloudnetstudy.com',
        role: 'admin',
        memberSince: new Date().toLocaleDateString(),
        status: 'active',
        profilePhoto: null
    };
    localStorage.setItem('users', JSON.stringify(users));
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Theme management
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            themeToggle.checked = true;
        }

        themeToggle.addEventListener('change', function() {
            if (this.checked) {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
            } else {
                document.documentElement.setAttribute('data-theme', 'light');
                localStorage.setItem('theme', 'light');
            }
        });
    }

    // Auth tabs
    const tabUserLogin = document.getElementById('tabUserLogin');
    const tabUserSignup = document.getElementById('tabUserSignup');
    const tabAdminLogin = document.getElementById('tabAdminLogin');

    if (tabUserLogin) {
        tabUserLogin.addEventListener('click', () => switchAuthTab('user-login'));
    }
    if (tabUserSignup) {
        tabUserSignup.addEventListener('click', () => switchAuthTab('user-signup'));
    }
    if (tabAdminLogin) {
        tabAdminLogin.addEventListener('click', () => switchAuthTab('admin-login'));
    }

    // Form submissions
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            userLogin();
        });
    }

    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            userSignup();
        });
    }

    const adminForm = document.getElementById('adminForm');
    if (adminForm) {
        adminForm.addEventListener('submit', (e) => {
            e.preventDefault();
            adminLogin();
        });
    }

    // Password strength checker
    const signupPassword = document.getElementById('signupPassword');
    if (signupPassword) {
        signupPassword.addEventListener('keyup', checkPasswordStrength);
    }

    // Confirm password checker
    const confirmPassword = document.getElementById('confirmPassword');
    if (confirmPassword) {
        confirmPassword.addEventListener('keyup', checkPasswordMatch);
    }

    // Language selector
    const languageSelect = document.getElementById('languageSelect');
    if (languageSelect) {
        const savedLang = localStorage.getItem('language') || 'en';
        languageSelect.value = savedLang;
        languageSelect.addEventListener('change', function() {
            changeLanguage(this.value);
        });
    }

    // Generate CAPTCHA for login and signup
    generateLoginCaptcha();
    generateSignupCaptcha();

    // Back to top button
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                backToTop.classList.add('show');
            } else {
                backToTop.classList.remove('show');
            }
        });

        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Check login status for dashboard
    if (window.location.pathname.includes('dashboard.html')) {
        initDashboard();
    }

    // Check admin access
    if (window.location.pathname.includes('admin.html')) {
        initAdminPanel();
    }

    // Close dropdowns when clicking outside
    window.addEventListener('click', function(event) {
        if (!event.target.matches('.btn-user') && !event.target.matches('.btn-admin') && !event.target.matches('.notification-bell')) {
            const dropdowns = document.getElementsByClassName('dropdown-content');
            for (let dropdown of dropdowns) {
                if (dropdown.classList.contains('show')) {
                    dropdown.classList.remove('show');
                }
            }
            const notifCenter = document.getElementById('notificationCenter');
            if (notifCenter && notifCenter.classList.contains('show') && !event.target.closest('.notification-center') && !event.target.closest('.notification-bell')) {
                notifCenter.classList.remove('show');
            }
        }

        // Close modals when clicking outside
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
});

// Generate random CAPTCHA for login
function generateLoginCaptcha() {
    const captchaDiv = document.getElementById('loginCaptcha');
    if (!captchaDiv) return;
    
    const randomIndex = Math.floor(Math.random() * captchaQuestions.length);
    const captcha = captchaQuestions[randomIndex];
    captchaDiv.textContent = `CAPTCHA: ${captcha.question}`;
    captchaDiv.setAttribute('data-answer', captcha.answer);
}

// Generate random CAPTCHA for signup
function generateSignupCaptcha() {
    const captchaDiv = document.getElementById('signupCaptcha');
    if (!captchaDiv) return;
    
    const randomIndex = Math.floor(Math.random() * captchaQuestions.length);
    const captcha = captchaQuestions[randomIndex];
    captchaDiv.textContent = `CAPTCHA: ${captcha.question}`;
    captchaDiv.setAttribute('data-answer', captcha.answer);
}

// Switch auth tabs
function switchAuthTab(tab) {
    const tabs = ['tabUserLogin', 'tabUserSignup', 'tabAdminLogin'];
    const forms = ['userLoginForm', 'userSignupForm', 'adminLoginForm'];
    
    tabs.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('active');
    });
    
    forms.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('active');
    });
    
    if (tab === 'user-login') {
        document.getElementById('tabUserLogin').classList.add('active');
        document.getElementById('userLoginForm').classList.add('active');
        generateLoginCaptcha();
    } else if (tab === 'user-signup') {
        document.getElementById('tabUserSignup').classList.add('active');
        document.getElementById('userSignupForm').classList.add('active');
        generateSignupCaptcha();
    } else if (tab === 'admin-login') {
        document.getElementById('tabAdminLogin').classList.add('active');
        document.getElementById('adminLoginForm').classList.add('active');
    }
}

// Toggle password visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = input.nextElementSibling;
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Check password strength
function checkPasswordStrength() {
    const password = document.getElementById('signupPassword').value;
    const strengthBar = document.getElementById('strengthBar');
    const strengthText = document.getElementById('strengthText');
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]/)) strength++;
    if (password.match(/[A-Z]/)) strength++;
    if (password.match(/[0-9]/)) strength++;
    if (password.match(/[^a-zA-Z0-9]/)) strength++;
    
    strengthBar.className = 'strength-bar';
    if (strength <= 2) {
        strengthBar.classList.add('weak');
        if (strengthText) strengthText.textContent = 'Weak password';
    } else if (strength <= 4) {
        strengthBar.classList.add('medium');
        if (strengthText) strengthText.textContent = 'Medium password';
    } else {
        strengthBar.classList.add('strong');
        if (strengthText) strengthText.textContent = 'Strong password';
    }
}

// Check password match
function checkPasswordMatch() {
    const password = document.getElementById('signupPassword').value;
    const confirm = document.getElementById('confirmPassword').value;
    const message = document.getElementById('passwordMatchMessage');
    
    if (confirm && password !== confirm) {
        message.textContent = 'Passwords do not match';
        message.classList.add('show');
        return false;
    } else {
        message.classList.remove('show');
        return true;
    }
}

// Check login attempts
function checkLoginAttempts(username) {
    const attempts = loginAttempts[username] || { count: 0, lockUntil: null };
    
    if (attempts.lockUntil && new Date() < new Date(attempts.lockUntil)) {
        const minutesLeft = Math.ceil((new Date(attempts.lockUntil) - new Date()) / 60000);
        const warningEl = document.getElementById('loginAttemptsLeft');
        if (warningEl) {
            warningEl.textContent = `Too many attempts. Please wait ${minutesLeft} minutes.`;
            warningEl.classList.add('show');
        }
        return false;
    }
    
    return true;
}

// Record failed attempt
function recordFailedAttempt(username) {
    const attempts = loginAttempts[username] || { count: 0, lockUntil: null };
    attempts.count++;
    
    if (attempts.count >= 5) {
        attempts.lockUntil = new Date(Date.now() + 60000);
        attempts.count = 0;
    }
    
    loginAttempts[username] = attempts;
    localStorage.setItem('loginAttempts', JSON.stringify(loginAttempts));
    
    const attemptsLeft = 5 - attempts.count;
    if (attemptsLeft > 0) {
        const warningEl = document.getElementById('loginAttemptsLeft');
        if (warningEl) {
            warningEl.textContent = `${attemptsLeft} attempts remaining`;
            warningEl.classList.add('show');
        }
    }
}

// User Login
function userLogin() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    if (!checkLoginAttempts(username)) return;
    
    if (!username || !password) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    const captchaDiv = document.getElementById('loginCaptcha');
    const correctAnswer = captchaDiv.getAttribute('data-answer');
    const userAnswer = document.getElementById('loginCaptchaInput').value;
    
    if (userAnswer !== correctAnswer) {
        showMessage('Incorrect CAPTCHA', 'error');
        generateLoginCaptcha();
        document.getElementById('loginCaptchaInput').value = '';
        return;
    }
    
    if (users[username] && users[username].password === password && users[username].role !== 'admin') {
        if (users[username].status === 'blocked') {
            showMessage('Your account has been blocked. Contact admin.', 'error');
            return;
        }
        
        const maintenance = localStorage.getItem('maintenanceMode') === 'true';
        if (maintenance) {
            showMessage('System is under maintenance. Please try later.', 'error');
            return;
        }
        
        currentUser = {
            username: username,
            email: users[username].email,
            role: 'student',
            profilePhoto: users[username].profilePhoto || null,
            lastLogin: new Date().toISOString()
        };
        
        if (rememberMe) {
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        } else {
            sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
        
        updateStudyStreak(username);
        logActivity(username, 'Login', 'Success');
        
        delete loginAttempts[username];
        localStorage.setItem('loginAttempts', JSON.stringify(loginAttempts));
        
        users[username].lastLogin = new Date().toISOString();
        localStorage.setItem('users', JSON.stringify(users));
        
        showMessage('Login successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    } else {
        recordFailedAttempt(username);
        logActivity(username, 'Login', 'Failed');
        showMessage('Invalid username or password', 'error');
        generateLoginCaptcha();
        document.getElementById('loginCaptchaInput').value = '';
    }
}

// User Signup
function userSignup() {
    const username = document.getElementById('signupUsername').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;
    
    if (!username || !email || !password || !confirmPassword) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    if (!agreeTerms) {
        showMessage('You must agree to the terms', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showMessage('Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage('Password must be at least 6 characters', 'error');
        return;
    }
    
    const captchaDiv = document.getElementById('signupCaptcha');
    const correctAnswer = captchaDiv.getAttribute('data-answer');
    const userAnswer = document.getElementById('signupCaptchaInput').value;
    
    if (userAnswer !== correctAnswer) {
        showMessage('Incorrect CAPTCHA', 'error');
        generateSignupCaptcha();
        document.getElementById('signupCaptchaInput').value = '';
        return;
    }
    
    if (users[username]) {
        showMessage('Username already exists', 'error');
        return;
    }
    
    users[username] = {
        password: password,
        email: email,
        role: 'student',
        status: 'active',
        memberSince: new Date().toLocaleDateString(),
        lastLogin: new Date().toISOString(),
        profilePhoto: null,
        studyStreak: 0,
        bookmarks: [],
        achievements: {
            topicExplorer: false,
            downloadMaster: false,
            studyStreak: false,
            firstLogin: true
        }
    };
    
    localStorage.setItem('users', JSON.stringify(users));
    
    currentUser = {
        username: username,
        email: email,
        role: 'student',
        profilePhoto: null,
        lastLogin: new Date().toISOString()
    };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    logActivity(username, 'Signup', 'Success');
    addNotification('Welcome to CloudNet Study! Start your learning journey today.');
    
    showMessage('Account created successfully! Redirecting...', 'success');
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1500);
}

// Admin Login
function adminLogin() {
    const username = document.getElementById('adminUsername').value.trim();
    const password = document.getElementById('adminPassword').value;
    
    if (!username || !password) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    if (users[username] && users[username].password === password && users[username].role === 'admin') {
        currentUser = {
            username: username,
            email: users[username].email,
            role: 'admin',
            profilePhoto: users[username].profilePhoto || null
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        logActivity(username, 'Admin Login', 'Success');
        
        showMessage('Admin login successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 1500);
    } else {
        logActivity(username, 'Admin Login', 'Failed');
        showMessage('Invalid admin credentials', 'error');
    }
}

// Logout
function logout() {
    logActivity(currentUser?.username || 'Unknown', 'Logout', 'Success');
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('currentUser');
    currentUser = null;
    showMessage('Logged out successfully', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

// Toggle user dropdown
function toggleUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');
    }
}

// Toggle admin dropdown
function toggleAdminDropdown() {
    const dropdown = document.getElementById('adminDropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');
    }
}

// Toggle notification center
function toggleNotificationCenter() {
    const center = document.getElementById('notificationCenter');
    if (center) {
        center.classList.toggle('show');
    }
}

// Show message
function showMessage(text, type = 'success') {
    let messageDiv = document.getElementById('message');
    if (!messageDiv) {
        messageDiv = document.createElement('div');
        messageDiv.id = 'message';
        messageDiv.className = 'message-toast';
        document.body.appendChild(messageDiv);
    }
    
    messageDiv.textContent = text;
    messageDiv.className = `message-toast ${type} show`;
    
    setTimeout(() => {
        messageDiv.classList.remove('show');
    }, 3000);
}

// Show confirm dialog
function showConfirm(title, message, onConfirm) {
    const dialogId = 'confirmDialog';
    let dialog = document.getElementById(dialogId);
    
    if (!dialog) {
        dialog = document.createElement('div');
        dialog.id = dialogId;
        dialog.className = 'confirm-dialog';
        document.body.appendChild(dialog);
    }
    
    dialog.innerHTML = `
        <h3>${title}</h3>
        <p>${message}</p>
        <div class="confirm-actions">
            <button class="confirm-btn cancel" onclick="closeConfirmDialog()">Cancel</button>
            <button class="confirm-btn confirm" onclick="executeConfirm()">Confirm</button>
        </div>
    `;
    
    dialog.style.display = 'block';
    window.confirmCallback = onConfirm;
}

function closeConfirmDialog() {
    const dialog = document.getElementById('confirmDialog');
    if (dialog) {
        dialog.style.display = 'none';
    }
}

function executeConfirm() {
    if (window.confirmCallback) {
        window.confirmCallback();
    }
    closeConfirmDialog();
}

// Show forgot password
function showForgotPassword() {
    const modal = document.getElementById('forgotPasswordModal');
    if (modal) {
        document.getElementById('resetUsername').value = '';
        modal.style.display = 'block';
    }
}

// Submit forgot password request
function submitForgotPasswordRequest() {
    const usernameOrEmail = document.getElementById('resetUsername').value.trim();
    if (!usernameOrEmail) {
        showMessage('Please enter username or email', 'error');
        return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || {};
    let foundUser = null;
    let foundUsername = null;
    for (let [uname, data] of Object.entries(users)) {
        if (uname === usernameOrEmail || data.email === usernameOrEmail) {
            foundUser = data;
            foundUsername = uname;
            break;
        }
    }

    if (!foundUser) {
        showMessage('User not found', 'error');
        return;
    }

    // Create request
    const request = {
        id: Date.now(),
        username: foundUsername,
        email: foundUser.email,
        requestedAt: new Date().toISOString(),
        status: 'pending'
    };

    passwordResetRequests = JSON.parse(localStorage.getItem('passwordResetRequests')) || [];
    passwordResetRequests.push(request);
    localStorage.setItem('passwordResetRequests', JSON.stringify(passwordResetRequests));

    // Notify admin via a special storage event (admin page will detect)
    localStorage.setItem('newPasswordResetRequest', Date.now().toString());

    showMessage('Password reset request sent to admin. You will be notified once approved.', 'success');
    closeModal('forgotPasswordModal');
}

// Change language
function changeLanguage(lang) {
    localStorage.setItem('language', lang);
    showMessage('Language changed!', 'success');
    setTimeout(() => location.reload(), 500);
}

// Log activity
function logActivity(username, action, status, details = '') {
    activities.unshift({
        timestamp: new Date().toISOString(),
        username: username,
        action: action,
        ip: '192.168.1.' + Math.floor(Math.random() * 255),
        status: status,
        details: details
    });
    
    if (activities.length > 1000) {
        activities = activities.slice(0, 1000);
    }
    
    localStorage.setItem('activities', JSON.stringify(activities));
}

// Add notification
function addNotification(message, type = 'info') {
    const notification = {
        id: Date.now(),
        message: message,
        type: type,
        time: new Date().toISOString(),
        read: false
    };
    
    userNotifications.unshift(notification);
    
    if (userNotifications.length > 50) {
        userNotifications = userNotifications.slice(0, 50);
    }
    
    localStorage.setItem('userNotifications', JSON.stringify(userNotifications));
    updateNotificationBadge();
    
    if (typeof loadNotifications === 'function') {
        loadNotifications();
    }
}

// Update notification badge
function updateNotificationBadge() {
    const badge = document.getElementById('notificationBadge');
    if (!badge) return;
    
    const unreadCount = userNotifications.filter(n => !n.read).length;
    if (unreadCount > 0) {
        badge.textContent = unreadCount;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

// Load notifications
function loadNotifications() {
    const list = document.getElementById('notificationList');
    if (!list) return;
    
    if (userNotifications.length === 0) {
        list.innerHTML = `
            <div class="empty-notifications">
                <i class="fas fa-bell-slash"></i>
                <p>No notifications</p>
            </div>
        `;
        return;
    }
    
    list.innerHTML = userNotifications.map(notif => `
        <div class="notification-item ${notif.read ? '' : 'unread'}" onclick="markNotificationRead(${notif.id})">
            <div class="notification-text">${notif.message}</div>
            <small class="notification-time">${new Date(notif.time).toLocaleString()}</small>
            <button class="delete-notification" onclick="deleteNotification(${notif.id}, event)"><i class="fas fa-times"></i></button>
        </div>
    `).join('');
}

// Mark notification as read
function markNotificationRead(id) {
    const notification = userNotifications.find(n => n.id === id);
    if (notification) {
        notification.read = true;
        localStorage.setItem('userNotifications', JSON.stringify(userNotifications));
        updateNotificationBadge();
        loadNotifications();
    }
}

// Delete notification
function deleteNotification(id, event) {
    event.stopPropagation();
    userNotifications = userNotifications.filter(n => n.id !== id);
    localStorage.setItem('userNotifications', JSON.stringify(userNotifications));
    updateNotificationBadge();
    loadNotifications();
}

// Clear all notifications
function clearAllNotifications() {
    userNotifications = [];
    localStorage.setItem('userNotifications', JSON.stringify(userNotifications));
    updateNotificationBadge();
    loadNotifications();
}

// Update study streak
function updateStudyStreak(username) {
    const today = new Date().toDateString();
    const lastLogin = studyStreak.lastLogin;
    
    if (!lastLogin) {
        studyStreak.count = 1;
    } else {
        const lastDate = new Date(lastLogin).toDateString();
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        
        if (lastDate === yesterday) {
            studyStreak.count++;
        } else if (lastDate !== today) {
            studyStreak.count = 1;
        }
    }
    
    studyStreak.lastLogin = today;
    localStorage.setItem('studyStreak', JSON.stringify(studyStreak));
    
    if (users[username]) {
        users[username].studyStreak = studyStreak.count;
        if (studyStreak.count >= 3) {
            users[username].achievements.studyStreak = true;
            addNotification('Congratulations! You earned the Study Streak achievement!');
        }
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// Track topic view
function trackTopicView(topic) {
    const today = new Date().toDateString();
    if (!topicViews[today]) {
        topicViews[today] = {};
    }
    topicViews[today][topic] = (topicViews[today][topic] || 0) + 1;
    localStorage.setItem('topicViews', JSON.stringify(topicViews));
    
    if (currentUser && users[currentUser.username]) {
        if (!users[currentUser.username].achievements.topicExplorer && 
            Object.keys(topicViews).length >= 5) {
            users[currentUser.username].achievements.topicExplorer = true;
            localStorage.setItem('users', JSON.stringify(users));
            addNotification('Congratulations! You earned the Topic Explorer achievement!');
        }
    }
}

// Get most viewed topics
function getMostViewedTopics() {
    const today = new Date().toDateString();
    const views = topicViews[today] || {};
    return Object.entries(views)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
}

// Open topic in resources
function openTopicInResources(topicName) {
    sessionStorage.setItem('viewTopic', topicName);
    window.location.href = 'resources.html';
}

// Initialize dashboard
function initDashboard() {
    const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (!user) {
        showMessage('Please login first', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
        return;
    }
    
    currentUser = JSON.parse(user);
    
    const maintenance = localStorage.getItem('maintenanceMode') === 'true';
    const maintenanceBanner = document.getElementById('maintenanceBanner');
    if (maintenanceBanner) {
        maintenanceBanner.style.display = maintenance ? 'flex' : 'none';
    }
    
    const welcomeUserName = document.getElementById('welcomeUserName');
    if (welcomeUserName) {
        welcomeUserName.textContent = currentUser.username;
    }
    
    const userNameDisplay = document.getElementById('userNameDisplay');
    if (userNameDisplay) {
        userNameDisplay.textContent = currentUser.username;
    }
    
    const welcomeIcon = document.getElementById('welcomeIcon');
    if (welcomeIcon) {
        const hour = new Date().getHours();
        if (hour < 12) {
            welcomeIcon.className = 'fas fa-sun';
        } else if (hour < 18) {
            welcomeIcon.className = 'fas fa-cloud-sun';
        } else {
            welcomeIcon.className = 'fas fa-moon';
        }
    }
    
    const studyStreakEl = document.getElementById('studyStreak');
    if (studyStreakEl) {
        studyStreakEl.textContent = studyStreak.count || 0;
    }
    
    const userProfilePhoto = document.getElementById('userProfilePhoto');
    if (userProfilePhoto) {
        userProfilePhoto.src = currentUser.profilePhoto || 'https://via.placeholder.com/30x30/2563eb/ffffff?text=U';
    }
    
    loadMostViewedTopics();
    loadTopics();
    loadQuickRefCards();
    loadUserAnnouncements();
    loadUserUploadedContent();
    updateNotificationBadge();
    loadNotifications();
    
    setInterval(() => {
        const newAnnouncements = JSON.parse(localStorage.getItem('announcements')) || [];
        const newUploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles')) || {
            cloud: [],
            os: [],
            c: [],
            networking: [],
            java: []
        };
        
        if (JSON.stringify(newAnnouncements) !== JSON.stringify(announcements)) {
            announcements = newAnnouncements;
            loadUserAnnouncements();
            addNotification('New announcement received!');
        }
        
        if (JSON.stringify(newUploadedFiles) !== JSON.stringify(uploadedFiles)) {
            uploadedFiles = newUploadedFiles;
            loadUserUploadedContent();
            addNotification('New study materials available!');
        }
    }, 5000);
}

// Load most viewed topics
function loadMostViewedTopics() {
    const mostViewed = getMostViewedTopics();
    const container = document.getElementById('mostViewedTopics');
    if (!container) return;
    
    if (mostViewed.length === 0) {
        container.innerHTML = '<p class="text-muted">No views yet today</p>';
        return;
    }
    
    container.innerHTML = mostViewed.map(([topic, views]) => `
        <div class="carousel-item" onclick="openTopicInResources('${topic}')">
            <i class="fas fa-chart-line"></i>
            <span>${topic}</span>
            <span class="view-count">${views} views</span>
        </div>
    `).join('');
}

// Load topics
function loadTopics() {
    const topics = {
        cloud: [
            { name: 'IaaS - Infrastructure as a Service', views: 145 },
            { name: 'PaaS - Platform as a Service', views: 132 },
            { name: 'SaaS - Software as a Service', views: 128 }
        ],
        os: [
            { name: 'Process Management', views: 98 },
            { name: 'Memory Management', views: 87 },
            { name: 'File Systems', views: 76 }
        ],
        c: [
            { name: 'C Basics', views: 156 },
            { name: 'Pointers', views: 143 },
            { name: 'Functions', views: 134 }
        ],
        java: [
            { name: 'Java OOP Principles', views: 112 },
            { name: 'Java Inheritance', views: 98 },
            { name: 'Java Polymorphism', views: 95 },
            { name: 'Java Encapsulation', views: 88 },
            { name: 'Java Abstraction', views: 84 }
        ],
        lan: [
            { name: 'LAN Topologies', views: 89 },
            { name: 'Network Components', views: 78 },
            { name: 'WLAN', views: 67 }
        ],
        wan: [
            { name: 'WAN Technologies', views: 56 },
            { name: 'WAN Protocols', views: 49 },
            { name: 'Internet Connections', views: 43 }
        ]
    };
    
    for (let [section, topicList] of Object.entries(topics)) {
        const container = document.getElementById(`${section}Topics`);
        if (!container) continue;
        
        let iconClass = 'fa-';
        if (section === 'cloud') iconClass += 'cloud';
        else if (section === 'os') iconClass += 'windows';
        else if (section === 'c') iconClass += 'code';
        else if (section === 'java') iconClass += 'java';
        else if (section === 'lan') iconClass += 'network-wired';
        else iconClass += 'globe';
        
        container.innerHTML = topicList.map(topic => `
            <div class="study-card">
                <div class="card-icon">
                    <i class="fas ${iconClass}"></i>
                </div>
                <h3>${topic.name}</h3>
                <div class="view-counter">
                    <i class="fas fa-eye"></i> ${topic.views} views today
                </div>
                <button class="card-link" onclick="openTopicInResources('${topic.name}')">
                    Learn More <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        `).join('');
    }
}

// Load quick reference cards
function loadQuickRefCards() {
    const container = document.getElementById('quickRefCards');
    if (!container) return;
    
    const refs = [
        { title: 'Cloud Models', desc: 'IaaS, PaaS, SaaS explained', topic: 'IaaS - Infrastructure as a Service' },
        { title: 'OS Concepts', desc: 'Process, Memory, File systems', topic: 'Process Management' },
        { title: 'C Basics', desc: 'Variables, Pointers, Functions', topic: 'C Basics' },
        { title: 'Java OOP', desc: 'Encapsulation, Inheritance, Polymorphism', topic: 'Java OOP Principles' },
        { title: 'Network Types', desc: 'LAN, WAN, MAN, WLAN', topic: 'LAN Topologies' }
    ];
    
    container.innerHTML = refs.map(ref => `
        <div class="ref-card">
            <h4>${ref.title}</h4>
            <p>${ref.desc}</p>
            <button class="mini-btn" onclick="openTopicInResources('${ref.topic}')">
                View <i class="fas fa-arrow-right"></i>
            </button>
        </div>
    `).join('');
}

// Load user announcements
function loadUserAnnouncements() {
    const container = document.getElementById('announcementsContainer');
    if (!container) return;
    
    const announcements = JSON.parse(localStorage.getItem('announcements')) || [];
    const activeAnnouncements = announcements.filter(a => !a.deleted);
    
    if (activeAnnouncements.length === 0) {
        container.style.display = 'none';
        return;
    }
    
    container.style.display = 'flex';
    
    container.innerHTML = activeAnnouncements.map((a, index) => {
        const gradients = [
            'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
        ];
        
        const randomGradient = gradients[index % gradients.length];
        
        return `
            <div class="announcement-card" style="background: ${randomGradient}" data-id="${a.id || index}">
                <div class="announcement-header">
                    <h3>
                        <i class="fas fa-bullhorn"></i> 
                        ANNOUNCEMENT
                    </h3>
                    <div class="date-tag">
                        <i class="far fa-calendar-alt"></i>
                        ${new Date(a.date).toLocaleDateString()}
                    </div>
                </div>
                <div class="announcement-content">
                    <div class="announcement-message">
                        ${a.text}
                    </div>
                </div>
                <div class="announcement-footer">
                    <div class="posted-by">
                        <i class="fas fa-user-shield"></i>
                        ${a.postedBy || 'Admin'}
                    </div>
                    <button class="close-btn" onclick="dismissUserAnnouncement('${a.id}')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="message-received-badge">
                    <i class="fas fa-bell"></i> NEW
                </div>
            </div>
        `;
    }).join('');
}

// Dismiss user announcement
function dismissUserAnnouncement(announcementId) {
    const announcements = JSON.parse(localStorage.getItem('announcements')) || [];
    const announcement = announcements.find(a => a.id == announcementId);
    
    if (announcement) {
        addNotification(`Announcement dismissed: ${announcement.text}`);
        
        const filtered = announcements.filter(a => a.id != announcementId);
        localStorage.setItem('announcements', JSON.stringify(filtered));
        loadUserAnnouncements();
    }
}

// Load user uploaded content
function loadUserUploadedContent() {
    const sections = ['cloud', 'os', 'c', 'java', 'networking'];
    const uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles')) || {
        cloud: [],
        os: [],
        c: [],
        java: [],
        networking: []
    };
    
    sections.forEach(section => {
        const container = document.getElementById(`${section}UploadedContent`);
        if (!container) return;
        
        const files = uploadedFiles[section] || [];
        if (files.length === 0) {
            container.style.display = 'none';
            return;
        }
        
        container.style.display = 'block';
        container.innerHTML = `
            <h4><i class="fas fa-book-open"></i> Available Resources</h4>
            ${files.map((file, index) => `
                <div class="content-file-item">
                    <span>
                        <i class="fas fa-file-pdf"></i>
                        ${file.name}
                    </span>
                    <button onclick="downloadDocument('${file.name}', '${section}', ${index})">
                        <i class="fas fa-download"></i> Download
                    </button>
                </div>
            `).join('')}
        `;
    });
}

// Download document
function downloadDocument(fileName, category, index) {
    const uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles')) || {};
    const files = uploadedFiles[category] || [];
    const file = files[index];
    
    if (!file) {
        showMessage('File not found', 'error');
        return;
    }
    
    // Create sample content
    const content = generatePDFContent(fileName);
    
    const blob = new Blob([content], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName.endsWith('.pdf') ? fileName : fileName + '.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showMessage(`Downloading ${fileName}...`, 'success');
    logActivity(currentUser?.username || 'User', `Downloaded: ${fileName}`, 'Success');
    
    // Update download master achievement
    const users = JSON.parse(localStorage.getItem('users')) || {};
    if (currentUser && users[currentUser.username]) {
        users[currentUser.username].achievements.downloadMaster = true;
        localStorage.setItem('users', JSON.stringify(users));
        addNotification('Congratulations! You earned the Download Master achievement!');
    }
}

// Generate PDF content
function generatePDFContent(fileName) {
    return `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 595 842] /Contents 5 0 R >>
endobj
4 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
5 0 obj
<< /Length 44 >>
stream
BT /F1 24 Tf 100 700 Td (${fileName}) Tj ET
BT /F1 14 Tf 100 650 Td (Study Material from CloudNet) Tj ET
BT /F1 12 Tf 100 600 Td (Prepared by CloudNet Study) Tj ET
endstream
endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000056 00000 n 
0000000111 00000 n 
0000000212 00000 n 
0000000270 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
382
%%EOF`;
}

// Study timer
let timerInterval;
let timerSeconds = 25 * 60;
let timerRunning = false;

function startTimer() {
    if (timerRunning) return;
    timerRunning = true;
    
    timerInterval = setInterval(() => {
        timerSeconds--;
        const mins = Math.floor(timerSeconds / 60);
        const secs = timerSeconds % 60;
        const timerDisplay = document.getElementById('timerDisplay');
        if (timerDisplay) {
            timerDisplay.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        
        if (timerSeconds <= 0) {
            clearInterval(timerInterval);
            timerRunning = false;
            showMessage('Study session complete! 🎉');
            addNotification('Great job! You completed a study session!');
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerInterval);
    timerRunning = false;
}

function resetTimer() {
    clearInterval(timerInterval);
    timerRunning = false;
    timerSeconds = 25 * 60;
    const timerDisplay = document.getElementById('timerDisplay');
    if (timerDisplay) {
        timerDisplay.textContent = '25:00';
    }
}

// Profile functions
function showProfileSettings() {
    const modal = document.getElementById('profileModal');
    const currentUsername = document.getElementById('currentUsername');
    const profilePreview = document.getElementById('profilePhotoPreview');
    
    if (modal) modal.style.display = 'block';
    if (currentUsername && currentUser) currentUsername.value = currentUser.username;
    if (profilePreview && currentUser?.profilePhoto) {
        profilePreview.src = currentUser.profilePhoto;
    }
}

function showChangeUsername() {
    showProfileSettings();
}

function showChangePassword() {
    showProfileSettings();
}

function previewPhoto(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const preview = document.getElementById('profilePhotoPreview');
            if (preview) preview.src = e.target.result;
            
            if (currentUser) {
                currentUser.profilePhoto = e.target.result;
                users[currentUser.username].profilePhoto = e.target.result;
                localStorage.setItem('users', JSON.stringify(users));
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                
                const userPhoto = document.getElementById('userProfilePhoto');
                if (userPhoto) userPhoto.src = e.target.result;
            }
            showMessage('Profile photo updated');
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function removePhoto() {
    const preview = document.getElementById('profilePhotoPreview');
    if (preview) preview.src = 'https://via.placeholder.com/100x100/2563eb/ffffff?text=U';
    
    if (currentUser) {
        currentUser.profilePhoto = null;
        users[currentUser.username].profilePhoto = null;
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        const userPhoto = document.getElementById('userProfilePhoto');
        if (userPhoto) userPhoto.src = 'https://via.placeholder.com/30x30/2563eb/ffffff?text=U';
    }
    showMessage('Profile photo removed');
}

function updateUsername() {
    const newUsername = document.getElementById('newUsername')?.value.trim();
    if (!newUsername) {
        showMessage('Please enter new username', 'error');
        return;
    }
    
    if (users[newUsername]) {
        showMessage('Username already taken', 'error');
        return;
    }
    
    showConfirm(
        'Change Username',
        `Are you sure you want to change your username to "${newUsername}"?`,
        function() {
            users[newUsername] = { ...users[currentUser.username] };
            delete users[currentUser.username];
            currentUser.username = newUsername;
            
            localStorage.setItem('users', JSON.stringify(users));
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            showMessage('Username updated successfully');
            setTimeout(() => location.reload(), 1500);
        }
    );
}

function updatePassword() {
    const current = document.getElementById('currentPassword')?.value;
    const newPass = document.getElementById('newPassword')?.value;
    const confirm = document.getElementById('confirmNewPassword')?.value;
    
    if (!current || !newPass || !confirm) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    if (users[currentUser.username].password !== current) {
        showMessage('Current password is incorrect', 'error');
        return;
    }
    
    if (newPass !== confirm) {
        showMessage('New passwords do not match', 'error');
        return;
    }
    
    if (newPass.length < 6) {
        showMessage('Password must be at least 6 characters', 'error');
        return;
    }
    
    showConfirm(
        'Change Password',
        'Are you sure you want to change your password?',
        function() {
            users[currentUser.username].password = newPass;
            localStorage.setItem('users', JSON.stringify(users));
            showMessage('Password updated successfully');
            
            document.getElementById('currentPassword').value = '';
            document.getElementById('newPassword').value = '';
            document.getElementById('confirmNewPassword').value = '';
            
            closeModal('profileModal');
        }
    );
}

// Close modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Show bookmarks
function showBookmarks() {
    if (!currentUser) {
        showMessage('Please login to view bookmarks', 'warning');
        return;
    }
    
    const bookmarks = users[currentUser.username]?.bookmarks || [];
    
    if (bookmarks.length === 0) {
        showMessage('No bookmarks yet. Start bookmarking topics!', 'info');
        return;
    }
    
    let bookmarksHTML = '<div class="study-tools-content show"><h3><i class="fas fa-bookmark"></i> Your Bookmarks</h3><div class="tools-grid">';
    
    bookmarks.forEach(bookmark => {
        bookmarksHTML += `
            <div class="tool-item" onclick="openTopicInResources('${bookmark}')">
                <i class="fas fa-book-open"></i>
                <h4>${bookmark}</h4>
                <p>Click to view notes</p>
            </div>
        `;
    });
    
    bookmarksHTML += '</div></div>';
    
    const existingTools = document.querySelector('.study-tools-content');
    if (existingTools) {
        existingTools.remove();
    }
    
    const container = document.querySelector('.main-container');
    if (container) {
        container.insertAdjacentHTML('beforeend', bookmarksHTML);
    }
}

// Show notes
function showNotes() {
    const userNotes = JSON.parse(localStorage.getItem('userNotes')) || [];
    const myNotes = userNotes.filter(note => note.username === currentUser?.username);
    
    if (myNotes.length === 0) {
        showMessage('No personal notes yet. Notes feature coming soon!', 'info');
        return;
    }
    
    let notesHTML = `
        <div class="study-tools-content show">
            <h3><i class="fas fa-sticky-note"></i> My Notes</h3>
            <div class="notes-list">
    `;
    
    myNotes.forEach(note => {
        notesHTML += `
            <div class="note-item">
                <h4>${note.title}</h4>
                <p>${note.content.substring(0, 100)}...</p>
                <div class="note-meta">
                    <span>${new Date(note.createdAt).toLocaleDateString()}</span>
                </div>
            </div>
        `;
    });
    
    notesHTML += '</div></div>';
    
    const existingTools = document.querySelector('.study-tools-content');
    if (existingTools) {
        existingTools.remove();
    }
    
    const container = document.querySelector('.main-container');
    if (container) {
        container.insertAdjacentHTML('beforeend', notesHTML);
    }
}

// Show progress
function showProgress() {
    if (!currentUser) {
        showMessage('Please login to view progress', 'warning');
        return;
    }
    
    const topicsViewed = Object.values(topicViews).reduce((acc, day) => {
        return acc + Object.keys(day).length;
    }, 0);
    
    const progress = Math.min(Math.floor((topicsViewed / 50) * 100), 100);
    
    let progressHTML = `
        <div class="study-tools-content show">
            <h3><i class="fas fa-chart-line"></i> Your Learning Progress</h3>
            <div style="padding: 20px;">
                <div style="margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                        <span>Overall Progress</span>
                        <span>${progress}%</span>
                    </div>
                    <div style="height: 10px; background: var(--border-color); border-radius: 5px; overflow: hidden;">
                        <div style="height: 100%; width: ${progress}%; background: var(--primary-color); transition: width 0.3s;"></div>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">
                    <div class="tool-item" style="cursor: default;">
                        <i class="fas fa-eye"></i>
                        <h4>${topicsViewed}</h4>
                        <p>Topics Viewed</p>
                    </div>
                    <div class="tool-item" style="cursor: default;">
                        <i class="fas fa-fire"></i>
                        <h4>${studyStreak.count || 0}</h4>
                        <p>Day Streak</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    const existingTools = document.querySelector('.study-tools-content');
    if (existingTools) {
        existingTools.remove();
    }
    
    const container = document.querySelector('.main-container');
    if (container) {
        container.insertAdjacentHTML('beforeend', progressHTML);
    }
}

// Show achievements
function showAchievements() {
    if (!currentUser) {
        showMessage('Please login to view achievements', 'warning');
        return;
    }
    
    const userData = users[currentUser.username] || {};
    const achievements = userData.achievements || {
        firstLogin: true,
        studyStreak: false,
        topicExplorer: false,
        downloadMaster: false
    };
    
    const starRating = userData.starRating || 0;
    
    let achievementsHTML = `
        <div class="study-tools-content show">
            <h3><i class="fas fa-trophy"></i> Your Achievements</h3>
            
            <div class="star-rating-container">
                <div class="star-rating">
                    ${[1,2,3,4,5].map(star => `
                        <i class="fas fa-star star ${star <= starRating ? 'active' : ''}"></i>
                    `).join('')}
                </div>
                <div class="rating-value">${starRating}/5</div>
                <div class="rating-text">Study Excellence Rating</div>
            </div>
            
            <div class="achievements-grid">
                <div class="achievement-item ${achievements.firstLogin ? 'earned' : ''}">
                    <i class="fas fa-sign-in-alt"></i>
                    <h4>First Login</h4>
                    <p>${achievements.firstLogin ? 'Earned!' : 'Not yet'}</p>
                </div>
                <div class="achievement-item ${achievements.studyStreak ? 'earned' : ''}">
                    <i class="fas fa-fire"></i>
                    <h4>Study Streak</h4>
                    <p>${achievements.studyStreak ? 'Earned!' : '3 days needed'}</p>
                </div>
                <div class="achievement-item ${achievements.topicExplorer ? 'earned' : ''}">
                    <i class="fas fa-book-open"></i>
                    <h4>Topic Explorer</h4>
                    <p>${achievements.topicExplorer ? 'Earned!' : 'View 5 topics'}</p>
                </div>
                <div class="achievement-item ${achievements.downloadMaster ? 'earned' : ''}">
                    <i class="fas fa-download"></i>
                    <h4>Download Master</h4>
                    <p>${achievements.downloadMaster ? 'Earned!' : 'Download a resource'}</p>
                </div>
            </div>
        </div>
    `;
    
    const existingTools = document.querySelector('.study-tools-content');
    if (existingTools) {
        existingTools.remove();
    }
    
    const container = document.querySelector('.main-container');
    if (container) {
        container.insertAdjacentHTML('beforeend', achievementsHTML);
    }
}

// Export functions
window.switchAuthTab = switchAuthTab;
window.togglePassword = togglePassword;
window.userLogin = userLogin;
window.userSignup = userSignup;
window.adminLogin = adminLogin;
window.logout = logout;
window.toggleUserDropdown = toggleUserDropdown;
window.toggleAdminDropdown = toggleAdminDropdown;
window.toggleNotificationCenter = toggleNotificationCenter;
window.showProfileSettings = showProfileSettings;
window.showChangeUsername = showChangeUsername;
window.showChangePassword = showChangePassword;
window.previewPhoto = previewPhoto;
window.removePhoto = removePhoto;
window.updateUsername = updateUsername;
window.updatePassword = updatePassword;
window.closeModal = closeModal;
window.showForgotPassword = showForgotPassword;
window.submitForgotPasswordRequest = submitForgotPasswordRequest;
window.checkPasswordStrength = checkPasswordStrength;
window.checkPasswordMatch = checkPasswordMatch;
window.changeLanguage = changeLanguage;
window.trackTopicView = trackTopicView;
window.openTopicInResources = openTopicInResources;
window.startTimer = startTimer;
window.pauseTimer = pauseTimer;
window.resetTimer = resetTimer;
window.showBookmarks = showBookmarks;
window.showNotes = showNotes;
window.showProgress = showProgress;
window.showAchievements = showAchievements;
window.downloadDocument = downloadDocument;
window.dismissUserAnnouncement = dismissUserAnnouncement;
window.generateLoginCaptcha = generateLoginCaptcha;
window.generateSignupCaptcha = generateSignupCaptcha;
window.addNotification = addNotification;
window.markNotificationRead = markNotificationRead;
window.deleteNotification = deleteNotification;
window.clearAllNotifications = clearAllNotifications;
window.showConfirm = showConfirm;
window.closeConfirmDialog = closeConfirmDialog;
window.executeConfirm = executeConfirm;