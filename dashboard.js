// Dashboard specific functions
console.log('Dashboard loaded');

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('dashboard.html')) {
        initDashboard();
    }
});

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
    
    // Check maintenance mode
    const maintenance = localStorage.getItem('maintenanceMode') === 'true';
    const maintenanceBanner = document.getElementById('maintenanceBanner');
    if (maintenanceBanner) {
        maintenanceBanner.style.display = maintenance ? 'flex' : 'none';
    }
    
    // Update welcome message
    const welcomeUserName = document.getElementById('welcomeUserName');
    if (welcomeUserName) {
        welcomeUserName.textContent = currentUser.username;
    }
    
    const userNameDisplay = document.getElementById('userNameDisplay');
    if (userNameDisplay) {
        userNameDisplay.textContent = currentUser.username;
    }
    
    // Update welcome icon based on time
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
    
    // Load study streak
    loadStudyStreak();
    
    // Load profile photo
    const userProfilePhoto = document.getElementById('userProfilePhoto');
    if (userProfilePhoto) {
        userProfilePhoto.src = currentUser.profilePhoto || 'https://via.placeholder.com/30x30/2563eb/ffffff?text=U';
    }
    
    // Load all dashboard components
    loadMostViewedTopics();
    loadTopics();
    loadQuickRefCards();
    loadUserAnnouncements();
    loadUserUploadedContent();
    loadUserNotifications();
    updateNotificationBadge();
    
    // Set up real-time updates
    setupRealtimeUpdates();
}

// Load study streak
function loadStudyStreak() {
    const studyStreakEl = document.getElementById('studyStreak');
    if (studyStreakEl) {
        const streak = JSON.parse(localStorage.getItem('studyStreak')) || { count: 0 };
        studyStreakEl.textContent = streak.count || 0;
    }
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

// Get most viewed topics
function getMostViewedTopics() {
    const topicViews = JSON.parse(localStorage.getItem('topicViews')) || {};
    const today = new Date().toDateString();
    const views = topicViews[today] || {};
    return Object.entries(views)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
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

// Set up real-time updates
function setupRealtimeUpdates() {
    setInterval(() => {
        const newAnnouncements = JSON.parse(localStorage.getItem('announcements')) || [];
        const currentAnnouncements = JSON.parse(localStorage.getItem('announcements')) || [];
        
        if (JSON.stringify(newAnnouncements) !== JSON.stringify(currentAnnouncements)) {
            loadUserAnnouncements();
            addNotification('New announcement received!');
        }
        
        const newUploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles')) || {};
        loadUserUploadedContent();
    }, 5000);
}

// Load user notifications
function loadUserNotifications() {
    if (!currentUser) return;
    
    const notificationsKey = `notifications_${currentUser.username}`;
    const notifications = JSON.parse(localStorage.getItem(notificationsKey)) || [];
    
    const badge = document.getElementById('notificationBadge');
    if (badge) {
        const unreadCount = notifications.filter(n => !n.read).length;
        badge.textContent = unreadCount;
        badge.style.display = unreadCount > 0 ? 'flex' : 'none';
    }
}

// Update notification badge
function updateNotificationBadge() {
    if (!currentUser) return;
    
    const notificationsKey = `notifications_${currentUser.username}`;
    const notifications = JSON.parse(localStorage.getItem(notificationsKey)) || [];
    
    const badge = document.getElementById('notificationBadge');
    if (badge) {
        const unreadCount = notifications.filter(n => !n.read).length;
        badge.textContent = unreadCount;
        badge.style.display = unreadCount > 0 ? 'flex' : 'none';
    }
}

// Toggle notification center
function toggleNotificationCenter() {
    const center = document.getElementById('notificationCenter');
    if (center) {
        center.classList.toggle('show');
        if (center.classList.contains('show')) {
            loadNotificationsInCenter();
        }
    }
}

// Load notifications in center
function loadNotificationsInCenter() {
    if (!currentUser) return;
    
    const list = document.getElementById('notificationList');
    if (!list) return;
    
    const notificationsKey = `notifications_${currentUser.username}`;
    const notifications = JSON.parse(localStorage.getItem(notificationsKey)) || [];
    
    if (notifications.length === 0) {
        list.innerHTML = `
            <div class="empty-notifications">
                <i class="fas fa-bell-slash"></i>
                <p>No notifications</p>
            </div>
        `;
        return;
    }
    
    list.innerHTML = notifications.map(notif => `
        <div class="notification-item ${notif.read ? '' : 'unread'}" onclick="markNotificationRead(${notif.id})">
            <div class="notification-text">${notif.message}</div>
            <small class="notification-time">${new Date(notif.time).toLocaleString()}</small>
            <button class="delete-notification" onclick="deleteNotification(${notif.id}, event)"><i class="fas fa-times"></i></button>
        </div>
    `).join('');
}

// Mark notification as read
function markNotificationRead(id) {
    if (!currentUser) return;
    
    const notificationsKey = `notifications_${currentUser.username}`;
    const notifications = JSON.parse(localStorage.getItem(notificationsKey)) || [];
    
    const notification = notifications.find(n => n.id === id);
    if (notification) {
        notification.read = true;
        localStorage.setItem(notificationsKey, JSON.stringify(notifications));
        updateNotificationBadge();
        loadNotificationsInCenter();
    }
}

// Delete notification
function deleteNotification(id, event) {
    event.stopPropagation();
    
    if (!currentUser) return;
    
    const notificationsKey = `notifications_${currentUser.username}`;
    let notifications = JSON.parse(localStorage.getItem(notificationsKey)) || [];
    
    notifications = notifications.filter(n => n.id !== id);
    localStorage.setItem(notificationsKey, JSON.stringify(notifications));
    
    updateNotificationBadge();
    loadNotificationsInCenter();
}

// Clear all notifications
function clearAllNotifications() {
    if (!currentUser) return;
    
    const notificationsKey = `notifications_${currentUser.username}`;
    localStorage.setItem(notificationsKey, JSON.stringify([]));
    
    updateNotificationBadge();
    loadNotificationsInCenter();
    showMessage('All notifications cleared');
}

// Add notification
function addNotification(message) {
    if (!currentUser) return;
    
    const notificationsKey = `notifications_${currentUser.username}`;
    const notifications = JSON.parse(localStorage.getItem(notificationsKey)) || [];
    
    notifications.unshift({
        id: Date.now(),
        message: message,
        time: new Date().toISOString(),
        read: false
    });
    
    localStorage.setItem(notificationsKey, JSON.stringify(notifications));
    updateNotificationBadge();
}

// Show bookmarks
function showBookmarks() {
    if (!currentUser) {
        showMessage('Please login to view bookmarks', 'warning');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users')) || {};
    const bookmarks = users[currentUser.username]?.bookmarks || [];
    
    const modal = document.getElementById('bookmarksModal');
    const list = document.getElementById('bookmarksList');
    
    if (bookmarks.length === 0) {
        list.innerHTML = `
            <div class="no-notes-message">
                <i class="fas fa-bookmark"></i>
                <p>No bookmarks yet</p>
                <small>Bookmark topics from Resources page</small>
            </div>
        `;
    } else {
        list.innerHTML = bookmarks.map(bookmark => `
            <div class="note-item" onclick="openTopicInResources('${bookmark}')">
                <div class="note-item-header">
                    <h4>${bookmark}</h4>
                    <button class="delete-note-btn" onclick="event.stopPropagation(); removeBookmark('${bookmark}')" title="Remove Bookmark">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <p>Click to view in Resources</p>
            </div>
        `).join('');
    }
    
    modal.style.display = 'block';
}

// Remove bookmark
function removeBookmark(topic) {
    if (!currentUser) return;
    
    showConfirm(
        'Remove Bookmark',
        `Remove bookmark for "${topic}"?`,
        function() {
            const users = JSON.parse(localStorage.getItem('users')) || {};
            const bookmarks = users[currentUser.username]?.bookmarks || [];
            
            users[currentUser.username].bookmarks = bookmarks.filter(b => b !== topic);
            localStorage.setItem('users', JSON.stringify(users));
            
            showMessage(`Removed bookmark: ${topic}`, 'success');
            showBookmarks(); // Refresh modal
        }
    );
}

// Show notes - Professional redesign with delete option
function showNotes() {
    const modal = document.getElementById('notesModal');
    const list = document.getElementById('userNotesList');
    
    const userNotes = JSON.parse(localStorage.getItem('userNotes')) || [];
    const myNotes = userNotes.filter(note => note.username === currentUser?.username);
    
    if (myNotes.length === 0) {
        list.innerHTML = `
            <div class="no-notes-message">
                <i class="fas fa-sticky-note"></i>
                <p>No personal notes yet</p>
                <small>Click "Add New Note" to create one</small>
            </div>
        `;
    } else {
        list.innerHTML = myNotes.map((note, index) => {
            const originalIndex = userNotes.findIndex(n => n.id === note.id);
            return `
            <div class="note-item professional-note-item" onclick="viewUserNote(${originalIndex})">
                <div class="note-item-header">
                    <div class="note-title-section">
                        <h4>${note.title}</h4>
                        <span class="note-topic-badge">${note.topic || 'General'}</span>
                    </div>
                    <div class="note-actions">
                        <button class="edit-note-btn" onclick="event.stopPropagation(); editUserNote(${originalIndex})" title="Edit Note">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="delete-note-btn" onclick="event.stopPropagation(); deleteUserNoteFromList(${originalIndex}, '${note.title}')" title="Delete Note">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <p class="note-preview">${note.content.substring(0, 120)}${note.content.length > 120 ? '...' : ''}</p>
                <div class="note-meta">
                    <span><i class="far fa-calendar-alt"></i> ${new Date(note.createdAt).toLocaleDateString()}</span>
                    <span><i class="far fa-clock"></i> ${new Date(note.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
            </div>
        `}).join('');
    }
    
    // Add CSS for professional note styling
    addNoteStyles();
    
    modal.style.display = 'block';
}

// Add professional note styles dynamically
function addNoteStyles() {
    const styleId = 'professional-note-styles';
    if (document.getElementById(styleId)) return;
    
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
        .professional-note-item {
            cursor: pointer;
            transition: all 0.3s ease;
            border-left: 4px solid var(--primary-color);
            margin-bottom: 15px;
            padding: 15px;
            background: var(--card-bg);
            border-radius: 10px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .professional-note-item:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 16px rgba(0,0,0,0.1);
        }
        
        .note-item-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
        }
        
        .note-title-section {
            display: flex;
            align-items: center;
            gap: 10px;
            flex-wrap: wrap;
        }
        
        .note-title-section h4 {
            margin: 0;
            color: var(--text-primary);
            font-size: 16px;
            font-weight: 600;
        }
        
        .note-topic-badge {
            background: var(--primary-color);
            color: white;
            padding: 4px 10px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 500;
            letter-spacing: 0.3px;
        }
        
        .note-actions {
            display: flex;
            gap: 8px;
        }
        
        .edit-note-btn, .delete-note-btn {
            background: none;
            border: none;
            width: 32px;
            height: 32px;
            border-radius: 6px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s ease;
            color: var(--text-secondary);
        }
        
        .edit-note-btn {
            background: rgba(37, 99, 235, 0.1);
            color: var(--primary-color);
        }
        
        .edit-note-btn:hover {
            background: var(--primary-color);
            color: white;
        }
        
        .delete-note-btn {
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
        }
        
        .delete-note-btn:hover {
            background: #ef4444;
            color: white;
        }
        
        .note-preview {
            color: var(--text-secondary);
            font-size: 13px;
            line-height: 1.5;
            margin: 0 0 12px 0;
            padding-right: 20px;
        }
        
        .note-meta {
            display: flex;
            gap: 15px;
            font-size: 11px;
            color: var(--text-muted);
            border-top: 1px solid var(--border-color);
            padding-top: 10px;
        }
        
        .note-meta i {
            margin-right: 4px;
            font-size: 10px;
        }
        
        .no-notes-message {
            text-align: center;
            padding: 40px;
            color: var(--text-muted);
        }
        
        .no-notes-message i {
            font-size: 48px;
            margin-bottom: 15px;
            opacity: 0.5;
        }
        
        .no-notes-message p {
            font-size: 16px;
            margin-bottom: 5px;
        }
        
        .no-notes-message small {
            font-size: 13px;
            opacity: 0.7;
        }
    `;
    
    document.head.appendChild(style);
}

// Delete user note from list with confirmation
function deleteUserNoteFromList(index, title) {
    showConfirm(
        'Delete Note',
        `Are you sure you want to delete note "${title}"? This action cannot be undone.`,
        function() {
            const userNotes = JSON.parse(localStorage.getItem('userNotes')) || [];
            userNotes.splice(index, 1);
            localStorage.setItem('userNotes', JSON.stringify(userNotes));
            
            showMessage('Note deleted successfully', 'success');
            showNotes(); // Refresh the notes modal
        }
    );
}

// Show add note form
function showAddNoteForm() {
    closeModal('notesModal');
    const modal = document.getElementById('addNoteModal');
    
    // Reset form and ensure correct save button
    document.getElementById('noteTitleInput').value = '';
    document.getElementById('noteContentInput').value = '';
    document.getElementById('noteTopicSelect').value = 'General';
    
    const saveBtn = document.querySelector('#addNoteModal .profile-btn');
    saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Note';
    saveBtn.setAttribute('onclick', 'saveUserNote()');
    
    delete window.editingNoteIndex;
    
    modal.style.display = 'block';
}

// Save user note
function saveUserNote() {
    const title = document.getElementById('noteTitleInput')?.value.trim();
    const content = document.getElementById('noteContentInput')?.value.trim();
    const topic = document.getElementById('noteTopicSelect')?.value;
    
    if (!title || !content) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    const userNotes = JSON.parse(localStorage.getItem('userNotes')) || [];
    
    userNotes.push({
        id: Date.now(),
        username: currentUser.username,
        title: title,
        content: content,
        topic: topic,
        createdAt: new Date().toISOString()
    });
    
    localStorage.setItem('userNotes', JSON.stringify(userNotes));
    
    document.getElementById('noteTitleInput').value = '';
    document.getElementById('noteContentInput').value = '';
    
    closeModal('addNoteModal');
    showMessage('Note saved successfully', 'success');
    showNotes(); // Refresh notes modal
}

// View user note
function viewUserNote(index) {
    const userNotes = JSON.parse(localStorage.getItem('userNotes')) || [];
    const note = userNotes[index];
    
    if (!note) return;
    
    const modal = document.getElementById('noteViewerModal');
    const content = document.getElementById('noteViewerContent');
    
    content.innerHTML = `
        <div class="topic-detail-header" style="margin-bottom: 20px;">
            <i class="fas fa-sticky-note" style="font-size: 40px;"></i>
            <div>
                <h2 style="margin: 0 0 5px 0;">${note.title}</h2>
                <div style="display: flex; gap: 10px; align-items: center;">
                    <span class="note-topic-badge">${note.topic || 'General'}</span>
                    <small><i class="far fa-calendar-alt"></i> ${new Date(note.createdAt).toLocaleString()}</small>
                </div>
            </div>
        </div>
        
        <div style="padding: 25px; background: var(--bg-primary); border-radius: 12px; line-height: 1.8; margin: 20px 0;">
            ${note.content.replace(/\n/g, '<br>')}
        </div>
        
        <div style="display: flex; gap: 15px; margin-top: 30px;">
            <button class="resource-btn primary" onclick="editUserNote(${index})" style="flex: 1;">
                <i class="fas fa-edit"></i> Edit Note
            </button>
            <button class="resource-btn secondary" onclick="deleteUserNoteFromViewer(${index})" style="flex: 1;">
                <i class="fas fa-trash"></i> Delete Note
            </button>
        </div>
    `;
    
    modal.style.display = 'block';
}

// Delete user note from viewer
function deleteUserNoteFromViewer(index) {
    const userNotes = JSON.parse(localStorage.getItem('userNotes')) || [];
    const note = userNotes[index];
    
    showConfirm(
        'Delete Note',
        `Are you sure you want to delete note "${note.title}"?`,
        function() {
            userNotes.splice(index, 1);
            localStorage.setItem('userNotes', JSON.stringify(userNotes));
            
            closeModal('noteViewerModal');
            showMessage('Note deleted successfully', 'success');
            showNotes(); // Refresh notes list
        }
    );
}

// Edit user note
function editUserNote(index) {
    const userNotes = JSON.parse(localStorage.getItem('userNotes')) || [];
    const note = userNotes[index];
    
    if (!note) return;
    
    closeModal('noteViewerModal');
    
    const modal = document.getElementById('addNoteModal');
    document.getElementById('noteTitleInput').value = note.title;
    document.getElementById('noteContentInput').value = note.content;
    document.getElementById('noteTopicSelect').value = note.topic;
    
    // Store edit index
    window.editingNoteIndex = index;
    
    // Change save button
    const saveBtn = document.querySelector('#addNoteModal .profile-btn');
    saveBtn.innerHTML = '<i class="fas fa-sync"></i> Update Note';
    saveBtn.setAttribute('onclick', 'updateUserNote()');
    
    modal.style.display = 'block';
}

// Update user note
function updateUserNote() {
    const index = window.editingNoteIndex;
    if (index === undefined) return;
    
    const title = document.getElementById('noteTitleInput')?.value.trim();
    const content = document.getElementById('noteContentInput')?.value.trim();
    const topic = document.getElementById('noteTopicSelect')?.value;
    
    if (!title || !content) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    const userNotes = JSON.parse(localStorage.getItem('userNotes')) || [];
    
    userNotes[index] = {
        ...userNotes[index],
        title: title,
        content: content,
        topic: topic,
        updatedAt: new Date().toISOString()
    };
    
    localStorage.setItem('userNotes', JSON.stringify(userNotes));
    
    // Reset form
    document.getElementById('noteTitleInput').value = '';
    document.getElementById('noteContentInput').value = '';
    
    const saveBtn = document.querySelector('#addNoteModal .profile-btn');
    saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Note';
    saveBtn.setAttribute('onclick', 'saveUserNote()');
    
    delete window.editingNoteIndex;
    
    closeModal('addNoteModal');
    showMessage('Note updated successfully', 'success');
    showNotes(); // Refresh notes list
}

// Show progress
function showProgress() {
    if (!currentUser) {
        showMessage('Please login to view progress', 'warning');
        return;
    }
    
    const topicViews = JSON.parse(localStorage.getItem('topicViews')) || {};
    const topicsViewed = Object.values(topicViews).reduce((acc, day) => {
        return acc + Object.keys(day).length;
    }, 0);
    
    const studyStreak = JSON.parse(localStorage.getItem('studyStreak')) || { count: 0 };
    const progress = Math.min(Math.floor((topicsViewed / 50) * 100), 100);
    
    const modal = document.getElementById('progressModal');
    const content = document.getElementById('progressContent');
    
    content.innerHTML = `
        <div style="padding: 20px;">
            <div style="margin-bottom: 30px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span>Overall Progress</span>
                    <span>${progress}%</span>
                </div>
                <div style="height: 20px; background: var(--border-color); border-radius: 10px; overflow: hidden;">
                    <div style="height: 100%; width: ${progress}%; background: var(--primary-color); transition: width 0.3s;"></div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px;">
                <div class="stat-card" style="padding: 20px;">
                    <i class="fas fa-eye" style="font-size: 30px;"></i>
                    <div class="stat-info">
                        <h3>Topics Viewed</h3>
                        <p style="font-size: 24px;">${topicsViewed}</p>
                    </div>
                </div>
                <div class="stat-card" style="padding: 20px;">
                    <i class="fas fa-fire" style="font-size: 30px;"></i>
                    <div class="stat-info">
                        <h3>Day Streak</h3>
                        <p style="font-size: 24px;">${studyStreak.count || 0}</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

// Show achievements
function showAchievements() {
    if (!currentUser) {
        showMessage('Please login to view achievements', 'warning');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users')) || {};
    const userData = users[currentUser.username] || {};
    const achievements = userData.achievements || {
        firstLogin: true,
        studyStreak: false,
        topicExplorer: false,
        downloadMaster: false
    };
    
    const ratings = JSON.parse(localStorage.getItem('userRatings')) || {};
    const starRating = ratings[currentUser.username] || 0;
    
    const modal = document.getElementById('achievementsModal');
    const content = document.getElementById('achievementsContent');
    
    content.innerHTML = `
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
    `;
    
    modal.style.display = 'block';
}

// Export functions
window.initDashboard = initDashboard;
window.showBookmarks = showBookmarks;
window.removeBookmark = removeBookmark;
window.showNotes = showNotes;
window.showAddNoteForm = showAddNoteForm;
window.saveUserNote = saveUserNote;
window.viewUserNote = viewUserNote;
window.editUserNote = editUserNote;
window.updateUserNote = updateUserNote;
window.deleteUserNoteFromList = deleteUserNoteFromList;
window.deleteUserNoteFromViewer = deleteUserNoteFromViewer;
window.showProgress = showProgress;
window.showAchievements = showAchievements;
window.dismissUserAnnouncement = dismissUserAnnouncement;
window.downloadDocument = downloadDocument;
window.toggleNotificationCenter = toggleNotificationCenter;
window.markNotificationRead = markNotificationRead;
window.deleteNotification = deleteNotification;
window.clearAllNotifications = clearAllNotifications;
window.loadUserNotifications = loadUserNotifications;
window.updateNotificationBadge = updateNotificationBadge;