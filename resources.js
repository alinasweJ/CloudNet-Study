// Resources page specific functionality
console.log('Resources page loaded');

// Resource data with comprehensive notes
const resourcesData = [
    {
        id: 1,
        title: 'Cloud Computing',
        category: 'cloud',
        icon: 'cloud',
        description: 'Master IaaS, PaaS, SaaS, deployment models, and cloud architecture.',
        topics: [
            'IaaS - Infrastructure as a Service',
            'PaaS - Platform as a Service',
            'SaaS - Software as a Service',
            'Public Cloud',
            'Private Cloud',
            'Hybrid Cloud'
        ],
        notes: `Cloud computing provides on-demand computing resources over the internet.
        
Key Concepts:
• Virtualization and resource pooling
• Scalability and elasticity
• Pay-as-you-go pricing
• Service Level Agreements (SLAs)
        
Popular Providers:
• AWS (Amazon Web Services)
• Microsoft Azure
• Google Cloud Platform
• IBM Cloud`,
        color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
        id: 2,
        title: 'Operating Systems',
        category: 'os',
        icon: 'windows',
        description: 'Process management, memory management, file systems, and scheduling algorithms.',
        topics: [
            'Process Management',
            'Memory Management',
            'File Systems',
            'CPU Scheduling',
            'Deadlocks',
            'Threads'
        ],
        notes: `Operating Systems manage hardware and software resources.
        
Process States:
• New → Ready → Running → Waiting → Terminated
        
Scheduling Algorithms:
• FCFS (First Come First Served)
• SJF (Shortest Job First)
• Round Robin
• Priority Scheduling
        
Memory Management:
• Paging and Segmentation
• Virtual Memory
• Page Replacement Algorithms`,
        color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
        id: 3,
        title: 'C Programming',
        category: 'c',
        icon: 'code',
        description: 'From basics to advanced concepts including pointers, structures, and file handling.',
        topics: [
            'C Basics',
            'Pointers',
            'Functions',
            'Structures',
            'File I/O',
            'Dynamic Memory'
        ],
        notes: `C is a powerful procedural programming language.
        
Basic Syntax:
#include <stdio.h>
int main() {
    printf("Hello, World!");
    return 0;
}
        
Key Features:
• Pointers for direct memory access
• Structured programming
• Rich set of operators
• Modular programming with functions
        
Memory Management:
• malloc(), calloc(), realloc(), free()
• Stack vs Heap allocation`,
        color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    {
        id: 4,
        title: 'Java Programming',
        category: 'java',
        icon: 'java',
        description: 'Master Java OOP principles, inheritance, polymorphism, encapsulation, and abstraction.',
        topics: [
            'Java OOP Principles',
            'Java Inheritance',
            'Java Polymorphism',
            'Java Encapsulation',
            'Java Abstraction',
            'Java Collections'
        ],
        notes: `Java is an object-oriented programming language with "write once, run anywhere" capability.
        
Five Principles of Java OOP:

1. ENCAPSULATION:
   • Bundling data and methods within a class
   • Hiding internal state using private access
   • Providing public getters/setters
   • Example:
     public class Person {
         private String name;
         public String getName() { return name; }
         public void setName(String name) { this.name = name; }
     }

2. INHERITANCE:
   • Creating new classes based on existing classes
   • Using "extends" keyword
   • Promoting code reuse
   • Example:
     class Animal { void eat() { } }
     class Dog extends Animal { void bark() { } }

3. POLYMORPHISM:
   • Ability of objects to take multiple forms
   • Method overloading (compile-time)
   • Method overriding (runtime)
   • Example:
     class Shape { void draw() { } }
     class Circle extends Shape { void draw() { } }

4. ABSTRACTION:
   • Hiding implementation details
   • Using abstract classes and interfaces
   • Focusing on what rather than how
   • Example:
     abstract class Vehicle {
         abstract void start();
     }

5. CLASS AND OBJECT:
   • Class is a blueprint/template
   • Object is an instance of a class
   • Example:
     class Car {
         String model;
         void drive() { }
     }
     Car myCar = new Car();

Additional Java Concepts:
• Java Collections Framework
• Exception Handling
• Multithreading
• Generics
• Lambda Expressions`,
        color: 'linear-gradient(135deg, #f39c12 0%, #e67e22 100%)'
    },
    {
        id: 5,
        title: 'Computer Networks',
        category: 'networking',
        icon: 'network-wired',
        description: 'LAN, WAN, MAN, protocols, OSI model, and network security.',
        topics: [
            'LAN Topologies',
            'WAN Technologies',
            'OSI Model',
            'TCP/IP',
            'Network Security',
            'DNS & DHCP'
        ],
        notes: `Computer Networks enable communication between devices.
        
Network Types:
• LAN (Local Area Network)
• WAN (Wide Area Network)
• MAN (Metropolitan Area Network)
• WLAN (Wireless LAN)
        
OSI Model Layers:
1. Physical
2. Data Link
3. Network
4. Transport
5. Session
6. Presentation
7. Application
        
Common Protocols:
• TCP/IP, HTTP/HTTPS, FTP, DNS, DHCP`,
        color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    },
    {
        id: 6,
        title: 'Web Development',
        category: 'web',
        icon: 'globe',
        description: 'HTML5, CSS3, JavaScript, frameworks, and responsive design.',
        topics: [
            'HTML5 Semantics',
            'CSS3 Flexbox/Grid',
            'JavaScript ES6+',
            'React Basics',
            'Responsive Design',
            'APIs & AJAX'
        ],
        notes: `Modern web development combines multiple technologies.
        
Frontend Technologies:
• HTML5 for structure
• CSS3 for styling
• JavaScript for interactivity
• Frameworks (React, Vue, Angular)
        
Key Concepts:
• DOM Manipulation
• Event Handling
• AJAX/Fetch API
• Responsive Design
• Cross-browser Compatibility`,
        color: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
    },
    {
        id: 7,
        title: 'Database Systems',
        category: 'database',
        icon: 'database',
        description: 'SQL, normalization, transactions, and NoSQL databases.',
        topics: [
            'SQL Fundamentals',
            'Database Normalization',
            'ACID Properties',
            'Transactions',
            'NoSQL Databases',
            'Indexing'
        ],
        notes: `Database systems store and manage structured data.
        
SQL Basics:
• SELECT, INSERT, UPDATE, DELETE
• JOIN operations
• GROUP BY and HAVING
• Subqueries
        
Normalization Forms:
• 1NF, 2NF, 3NF, BCNF
        
ACID Properties:
• Atomicity
• Consistency
• Isolation
• Durability
        
NoSQL Types:
• Document stores (MongoDB)
• Key-Value stores (Redis)
• Column stores (Cassandra)
• Graph databases (Neo4j)`,
        color: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)'
    }
];

// Initialize resources page
document.addEventListener('DOMContentLoaded', function() {
    loadResources();
    
    // Check if there's a specific topic to view from session storage
    const viewTopic = sessionStorage.getItem('viewTopic');
    if (viewTopic) {
        sessionStorage.removeItem('viewTopic');
        
        // Find which resource contains this topic and open it
        for (const resource of resourcesData) {
            if (resource.topics.includes(viewTopic)) {
                showTopicDetails(resource.title, resource.category);
                break;
            }
        }
    }
    
    // Check if user is logged in
    const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (!user) {
        showMessage('Please login to access all features', 'warning');
    } else {
        currentUser = JSON.parse(user);
        updateUserInfo();
        loadUserNotifications();
    }
    
    // Update notification badge
    updateNotificationBadge();
});

// Load resources grid
function loadResources() {
    const container = document.getElementById('resourcesContainer');
    if (!container) return;
    
    container.innerHTML = resourcesData.map(resource => {
        const firstTopic = resource.topics[0];
        
        return `
        <div class="resource-card" data-category="${resource.category}">
            <div class="resource-image" style="background: ${resource.color}">
                <i class="fab fa-${resource.icon === 'java' ? 'java' : 'fas fa-' + resource.icon}"></i>
                <span class="resource-category">${resource.category.toUpperCase()}</span>
            </div>
            <div class="resource-content">
                <h3>${resource.title}</h3>
                <p class="resource-description">${resource.description}</p>
                
                <div class="resource-meta">
                    <span><i class="fas fa-book-open"></i> ${resource.topics.length} topics</span>
                    <span><i class="fas fa-star"></i> Comprehensive</span>
                </div>
                
                <div class="resource-actions">
                    <button class="resource-btn primary" onclick="showTopicDetails('${resource.title}', '${resource.category}')">
                        <i class="fas fa-book"></i> Learn More
                    </button>
                    <button class="resource-btn secondary" onclick="showTopicNotes('${resource.title}')">
                        <i class="fas fa-sticky-note"></i> View Notes
                    </button>
                </div>
            </div>
        </div>
    `}).join('');
}

// Filter resources by category
function filterResources(category) {
    // Update active tab
    document.querySelectorAll('.category-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.textContent.toLowerCase() === category || 
            (category === 'all' && tab.textContent === 'All')) {
            tab.classList.add('active');
        }
    });
    
    // Filter cards
    const cards = document.querySelectorAll('.resource-card');
    cards.forEach(card => {
        if (category === 'all') {
            card.style.display = 'block';
        } else {
            const cardCategory = card.getAttribute('data-category');
            card.style.display = cardCategory === category ? 'block' : 'none';
        }
    });
}

// Search resources
function searchResources(query) {
    const searchTerm = query.toLowerCase();
    const cards = document.querySelectorAll('.resource-card');
    
    cards.forEach(card => {
        const title = card.querySelector('h3').textContent.toLowerCase();
        const description = card.querySelector('.resource-description').textContent.toLowerCase();
        
        if (title.includes(searchTerm) || description.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Format notes with line breaks
function formatNotes(notes) {
    return notes.split('\n\n').map(paragraph => 
        `<p style="margin-bottom: 10px; color: var(--text-secondary);">${paragraph.replace(/\n/g, '<br>')}</p>`
    ).join('');
}

// Show topic details in modal
function showTopicDetails(topicTitle, category) {
    const resource = resourcesData.find(r => r.title === topicTitle);
    if (!resource) return;
    
    const modal = document.getElementById('topicDetailModal');
    const content = document.getElementById('topicDetailContent');
    
    // Get admin notes for this topic
    const studyNotes = JSON.parse(localStorage.getItem('studyNotes')) || [];
    const topicNotes = studyNotes.filter(note => note.topic === resource.topics[0] || note.category === category);
    
    // Determine icon class
    const iconClass = resource.icon === 'java' ? 'fab fa-java' : `fas fa-${resource.icon}`;
    
    content.innerHTML = `
        <div class="topic-detail-header">
            <i class="${iconClass}"></i>
            <h2>${resource.title}</h2>
        </div>
        
        <div class="topic-detail-section">
            <h3>📖 Overview</h3>
            <p>${resource.description}</p>
        </div>
        
        <div class="topic-detail-section">
            <h3>📚 Detailed Notes</h3>
            ${formatNotes(resource.notes)}
        </div>
        
        <div class="topic-detail-section">
            <h3>🎯 Topics Covered</h3>
            <ul>
                ${resource.topics.map(topic => `
                    <li onclick="showTopicNotesByTopic('${topic}')" style="cursor: pointer;">
                        <strong>${topic}</strong> - Click to view available notes
                    </li>
                `).join('')}
            </ul>
        </div>
        
        <div class="topic-detail-section">
            <h3>📝 Admin Notes (${topicNotes.length})</h3>
            ${topicNotes.length > 0 ? `
                <div class="notes-list">
                    ${topicNotes.map(note => `
                        <div class="note-item" onclick="viewNote(${note.id})">
                            <h4>${note.title}</h4>
                            <p>${note.content.substring(0, 100)}...</p>
                            <div class="note-meta">
                                <span>Added: ${new Date(note.createdAt).toLocaleDateString()}</span>
                                <button class="download-note-btn" onclick="event.stopPropagation(); downloadNote(${note.id})">
                                    <i class="fas fa-download"></i> Download
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            ` : `
                <div class="no-notes-message">
                    <i class="fas fa-sticky-note"></i>
                    <p>No notes available for this topic yet</p>
                    <small>Check back later or contact admin</small>
                </div>
            `}
        </div>
        
        <div class="topic-detail-section">
            <h3>💡 Key Points</h3>
            <ul>
                <li>Comprehensive coverage of ${resource.title}</li>
                <li>Real-world examples and applications</li>
                <li>Practice exercises included</li>
                <li>Regularly updated content</li>
            </ul>
        </div>
        
        <div style="display: flex; gap: 15px; margin-top: 30px;">
            <button class="resource-btn primary" onclick="bookmarkTopic('${resource.title}')" style="flex: 1;">
                <i class="fas fa-bookmark"></i> Bookmark
            </button>
        </div>
    `;
    
    modal.style.display = 'block';
    
    // Track topic view
    trackActivity('Viewed Topic', resource.title);
    trackTopicView(resource.title);
}

// Show topic notes by topic
function showTopicNotesByTopic(topicName) {
    const studyNotes = JSON.parse(localStorage.getItem('studyNotes')) || [];
    const topicNotes = studyNotes.filter(note => note.topic === topicName);
    
    const modal = document.getElementById('notesListModal');
    const content = document.getElementById('notesListContent');
    
    if (topicNotes.length === 0) {
        content.innerHTML = `
            <div class="no-notes-message">
                <i class="fas fa-sticky-note"></i>
                <p>No notes available for "${topicName}"</p>
                <small>Check back later or contact admin</small>
            </div>
        `;
    } else {
        content.innerHTML = topicNotes.map(note => `
            <div class="note-item" onclick="viewNote(${note.id})">
                <h4>${note.title}</h4>
                <p>${note.content.substring(0, 150)}...</p>
                <div class="note-meta">
                    <span>Added: ${new Date(note.createdAt).toLocaleDateString()}</span>
                    <button class="download-note-btn" onclick="event.stopPropagation(); downloadNote(${note.id})">
                        <i class="fas fa-download"></i> Download
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    modal.style.display = 'block';
}

// Show topic notes
function showTopicNotes(topicTitle) {
    const resource = resourcesData.find(r => r.title === topicTitle);
    if (!resource) return;
    
    showTopicNotesByTopic(resource.topics[0]);
}

// View note in modal
function viewNote(noteId) {
    const studyNotes = JSON.parse(localStorage.getItem('studyNotes')) || [];
    const note = studyNotes.find(n => n.id === noteId);
    
    if (!note) return;
    
    const modal = document.getElementById('noteViewerModal');
    const content = document.getElementById('noteViewerContent');
    
    content.innerHTML = `
        <div class="topic-detail-header">
            <i class="fas fa-sticky-note"></i>
            <h2>${note.title}</h2>
        </div>
        
        <div style="margin-bottom: 20px;">
            <small>Topic: ${note.topic} | Added: ${new Date(note.createdAt).toLocaleString()}</small>
        </div>
        
        <div style="padding: 20px; background: var(--bg-primary); border-radius: 10px; line-height: 1.8;">
            ${note.content.replace(/\n/g, '<br>')}
        </div>
        
        <div style="display: flex; gap: 15px; margin-top: 30px;">
            <button class="resource-btn primary" onclick="downloadNote(${note.id})" style="flex: 1;">
                <i class="fas fa-download"></i> Download Note
            </button>
            <button class="resource-btn secondary" onclick="bookmarkNote('${note.title}')" style="flex: 1;">
                <i class="fas fa-bookmark"></i> Bookmark
            </button>
        </div>
    `;
    
    modal.style.display = 'block';
    
    // Track note view
    trackActivity('Viewed Note', note.title);
}

// Download note
function downloadNote(noteId) {
    const studyNotes = JSON.parse(localStorage.getItem('studyNotes')) || [];
    const note = studyNotes.find(n => n.id === noteId);
    
    if (!note) return;
    
    const content = `${note.title.toUpperCase()}\n\n${note.content}\n\nDownloaded from CloudNet Study\nDate: ${new Date().toLocaleDateString()}`;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.title.replace(/[^a-zA-Z0-9]/g, '-')}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    showMessage(`Downloading ${note.title}...`, 'success');
    trackActivity('Downloaded Note', note.title);
    
    // Update download master achievement
    if (currentUser) {
        const users = JSON.parse(localStorage.getItem('users')) || {};
        if (users[currentUser.username]) {
            users[currentUser.username].achievements.downloadMaster = true;
            localStorage.setItem('users', JSON.stringify(users));
            addNotification('Congratulations! You earned the Download Master achievement!');
        }
    }
}

// Bookmark topic
function bookmarkTopic(topicTitle) {
    const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (!user) {
        showMessage('Please login to bookmark topics', 'warning');
        return;
    }
    
    currentUser = JSON.parse(user);
    const users = JSON.parse(localStorage.getItem('users')) || {};
    
    if (!users[currentUser.username].bookmarks) {
        users[currentUser.username].bookmarks = [];
    }
    
    const bookmarks = users[currentUser.username].bookmarks;
    if (!bookmarks.includes(topicTitle)) {
        bookmarks.push(topicTitle);
        localStorage.setItem('users', JSON.stringify(users));
        showMessage(`⭐ Bookmarked: ${topicTitle}`, 'success');
        addNotification(`Topic bookmarked: ${topicTitle}`);
    } else {
        showMessage('Topic already bookmarked', 'info');
    }
}

// Bookmark note
function bookmarkNote(noteTitle) {
    bookmarkTopic(noteTitle);
}

// Track user activity
function trackActivity(action, details) {
    const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (!user) return;
    
    currentUser = JSON.parse(user);
    
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    activities.unshift({
        timestamp: new Date().toISOString(),
        username: currentUser.username,
        action: action,
        details: details,
        ip: '192.168.1.' + Math.floor(Math.random() * 255),
        status: 'Success'
    });
    
    if (activities.length > 1000) {
        activities.length = 1000;
    }
    
    localStorage.setItem('activities', JSON.stringify(activities));
}

// Update user info in header
function updateUserInfo() {
    const userNameDisplay = document.getElementById('userNameDisplay');
    const userProfilePhoto = document.getElementById('userProfilePhoto');
    
    if (userNameDisplay && currentUser) {
        userNameDisplay.textContent = currentUser.username;
    }
    
    if (userProfilePhoto && currentUser?.profilePhoto) {
        userProfilePhoto.src = currentUser.profilePhoto;
    }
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

// Export functions
window.filterResources = filterResources;
window.searchResources = searchResources;
window.showTopicDetails = showTopicDetails;
window.showTopicNotes = showTopicNotes;
window.showTopicNotesByTopic = showTopicNotesByTopic;
window.viewNote = viewNote;
window.downloadNote = downloadNote;
window.bookmarkTopic = bookmarkTopic;
window.bookmarkNote = bookmarkNote;
window.toggleNotificationCenter = toggleNotificationCenter;
window.markNotificationRead = markNotificationRead;
window.deleteNotification = deleteNotification;
window.clearAllNotifications = clearAllNotifications;