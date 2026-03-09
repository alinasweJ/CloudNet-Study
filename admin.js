// Admin specific functions
console.log('Admin Panel Loaded');

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('admin.html')) {
        loadSystemStats();
        setupAdminEventListeners();
        loadAchievementUsers();
        loadNotesList();
        loadTopicsList();
        loadUserList();
        loadLogs();
        loadAnnouncements();
        loadPasswordResetCards();
        loadPasswordResetRequestsTable();
        monitorPasswordResetRequests();
        
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser) {
            document.getElementById('adminNameDisplay').textContent = currentUser.username;
        }
        
        // Check maintenance mode status
        const maintenanceMode = localStorage.getItem('maintenanceMode') === 'true';
        const maintenanceCheckbox = document.getElementById('maintenanceMode');
        if (maintenanceCheckbox) {
            maintenanceCheckbox.checked = maintenanceMode;
        }

        // Listen for storage events from other tabs (e.g., new request from user)
        window.addEventListener('storage', function(e) {
            if (e.key === 'newPasswordResetRequest' || e.key === 'passwordResetRequests') {
                loadPasswordResetCards();
                loadPasswordResetRequestsTable();
            }
        });
    }
});

// Load system statistics
function loadSystemStats() {
    updateStats();
    setInterval(updateStats, 10000);
}

function updateStats() {
    const users = JSON.parse(localStorage.getItem('users')) || {};
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    
    const totalUsers = Object.keys(users).length;
    const students = Object.values(users).filter(u => u.role !== 'admin').length;
    const activeToday = activities.filter(a => 
        new Date(a.timestamp).toDateString() === new Date().toDateString() &&
        a.action === 'Login' && a.status === 'Success'
    ).length;
    
    const totalUsersEl = document.getElementById('totalUsers');
    const totalStudentsEl = document.getElementById('totalStudents');
    const activeTodayEl = document.getElementById('activeToday');
    
    if (totalUsersEl) totalUsersEl.textContent = totalUsers;
    if (totalStudentsEl) totalStudentsEl.textContent = students;
    if (activeTodayEl) activeTodayEl.textContent = activeToday;
}

// Setup admin event listeners
function setupAdminEventListeners() {
    const exportBtn = document.querySelector('[onclick="exportData()"]');
    if (exportBtn) {
        exportBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showConfirm('Export Data', 'Export all system data?', exportData);
        });
    }
    
    const backupBtn = document.querySelector('[onclick="backupSystem()"]');
    if (backupBtn) {
        backupBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showConfirm('Backup System', 'Create a system backup?', backupSystem);
        });
    }
}

// Load achievement users
function loadAchievementUsers() {
    const list = document.getElementById('achievementUsersList');
    if (!list) return;
    
    const users = JSON.parse(localStorage.getItem('users')) || {};
    const ratings = JSON.parse(localStorage.getItem('userRatings')) || {};
    
    list.innerHTML = '';
    Object.entries(users).forEach(([username, userData]) => {
        if (username !== 'admin') {
            const achievements = userData.achievements || {
                topicExplorer: false,
                downloadMaster: false,
                studyStreak: false,
                firstLogin: true
            };
            const rating = ratings[username] || 0;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${username}</td>
                <td>${userData.email || 'No email'}</td>
                <td>
                    <div class="star-control">
                        ${[1,2,3,4,5].map(star => `
                            <i class="fas fa-star ${star <= rating ? 'active' : ''}" 
                               onclick="setUserRating('${username}', ${star})"></i>
                        `).join('')}
                        <span style="margin-left: 5px;">(${rating}/5)</span>
                    </div>
                </td>
                <td>
                    <div class="achievement-controls">
                        <span class="achievement-toggle ${achievements.topicExplorer ? 'active' : ''}" 
                              onclick="toggleAchievement('${username}', 'topicExplorer')"></span>
                        <span class="achievement-badge ${achievements.topicExplorer ? 'earned' : 'not-earned'}">
                            ${achievements.topicExplorer ? 'Earned' : 'Not Earned'}
                        </span>
                    </div>
                </td>
                <td>
                    <div class="achievement-controls">
                        <span class="achievement-toggle ${achievements.downloadMaster ? 'active' : ''}" 
                              onclick="toggleAchievement('${username}', 'downloadMaster')"></span>
                        <span class="achievement-badge ${achievements.downloadMaster ? 'earned' : 'not-earned'}">
                            ${achievements.downloadMaster ? 'Earned' : 'Not Earned'}
                        </span>
                    </div>
                </td>
                <td>
                    <div class="achievement-controls">
                        <span class="achievement-toggle ${achievements.studyStreak ? 'active' : ''}" 
                              onclick="toggleAchievement('${username}', 'studyStreak')"></span>
                        <span class="achievement-badge ${achievements.studyStreak ? 'earned' : 'not-earned'}">
                            ${achievements.studyStreak ? 'Earned' : 'Not Earned'}
                        </span>
                    </div>
                </td>
                <td>
                    <button class="action-btn-small" onclick="saveAchievements('${username}')">
                        <i class="fas fa-save"></i> Save
                    </button>
                </td>
            `;
            list.appendChild(row);
        }
    });
}

// Set user rating
function setUserRating(username, rating) {
    showConfirm(
        'Update Rating',
        `Set rating for ${username} to ${rating} stars?`,
        function() {
            const ratings = JSON.parse(localStorage.getItem('userRatings')) || {};
            ratings[username] = rating;
            localStorage.setItem('userRatings', JSON.stringify(ratings));
            
            const users = JSON.parse(localStorage.getItem('users')) || {};
            if (users[username]) {
                users[username].starRating = rating;
                localStorage.setItem('users', JSON.stringify(users));
            }
            
            addUserNotification(username, `Your study rating has been updated to ${rating}/5 stars!`);
            showMessage(`Rating set to ${rating} stars for ${username}`, 'success');
            logActivity(getCurrentUsername(), 'Update Rating', 'Success', `${username}: ${rating} stars`);
            loadAchievementUsers();
        }
    );
}

// Toggle achievement
function toggleAchievement(username, achievement) {
    showConfirm(
        'Toggle Achievement',
        `Toggle "${achievement}" for ${username}?`,
        function() {
            const users = JSON.parse(localStorage.getItem('users')) || {};
            if (users[username]) {
                if (!users[username].achievements) {
                    users[username].achievements = {
                        topicExplorer: false,
                        downloadMaster: false,
                        studyStreak: false,
                        firstLogin: true
                    };
                }
                users[username].achievements[achievement] = !users[username].achievements[achievement];
                localStorage.setItem('users', JSON.stringify(users));
                
                const status = users[username].achievements[achievement] ? 'earned' : 'revoked';
                addUserNotification(username, `Achievement "${achievement}" has been ${status}!`);
                showMessage(`Achievement ${achievement} toggled for ${username}`, 'success');
                logActivity(getCurrentUsername(), 'Toggle Achievement', 'Success', `${username}: ${achievement} -> ${status}`);
                loadAchievementUsers();
            }
        }
    );
}

// Save achievements
function saveAchievements(username) {
    showConfirm(
        'Save Achievements',
        `Save achievements for ${username}?`,
        function() {
            showMessage(`Achievements saved for ${username}`, 'success');
            addUserNotification(username, 'Your achievements have been updated by admin!');
            logActivity(getCurrentUsername(), 'Save Achievements', 'Success', username);
        }
    );
}

// Filter achievement users
function filterAchievementUsers() {
    const search = document.getElementById('achievementUserSearch')?.value.toLowerCase() || '';
    const rows = document.querySelectorAll('#achievementUsersList tr');
    
    rows.forEach(row => {
        const username = row.cells[0].textContent.toLowerCase();
        row.style.display = username.includes(search) ? '' : 'none';
    });
}

// Load notes list
function loadNotesList() {
    const list = document.getElementById('notesList');
    if (!list) return;
    
    const studyNotes = JSON.parse(localStorage.getItem('studyNotes')) || [];
    
    if (studyNotes.length === 0) {
        list.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 20px;">No notes available</td></tr>';
        return;
    }
    
    list.innerHTML = studyNotes.map((note, index) => `
        <tr>
            <td>${note.topic || 'N/A'}</td>
            <td>${note.title || 'Untitled'}</td>
            <td>${note.createdAt ? new Date(note.createdAt).toLocaleDateString() : 'N/A'}</td>
            <td>
                <button class="action-btn-small" onclick="editNote(${index})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn-small delete" onclick="deleteNote(${index})">
                    <i class="fas fa-trash"></i>
                </button>
                <button class="action-btn-small" onclick="previewNote(${index})">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Switch notes category
function switchNotesCategory(category) {
    document.querySelectorAll('.category-tab').forEach(tab => tab.classList.remove('active'));
    const activeTab = Array.from(document.querySelectorAll('.category-tab')).find(tab => 
        tab.textContent.toLowerCase().includes(category)
    );
    if (activeTab) activeTab.classList.add('active');
    
    const uploadArea = document.getElementById('notesUploadArea');
    if (uploadArea) {
        let options = '';
        if (category === 'cloud') {
            options = `
                <option value="IaaS - Infrastructure as a Service">IaaS - Infrastructure as a Service</option>
                <option value="PaaS - Platform as a Service">PaaS - Platform as a Service</option>
                <option value="SaaS - Software as a Service">SaaS - Software as a Service</option>
                <option value="Public Cloud">Public Cloud</option>
                <option value="Private Cloud">Private Cloud</option>
                <option value="Hybrid Cloud">Hybrid Cloud</option>
            `;
        } else if (category === 'os') {
            options = `
                <option value="Process Management">Process Management</option>
                <option value="Memory Management">Memory Management</option>
                <option value="File Systems">File Systems</option>
                <option value="CPU Scheduling">CPU Scheduling</option>
                <option value="Deadlocks">Deadlocks</option>
            `;
        } else if (category === 'c') {
            options = `
                <option value="C Basics">C Basics</option>
                <option value="Pointers">Pointers</option>
                <option value="Functions">Functions</option>
                <option value="Structures">Structures</option>
                <option value="File I/O">File I/O</option>
            `;
        } else if (category === 'networking') {
            options = `
                <option value="LAN Topologies">LAN Topologies</option>
                <option value="WAN Technologies">WAN Technologies</option>
                <option value="OSI Model">OSI Model</option>
                <option value="TCP/IP">TCP/IP</option>
                <option value="Network Security">Network Security</option>
            `;
        } else if (category === 'java') {
            options = `
                <option value="Java OOP Principles">Java OOP Principles</option>
                <option value="Java Inheritance">Java Inheritance</option>
                <option value="Java Polymorphism">Java Polymorphism</option>
                <option value="Java Encapsulation">Java Encapsulation</option>
                <option value="Java Abstraction">Java Abstraction</option>
                <option value="Java Collections">Java Collections</option>
            `;
        }
        
        uploadArea.innerHTML = `
            <h3>Upload Notes for ${category.toUpperCase()}</h3>
            <select id="topicSelect" class="topic-select">
                ${options}
            </select>
            <input type="text" id="noteTitle" placeholder="Note title..." style="width: 100%; padding: 10px; margin-bottom: 10px; border: 2px solid var(--border-color); border-radius: 8px;">
            <textarea id="noteContent" placeholder="Write note content here..." style="width: 100%; padding: 10px; margin-bottom: 10px; border: 2px solid var(--border-color); border-radius: 8px; min-height: 150px;"></textarea>
            <div class="upload-actions">
                <button onclick="saveNote('${category}')" class="admin-action-btn">
                    <i class="fas fa-save"></i> Save Note
                </button>
                <button onclick="clearNoteForm()" class="refresh-btn">
                    <i class="fas fa-undo"></i> Clear
                </button>
            </div>
        `;
    }
}

// Save note
function saveNote(category) {
    const topicSelect = document.getElementById('topicSelect');
    const title = document.getElementById('noteTitle')?.value.trim();
    const content = document.getElementById('noteContent')?.value.trim();
    
    if (!topicSelect || !title || !content) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    showConfirm(
        'Save Note',
        `Save note "${title}"?`,
        function() {
            const topic = topicSelect.value;
            const studyNotes = JSON.parse(localStorage.getItem('studyNotes')) || [];
            
            const note = {
                id: Date.now(),
                topic: topic,
                category: category,
                title: title,
                content: content,
                createdAt: new Date().toISOString(),
                createdBy: getCurrentUsername() || 'Admin'
            };
            
            studyNotes.push(note);
            localStorage.setItem('studyNotes', JSON.stringify(studyNotes));
            
            // Add notifications for all students
            const users = JSON.parse(localStorage.getItem('users')) || {};
            Object.keys(users).forEach(username => {
                if (username !== 'admin') {
                    addUserNotification(username, `New study note available: ${title} for ${topic}`);
                }
            });
            
            showMessage('Note saved successfully', 'success');
            logActivity(getCurrentUsername(), 'Save Note', 'Success', `${title} (${topic})`);
            clearNoteForm();
            loadNotesList();
        }
    );
}

// Clear note form
function clearNoteForm() {
    const title = document.getElementById('noteTitle');
    const content = document.getElementById('noteContent');
    if (title) title.value = '';
    if (content) content.value = '';
}

// Edit note
function editNote(index) {
    const studyNotes = JSON.parse(localStorage.getItem('studyNotes')) || [];
    const note = studyNotes[index];
    if (!note) return;
    
    const title = document.getElementById('noteTitle');
    const content = document.getElementById('noteContent');
    const topicSelect = document.getElementById('topicSelect');
    
    if (title) title.value = note.title;
    if (content) content.value = note.content;
    if (topicSelect) topicSelect.value = note.topic;
    
    switchNotesCategory(note.category);
    window.editingNoteIndex = index;
    
    const saveBtn = document.querySelector('[onclick="saveNote()"]');
    if (saveBtn) {
        saveBtn.setAttribute('onclick', 'updateNote()');
        saveBtn.innerHTML = '<i class="fas fa-sync"></i> Update Note';
    }
}

// Update note
function updateNote() {
    const index = window.editingNoteIndex;
    if (index === undefined) return;
    
    const studyNotes = JSON.parse(localStorage.getItem('studyNotes')) || [];
    const topicSelect = document.getElementById('topicSelect');
    const title = document.getElementById('noteTitle')?.value.trim();
    const content = document.getElementById('noteContent')?.value.trim();
    
    if (!topicSelect || !title || !content) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    showConfirm(
        'Update Note',
        `Update note "${title}"?`,
        function() {
            studyNotes[index] = {
                ...studyNotes[index],
                topic: topicSelect.value,
                title: title,
                content: content,
                updatedAt: new Date().toISOString()
            };
            
            localStorage.setItem('studyNotes', JSON.stringify(studyNotes));
            
            showMessage('Note updated successfully', 'success');
            logActivity(getCurrentUsername(), 'Update Note', 'Success', title);
            clearNoteForm();
            loadNotesList();
            
            const saveBtn = document.querySelector('[onclick="updateNote()"]');
            if (saveBtn) {
                saveBtn.setAttribute('onclick', 'saveNote()');
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Note';
            }
            
            delete window.editingNoteIndex;
        }
    );
}

// Delete note
function deleteNote(index) {
    const studyNotes = JSON.parse(localStorage.getItem('studyNotes')) || [];
    const note = studyNotes[index];
    
    showConfirm(
        'Delete Note',
        `Are you sure you want to delete note "${note.title}"?`,
        function() {
            studyNotes.splice(index, 1);
            localStorage.setItem('studyNotes', JSON.stringify(studyNotes));
            
            showMessage('Note deleted successfully', 'success');
            logActivity(getCurrentUsername(), 'Delete Note', 'Success', note.title);
            loadNotesList();
        }
    );
}

// Preview note
function previewNote(index) {
    const studyNotes = JSON.parse(localStorage.getItem('studyNotes')) || [];
    const note = studyNotes[index];
    if (!note) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>${note.title}</h2>
            <p><small>Topic: ${note.topic} | Added: ${new Date(note.createdAt).toLocaleString()}</small></p>
            <div style="margin-top: 20px; padding: 20px; background: var(--bg-primary); border-radius: 10px;">
                ${note.content.replace(/\n/g, '<br>')}
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Load topics list
function loadTopicsList() {
    const topicsList = document.getElementById('topicsList');
    if (!topicsList) return;
    
    const topics = [
        { name: 'IaaS - Infrastructure as a Service', category: 'cloud' },
        { name: 'PaaS - Platform as a Service', category: 'cloud' },
        { name: 'SaaS - Software as a Service', category: 'cloud' },
        { name: 'Process Management', category: 'os' },
        { name: 'Memory Management', category: 'os' },
        { name: 'File Systems', category: 'os' },
        { name: 'C Basics', category: 'c' },
        { name: 'Pointers', category: 'c' },
        { name: 'Functions', category: 'c' },
        { name: 'LAN Topologies', category: 'networking' },
        { name: 'WAN Technologies', category: 'networking' },
        { name: 'OSI Model', category: 'networking' },
        { name: 'Java OOP Principles', category: 'java' },
        { name: 'Java Inheritance', category: 'java' },
        { name: 'Java Polymorphism', category: 'java' },
        { name: 'Java Encapsulation', category: 'java' },
        { name: 'Java Abstraction', category: 'java' }
    ];
    
    topicsList.innerHTML = topics.map(topic => `
        <tr>
            <td>${topic.name}</td>
            <td><span class="role-badge student">${topic.category}</span></td>
            <td>
                <button class="action-btn-small delete" onclick="deleteTopic('${topic.name}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Delete topic
function deleteTopic(topicName) {
    showConfirm(
        'Delete Topic',
        `Are you sure you want to delete topic "${topicName}"?`,
        function() {
            logActivity(getCurrentUsername(), 'Delete Topic', 'Success', topicName);
            showMessage(`Topic "${topicName}" deleted successfully`, 'success');
            loadTopicsList();
        }
    );
}

// Select all users
function selectAllUsers(checked) {
    document.querySelectorAll('.user-select').forEach(cb => cb.checked = checked);
}

// Bulk user action
function bulkUserAction(action) {
    const selectedUsers = getSelectedUsers();
    if (selectedUsers.length === 0) {
        showMessage('No users selected', 'error');
        return;
    }
    
    let actionText = action;
    let confirmMessage = `Are you sure you want to ${action} ${selectedUsers.length} users?`;
    
    if (action === 'delete') {
        confirmMessage = `⚠️ WARNING: This will permanently delete ${selectedUsers.length} users and all their data. Continue?`;
    }
    
    showConfirm(
        `Bulk ${action.charAt(0).toUpperCase() + action.slice(1)}`,
        confirmMessage,
        function() {
            const users = JSON.parse(localStorage.getItem('users')) || {};
            selectedUsers.forEach(username => {
                if (action === 'delete') {
                    delete users[username];
                    logActivity(getCurrentUsername(), 'Bulk Delete User', 'Success', username);
                } else if (action === 'block') {
                    if (users[username]) {
                        users[username].status = 'blocked';
                        logActivity(getCurrentUsername(), 'Bulk Block User', 'Success', username);
                    }
                } else if (action === 'unblock') {
                    if (users[username]) {
                        users[username].status = 'active';
                        logActivity(getCurrentUsername(), 'Bulk Unblock User', 'Success', username);
                    }
                }
            });
            localStorage.setItem('users', JSON.stringify(users));
            
            loadUserList();
            showMessage(`${selectedUsers.length} users ${action}ed successfully`, 'success');
        }
    );
}

// Get selected users
function getSelectedUsers() {
    const checkboxes = document.querySelectorAll('.user-select:checked');
    return Array.from(checkboxes).map(cb => cb.value);
}

// Export logs to CSV
function exportLogsToCSV() {
    showConfirm(
        'Export Logs',
        'Export all activity logs to CSV file?',
        function() {
            const activities = JSON.parse(localStorage.getItem('activities')) || [];
            
            let csvContent = "Timestamp,Username,Action,IP Address,Status,Details\n";
            
            activities.forEach(log => {
                csvContent += `"${new Date(log.timestamp).toLocaleString()}",${log.username},${log.action},${log.ip || 'N/A'},${log.status},${log.details || ''}\n`;
            });
            
            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `logs-${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
            
            showMessage('Logs exported to CSV', 'success');
            logActivity(getCurrentUsername(), 'Export Logs', 'Success');
        }
    );
}

// Filter logs by date
function filterLogsByDate(startDate, endDate) {
    if (!startDate || !endDate) {
        showMessage('Please select both start and end dates', 'error');
        return;
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59);
    
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    
    const filteredLogs = activities.filter(log => {
        const logDate = new Date(log.timestamp);
        return logDate >= start && logDate <= end;
    });
    
    displayFilteredLogs(filteredLogs);
    showMessage(`Found ${filteredLogs.length} logs in date range`, 'success');
}

// Display filtered logs
function displayFilteredLogs(filteredLogs) {
    const logsList = document.getElementById('logsList');
    if (!logsList) return;
    
    if (filteredLogs.length === 0) {
        logsList.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 20px;">No logs found</td></tr>';
        return;
    }
    
    logsList.innerHTML = filteredLogs.slice(0, 20).map((log, index) => `
        <tr>
            <td><input type="checkbox" class="log-checkbox" value="${index}"></td>
            <td>${new Date(log.timestamp).toLocaleString()}</td>
            <td>${log.username}</td>
            <td>${log.action}</td>
            <td>${log.ip || 'N/A'}</td>
            <td><span class="status-badge ${log.status ? log.status.toLowerCase() : 'unknown'}">${log.status || 'Unknown'}</span></td>
            <td>${log.details || ''}</td>
        </tr>
    `).join('');
}

// Search logs
function searchLogs(query) {
    const searchTerm = query.toLowerCase();
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    
    const filteredLogs = activities.filter(log => 
        (log.username && log.username.toLowerCase().includes(searchTerm)) ||
        (log.action && log.action.toLowerCase().includes(searchTerm)) ||
        (log.ip && log.ip.includes(searchTerm)) ||
        (log.status && log.status.toLowerCase().includes(searchTerm)) ||
        (log.details && log.details.toLowerCase().includes(searchTerm))
    );
    
    displayFilteredLogs(filteredLogs);
    showMessage(`Found ${filteredLogs.length} matching logs`, 'success');
}

// Get system metrics
function getSystemMetrics() {
    const users = JSON.parse(localStorage.getItem('users')) || {};
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    const uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles')) || {};
    const announcements = JSON.parse(localStorage.getItem('announcements')) || [];
    
    const metrics = {
        totalUsers: Object.keys(users).length,
        activeUsers: activities.filter(a => 
            new Date(a.timestamp).toDateString() === new Date().toDateString()
        ).length,
        totalLogins: activities.filter(a => a.action === 'Login').length,
        failedLogins: activities.filter(a => a.action === 'Login' && a.status === 'Failed').length,
        totalUploads: Object.values(uploadedFiles).flat().length,
        totalAnnouncements: announcements.length,
        storageUsed: calculateStorageUsed(),
        lastBackup: localStorage.getItem('lastBackup') || 'Never'
    };
    
    return metrics;
}

// Calculate storage used
function calculateStorageUsed() {
    let total = 0;
    for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
            total += (localStorage[key].length || 0) * 2;
        }
    }
    return (total / 1024).toFixed(2) + ' KB';
}

// Generate system report
function generateSystemReport() {
    showConfirm(
        'Generate Report',
        'Generate system report?',
        function() {
            const metrics = getSystemMetrics();
            
            const report = `
SYSTEM REPORT - ${new Date().toLocaleString()}
========================================

USER STATISTICS:
• Total Users: ${metrics.totalUsers}
• Active Today: ${metrics.activeUsers}
• Total Logins: ${metrics.totalLogins}
• Failed Logins: ${metrics.failedLogins}

CONTENT STATISTICS:
• Uploaded Files: ${metrics.totalUploads}
• Announcements: ${metrics.totalAnnouncements}

SYSTEM STATISTICS:
• Storage Used: ${metrics.storageUsed}
• Last Backup: ${metrics.lastBackup}

========================================
            `;
            
            const blob = new Blob([report], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `system-report-${new Date().toISOString().split('T')[0]}.txt`;
            a.click();
            
            showMessage('System report generated', 'success');
            logActivity(getCurrentUsername(), 'Generate Report', 'Success');
        }
    );
}

// Schedule backup
function scheduleBackup(time) {
    showConfirm(
        'Schedule Backup',
        `Set backup schedule to ${time}?`,
        function() {
            localStorage.setItem('backupSchedule', time);
            showMessage(`Backup scheduled for ${time}`, 'success');
            logActivity(getCurrentUsername(), 'Schedule Backup', 'Success', `Set for ${time}`);
        }
    );
}

// Restore from backup
function restoreFromBackup(backupFile) {
    if (!backupFile) return;
    
    showConfirm(
        '⚠️ Restore Backup',
        'WARNING: This will completely overwrite all current data with the backup. This action CANNOT be undone. Are you absolutely sure?',
        function() {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const backup = JSON.parse(e.target.result);
                    
                    if (backup.users) localStorage.setItem('users', JSON.stringify(backup.users));
                    if (backup.activities) localStorage.setItem('activities', JSON.stringify(backup.activities));
                    if (backup.announcements) localStorage.setItem('announcements', JSON.stringify(backup.announcements));
                    if (backup.uploadedFiles) localStorage.setItem('uploadedFiles', JSON.stringify(backup.uploadedFiles));
                    if (backup.studyNotes) localStorage.setItem('studyNotes', JSON.stringify(backup.studyNotes));
                    if (backup.userRatings) localStorage.setItem('userRatings', JSON.stringify(backup.userRatings));
                    
                    showMessage('Backup restored successfully', 'success');
                    logActivity(getCurrentUsername(), 'Restore Backup', 'Success');
                    setTimeout(() => location.reload(), 1500);
                } catch (error) {
                    showMessage('Invalid backup file', 'error');
                }
            };
            reader.readAsText(backupFile);
        }
    );
}

// Clean up old logs
function cleanupOldLogs(days = 30) {
    showConfirm(
        'Clean Old Logs',
        `Remove all logs older than ${days} days? This action cannot be undone.`,
        function() {
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - days);
            
            const activities = JSON.parse(localStorage.getItem('activities')) || [];
            const beforeCount = activities.length;
            const filteredLogs = activities.filter(log => new Date(log.timestamp) >= cutoffDate);
            
            localStorage.setItem('activities', JSON.stringify(filteredLogs));
            showMessage(`Removed ${beforeCount - filteredLogs.length} old log entries`, 'success');
            logActivity(getCurrentUsername(), 'Clean Logs', 'Success', `Removed ${beforeCount - filteredLogs.length} entries`);
            
            loadLogs();
        }
    );
}

// Post announcement
function postAnnouncement() {
    const text = document.getElementById('announcementText')?.value.trim();
    if (!text) {
        showMessage('Please enter announcement text', 'error');
        return;
    }
    
    showConfirm(
        'Post Announcement',
        `Post announcement: "${text}"?`,
        function() {
            const announcements = JSON.parse(localStorage.getItem('announcements')) || [];
            const newAnnouncement = {
                id: Date.now().toString(),
                text: text,
                date: new Date().toISOString(),
                postedBy: getCurrentUsername() || 'Admin',
                isDeleted: false,
                deletedAt: null
            };
            
            announcements.unshift(newAnnouncement);
            localStorage.setItem('announcements', JSON.stringify(announcements));
            
            const users = JSON.parse(localStorage.getItem('users')) || {};
            Object.keys(users).forEach(username => {
                if (username !== 'admin') {
                    addUserNotification(username, `📢 New announcement: ${text}`);
                }
            });
            
            const announcementText = document.getElementById('announcementText');
            if (announcementText) announcementText.value = '';
            
            loadAnnouncements();
            showMessage('Announcement posted successfully', 'success');
            logActivity(getCurrentUsername(), 'Post Announcement', 'Success', text);
        }
    );
}

// Load announcements
function loadAnnouncements() {
    const list = document.getElementById('announcementsList');
    if (!list) return;
    
    const announcements = JSON.parse(localStorage.getItem('announcements')) || [];
    const activeAnnouncements = announcements.filter(a => !a.isDeleted);
    
    if (activeAnnouncements.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No announcements</p>';
        return;
    }
    
    list.innerHTML = activeAnnouncements.map((a, index) => `
        <div class="announcement-item">
            <div class="announcement-content">
                <p>${a.text}</p>
                <small>
                    <i class="fas fa-user"></i> Posted by ${a.postedBy} 
                    <i class="fas fa-clock"></i> ${new Date(a.date).toLocaleString()}
                </small>
            </div>
            <div class="announcement-actions">
                <button onclick="deleteAnnouncement('${a.id}')" class="delete-btn-small" title="Delete Announcement">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// Delete announcement
function deleteAnnouncement(announcementId) {
    const announcements = JSON.parse(localStorage.getItem('announcements')) || [];
    const announcement = announcements.find(a => a.id === announcementId);
    
    if (!announcement) return;
    
    showConfirm(
        'Delete Announcement',
        `Are you sure you want to delete this announcement?\n\n"${announcement.text}"`,
        function() {
            const index = announcements.findIndex(a => a.id === announcementId);
            if (index !== -1) {
                announcements[index].isDeleted = true;
                announcements[index].deletedAt = new Date().toISOString();
                announcements[index].deletedBy = getCurrentUsername();
                
                localStorage.setItem('announcements', JSON.stringify(announcements));
                
                const users = JSON.parse(localStorage.getItem('users')) || {};
                Object.keys(users).forEach(username => {
                    if (username !== 'admin') {
                        addUserNotification(username, `Announcement removed: "${announcement.text}"`);
                    }
                });
                
                loadAnnouncements();
                showMessage('Announcement deleted successfully', 'success');
                logActivity(getCurrentUsername(), 'Delete Announcement', 'Success', announcement.text);
            }
        }
    );
}

// Toggle maintenance mode
function toggleMaintenanceMode(enabled) {
    showConfirm(
        'Maintenance Mode',
        `${enabled ? 'Enable' : 'Disable'} maintenance mode? ${enabled ? 'Users will not be able to access the system.' : 'System will return to normal operation.'}`,
        function() {
            localStorage.setItem('maintenanceMode', enabled);
            showMessage(`Maintenance mode ${enabled ? 'enabled' : 'disabled'}`, 'success');
            logActivity(getCurrentUsername(), 'Maintenance Mode', 'Success', enabled ? 'ON' : 'OFF');
        }
    );
}

// Upload files
function uploadFiles(category) {
    const files = document.getElementById('bookUpload')?.files;
    if (!files || files.length === 0) {
        showMessage('Please select files to upload', 'error');
        return;
    }
    
    showConfirm(
        'Upload Files',
        `Upload ${files.length} file(s) to ${category.toUpperCase()}?`,
        function() {
            let uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles')) || {
                cloud: [],
                os: [],
                c: [],
                networking: [],
                java: []
            };
            
            if (!uploadedFiles[category]) uploadedFiles[category] = [];
            
            for (let file of files) {
                uploadedFiles[category].push({
                    name: file.name,
                    size: file.size,
                    uploadedAt: new Date().toISOString(),
                    uploadedBy: getCurrentUsername() || 'Admin'
                });
            }
            
            localStorage.setItem('uploadedFiles', JSON.stringify(uploadedFiles));
            showMessage(`${files.length} file(s) uploaded`, 'success');
            logActivity(getCurrentUsername(), 'Upload Files', 'Success', `${files.length} files to ${category}`);
            switchCategory(category);
        }
    );
}

// Post files to users
function postFiles() {
    const activeTab = document.querySelector('.category-tab.active');
    const category = activeTab ? activeTab.textContent.toLowerCase() : 'cloud';
    
    const uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles')) || {};
    const files = uploadedFiles[category] || [];
    
    if (files.length === 0) {
        showMessage('No files to post', 'error');
        return;
    }
    
    showConfirm(
        'Post Files',
        `Post ${files.length} file(s) from ${category.toUpperCase()} to all users?`,
        function() {
            const fileList = files.map(f => f.name).join(', ');
            const announcements = JSON.parse(localStorage.getItem('announcements')) || [];
            const announcement = {
                id: Date.now().toString(),
                text: `📚 New study materials available for ${category.toUpperCase()}! Files: ${fileList}`,
                date: new Date().toISOString(),
                postedBy: getCurrentUsername() || 'Admin',
                isDeleted: false
            };
            
            announcements.unshift(announcement);
            localStorage.setItem('announcements', JSON.stringify(announcements));
            
            const users = JSON.parse(localStorage.getItem('users')) || {};
            Object.keys(users).forEach(username => {
                if (username !== 'admin') {
                    addUserNotification(username, `📚 New ${category.toUpperCase()} materials available!`);
                }
            });
            
            showMessage('Files posted to user dashboard!', 'success');
            logActivity(getCurrentUsername(), 'Post Files', 'Success', `Category: ${category}, Files: ${files.length}`);
            loadAnnouncements();
        }
    );
}

// Delete file
function deleteFile(category, fileName) {
    showConfirm(
        'Delete File',
        `Are you sure you want to delete "${fileName}"?`,
        function() {
            let uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles')) || {
                cloud: [],
                os: [],
                c: [],
                networking: [],
                java: []
            };
            
            uploadedFiles[category] = uploadedFiles[category].filter(f => f.name !== fileName);
            localStorage.setItem('uploadedFiles', JSON.stringify(uploadedFiles));
            switchCategory(category);
            showMessage('File deleted', 'success');
            logActivity(getCurrentUsername(), 'Delete File', 'Success', fileName);
        }
    );
}

// Switch category
function switchCategory(category) {
    document.querySelectorAll('.category-tab').forEach(tab => tab.classList.remove('active'));
    const activeTab = Array.from(document.querySelectorAll('.category-tab')).find(tab => 
        tab.textContent.toLowerCase().includes(category)
    );
    if (activeTab) activeTab.classList.add('active');
    
    const uploadArea = document.getElementById('contentUploadArea');
    if (uploadArea) {
        const uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles')) || {};
        const files = uploadedFiles[category] || [];
        
        uploadArea.innerHTML = `
            <h3>Upload Books/Resources for ${category.toUpperCase()}</h3>
            <input type="file" id="bookUpload" accept=".pdf" multiple>
            <div class="upload-actions">
                <button onclick="uploadFiles('${category}')" class="admin-action-btn">
                    <i class="fas fa-upload"></i> Upload
                </button>
                <button onclick="postFiles()" class="post-btn">
                    <i class="fas fa-paper-plane"></i> Post to Users
                </button>
            </div>
            <div class="uploaded-files" id="uploadedFiles">
                ${files.length === 0 ? '<p>No files uploaded yet</p>' : files.map(f => `
                    <div class="file-item">
                        <span>
                            <i class="fas fa-file-pdf"></i>
                            ${f.name}
                        </span>
                        <div class="file-actions">
                            <button onclick="deleteFile('${category}', '${f.name}')" class="delete-btn-small" title="Delete File">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
}

// Export data
function exportData() {
    showConfirm(
        'Export Data',
        'Export all system data to JSON file?',
        function() {
            const users = JSON.parse(localStorage.getItem('users')) || {};
            const activities = JSON.parse(localStorage.getItem('activities')) || [];
            const announcements = JSON.parse(localStorage.getItem('announcements')) || [];
            const uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles')) || {};
            const topicViews = JSON.parse(localStorage.getItem('topicViews')) || {};
            const studyNotes = JSON.parse(localStorage.getItem('studyNotes')) || [];
            const userRatings = JSON.parse(localStorage.getItem('userRatings')) || [];
            
            const data = {
                users: users,
                activities: activities,
                announcements: announcements,
                uploadedFiles: uploadedFiles,
                topicViews: topicViews,
                studyNotes: studyNotes,
                userRatings: userRatings,
                exportDate: new Date().toISOString(),
                exportedBy: getCurrentUsername()
            };
            
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `cloudnet-backup-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            showMessage('Data exported successfully', 'success');
            logActivity(getCurrentUsername(), 'Export Data', 'Success');
        }
    );
}

// Backup system
function backupSystem() {
    showConfirm(
        'Backup System',
        'Create a system backup?',
        function() {
            localStorage.setItem('lastBackup', new Date().toISOString());
            showMessage('System backup completed', 'success');
            logActivity(getCurrentUsername(), 'Backup System', 'Success');
        }
    );
}

// Clear cache
function clearCache() {
    showConfirm(
        'Clear Cache',
        'Clear system cache? This will remove topic views and login attempts but will NOT delete user data.',
        function() {
            localStorage.removeItem('topicViews');
            localStorage.removeItem('loginAttempts');
            showMessage('Cache cleared', 'success');
            logActivity(getCurrentUsername(), 'Clear Cache', 'Success');
        }
    );
}

// View full logs
function viewFullLogs() {
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    
    const logsWindow = window.open('', '_blank');
    logsWindow.document.write(`
        <html>
        <head>
            <title>System Logs - CloudNet Study</title>
            <style>
                body { font-family: 'Inter', sans-serif; padding: 20px; background: #f8fafc; }
                h1 { color: #2563eb; }
                table { border-collapse: collapse; width: 100%; background: white; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
                th, td { border: 1px solid #e2e8f0; padding: 12px; text-align: left; }
                th { background: #2563eb; color: white; }
                tr:nth-child(even) { background: #f8fafc; }
                .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
                .success { background: #10b981; color: white; }
                .failed { background: #ef4444; color: white; }
            </style>
        </head>
        <body>
            <h1><i class="fas fa-history"></i> System Logs</h1>
            <p>Total Logs: ${activities.length}</p>
            <table>
                <tr>
                    <th>Timestamp</th>
                    <th>Username</th>
                    <th>Action</th>
                    <th>IP Address</th>
                    <th>Status</th>
                    <th>Details</th>
                </tr>
                ${activities.map(log => `
                    <tr>
                        <td>${new Date(log.timestamp).toLocaleString()}</td>
                        <td>${log.username}</td>
                        <td>${log.action}</td>
                        <td>${log.ip || 'N/A'}</td>
                        <td><span class="status-badge ${log.status ? log.status.toLowerCase() : 'unknown'}">${log.status || 'Unknown'}</span></td>
                        <td>${log.details || ''}</td>
                    </tr>
                `).join('')}
            </table>
        </body>
        </html>
    `);
}

// Show user analytics
function showUserAnalytics() {
    const users = JSON.parse(localStorage.getItem('users')) || {};
    const userList = Object.entries(users)
        .filter(([username]) => username !== 'admin')
        .map(([username, data]) => ({
            username,
            email: data.email,
            role: data.role,
            status: data.status || 'active',
            memberSince: data.memberSince || 'N/A',
            lastLogin: data.lastLogin ? new Date(data.lastLogin).toLocaleString() : 'Never'
        }));
    
    let detailsHTML = `
        <div class="user-details-content">
            <h2>User Details (${userList.length} users)</h2>
    `;
    
    if (userList.length === 0) {
        detailsHTML += '<p>No users found</p>';
    } else {
        userList.forEach(user => {
            detailsHTML += `
                <div class="user-detail-section">
                    <h3><i class="fas fa-user"></i> ${user.username}</h3>
                    <div class="user-detail-item">
                        <span class="label">Email:</span>
                        <span class="value">${user.email}</span>
                    </div>
                    <div class="user-detail-item">
                        <span class="label">Role:</span>
                        <span class="value">${user.role}</span>
                    </div>
                    <div class="user-detail-item">
                        <span class="label">Status:</span>
                        <span class="value">${user.status}</span>
                    </div>
                    <div class="user-detail-item">
                        <span class="label">Member Since:</span>
                        <span class="value">${user.memberSince}</span>
                    </div>
                    <div class="user-detail-item">
                        <span class="label">Last Login:</span>
                        <span class="value">${user.lastLogin}</span>
                    </div>
                </div>
            `;
        });
    }
    
    detailsHTML += '</div>';
    showModal('User Analytics', detailsHTML);
}

// Show student details
function showStudentAnalytics() {
    const users = JSON.parse(localStorage.getItem('users')) || {};
    const students = Object.entries(users)
        .filter(([username, data]) => data.role === 'student')
        .map(([username, data]) => ({
            username,
            email: data.email,
            status: data.status || 'active',
            lastLogin: data.lastLogin ? new Date(data.lastLogin).toLocaleString() : 'Never',
            achievements: data.achievements || {}
        }));
    
    const activeToday = students.filter(s => 
        s.lastLogin !== 'Never' && 
        new Date(s.lastLogin).toDateString() === new Date().toDateString()
    ).length;
    
    let detailsHTML = `
        <div class="user-details-content">
            <h2>Student Details (${students.length} students)</h2>
            <p>Active Today: ${activeToday}</p>
    `;
    
    if (students.length === 0) {
        detailsHTML += '<p>No students found</p>';
    } else {
        students.forEach(student => {
            const earnedCount = Object.values(student.achievements).filter(Boolean).length;
            detailsHTML += `
                <div class="user-detail-section">
                    <h3><i class="fas fa-user-graduate"></i> ${student.username}</h3>
                    <div class="user-detail-item">
                        <span class="label">Email:</span>
                        <span class="value">${student.email}</span>
                    </div>
                    <div class="user-detail-item">
                        <span class="label">Status:</span>
                        <span class="value">${student.status}</span>
                    </div>
                    <div class="user-detail-item">
                        <span class="label">Achievements:</span>
                        <span class="value">${earnedCount}/4 earned</span>
                    </div>
                    <div class="user-detail-item">
                        <span class="label">Last Login:</span>
                        <span class="value">${student.lastLogin}</span>
                    </div>
                </div>
            `;
        });
    }
    
    detailsHTML += '</div>';
    showModal('Student Analytics', detailsHTML);
}

// Show topic analytics
function showTopicAnalytics() {
    const topicViews = JSON.parse(localStorage.getItem('topicViews')) || {};
    const today = new Date().toDateString();
    const views = topicViews[today] || {};
    const totalViews = Object.values(views).reduce((a, b) => a + b, 0);
    
    let detailsHTML = `
        <div class="user-details-content">
            <h2>Topic Statistics</h2>
            <p>Total Topics: 24</p>
            <p>Views Today: ${totalViews}</p>
    `;
    
    if (Object.keys(views).length === 0) {
        detailsHTML += '<p>No topic views today</p>';
    } else {
        Object.entries(views).forEach(([topic, count]) => {
            detailsHTML += `
                <div class="user-detail-section">
                    <h3><i class="fas fa-book"></i> ${topic}</h3>
                    <div class="user-detail-item">
                        <span class="label">Views Today:</span>
                        <span class="value">${count}</span>
                    </div>
                </div>
            `;
        });
    }
    
    detailsHTML += '</div>';
    showModal('Topic Statistics', detailsHTML);
}

// Show active today
function showActiveToday() {
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    const users = JSON.parse(localStorage.getItem('users')) || {};
    
    const activeUsers = activities
        .filter(a => 
            new Date(a.timestamp).toDateString() === new Date().toDateString() &&
            a.action === 'Login' && a.status === 'Success'
        )
        .map(a => a.username)
        .filter((value, index, self) => self.indexOf(value) === index);
    
    let detailsHTML = `
        <div class="user-details-content">
            <h2>Active Users Today (${activeUsers.length})</h2>
    `;
    
    if (activeUsers.length === 0) {
        detailsHTML += '<p>No active users today</p>';
    } else {
        activeUsers.forEach(username => {
            const user = users[username];
            detailsHTML += `
                <div class="user-detail-section">
                    <h3><i class="fas fa-user"></i> ${username}</h3>
                    <div class="user-detail-item">
                        <span class="label">Email:</span>
                        <span class="value">${user?.email || 'N/A'}</span>
                    </div>
                    <div class="user-detail-item">
                        <span class="label">Last Activity:</span>
                        <span class="value">Today</span>
                    </div>
                </div>
            `;
        });
    }
    
    detailsHTML += '</div>';
    showModal('Active Users Today', detailsHTML);
}

// Show modal
function showModal(title, content) {
    const modalId = 'detailsModal';
    let modal = document.getElementById(modalId);
    
    if (!modal) {
        modal = document.createElement('div');
        modal.id = modalId;
        modal.className = 'modal';
        document.body.appendChild(modal);
    }
    
    modal.innerHTML = `
        <div class="modal-content large-modal">
            <span class="close" onclick="closeModal('${modalId}')">&times;</span>
            <h2>${title}</h2>
            ${content}
        </div>
    `;
    
    modal.style.display = 'block';
}

// Load logs
function loadLogs() {
    const logsList = document.getElementById('logsList');
    if (!logsList) return;
    
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    
    if (activities.length === 0) {
        logsList.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 20px;">No logs available</td></tr>';
        return;
    }
    
    logsList.innerHTML = activities.slice(0, 20).map((log, index) => `
        <tr>
            <td><input type="checkbox" class="log-checkbox" value="${index}"></td>
            <td>${new Date(log.timestamp).toLocaleString()}</td>
            <td>${log.username}</td>
            <td>${log.action}</td>
            <td>${log.ip || 'N/A'}</td>
            <td><span class="status-badge ${log.status ? log.status.toLowerCase() : 'unknown'}">${log.status || 'Unknown'}</span></td>
            <td>${log.details || ''}</td>
        </tr>
    `).join('');
}

// Select all logs
function selectAllLogs(checked) {
    document.querySelectorAll('.log-checkbox').forEach(cb => cb.checked = checked);
}

// Delete selected logs
function deleteSelectedLogs() {
    const checkboxes = document.querySelectorAll('.log-checkbox:checked');
    if (checkboxes.length === 0) {
        showMessage('No logs selected', 'error');
        return;
    }
    
    showConfirm(
        'Delete Logs',
        `Are you sure you want to delete ${checkboxes.length} selected log entries?`,
        function() {
            const activities = JSON.parse(localStorage.getItem('activities')) || [];
            const indices = Array.from(checkboxes).map(cb => parseInt(cb.value));
            const filteredLogs = activities.filter((_, index) => !indices.includes(index));
            localStorage.setItem('activities', JSON.stringify(filteredLogs));
            loadLogs();
            showMessage(`${indices.length} log entries deleted`, 'success');
            logActivity(getCurrentUsername(), 'Delete Logs', 'Success', `Deleted ${indices.length} entries`);
        }
    );
}

// Refresh logs
function refreshLogs() {
    loadLogs();
    showMessage('Logs refreshed', 'success');
}

// Show admin profile
function showAdminProfile() {
    const modal = document.getElementById('profileModal');
    const currentUsername = document.getElementById('currentUsername');
    const profilePreview = document.getElementById('profilePhotoPreview');
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (modal) modal.style.display = 'block';
    if (currentUsername && currentUser) currentUsername.value = currentUser.username;
    if (profilePreview && currentUser?.profilePhoto) {
        profilePreview.src = currentUser.profilePhoto;
    } else {
        profilePreview.src = 'https://via.placeholder.com/100x100/2563eb/ffffff?text=U';
    }
}

// Show change username
function showChangeUsername() {
    showAdminProfile();
}

// Show change password
function showChangePassword() {
    showAdminProfile();
}

// Preview photo
function previewPhoto(input) {
    if (input.files && input.files[0]) {
        showConfirm(
            'Update Profile Photo',
            'Change your profile photo?',
            function() {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const preview = document.getElementById('profilePhotoPreview');
                    if (preview) preview.src = e.target.result;
                    
                    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
                    if (currentUser) {
                        currentUser.profilePhoto = e.target.result;
                        const users = JSON.parse(localStorage.getItem('users')) || {};
                        if (users[currentUser.username]) {
                            users[currentUser.username].profilePhoto = e.target.result;
                            localStorage.setItem('users', JSON.stringify(users));
                        }
                        localStorage.setItem('currentUser', JSON.stringify(currentUser));
                    }
                    showMessage('Profile photo updated', 'success');
                    logActivity(getCurrentUsername(), 'Update Profile Photo', 'Success');
                };
                reader.readAsDataURL(input.files[0]);
            }
        );
    }
}

// Remove photo
function removePhoto() {
    showConfirm(
        'Remove Photo',
        'Are you sure you want to remove your profile photo?',
        function() {
            const preview = document.getElementById('profilePhotoPreview');
            if (preview) preview.src = 'https://via.placeholder.com/100x100/2563eb/ffffff?text=U';
            
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            if (currentUser) {
                currentUser.profilePhoto = null;
                const users = JSON.parse(localStorage.getItem('users')) || {};
                if (users[currentUser.username]) {
                    users[currentUser.username].profilePhoto = null;
                    localStorage.setItem('users', JSON.stringify(users));
                }
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
            }
            showMessage('Profile photo removed', 'success');
            logActivity(getCurrentUsername(), 'Remove Profile Photo', 'Success');
        }
    );
}

// Update username
function updateUsername() {
    const newUsername = document.getElementById('newUsername')?.value.trim();
    if (!newUsername) {
        showMessage('Please enter new username', 'error');
        return;
    }
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const users = JSON.parse(localStorage.getItem('users')) || {};
    
    if (users[newUsername]) {
        showMessage('Username already taken', 'error');
        return;
    }
    
    showConfirm(
        'Change Username',
        `Are you sure you want to change your username from "${currentUser.username}" to "${newUsername}"?`,
        function() {
            users[newUsername] = { ...users[currentUser.username] };
            delete users[currentUser.username];
            currentUser.username = newUsername;
            
            localStorage.setItem('users', JSON.stringify(users));
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            showMessage('Username updated successfully', 'success');
            logActivity(getCurrentUsername(), 'Change Username', 'Success', `From ${currentUser.username} to ${newUsername}`);
            setTimeout(() => location.reload(), 1500);
        }
    );
}

// Update password
function updatePassword() {
    const current = document.getElementById('currentPassword')?.value;
    const newPass = document.getElementById('newPassword')?.value;
    const confirm = document.getElementById('confirmNewPassword')?.value;
    
    if (!current || !newPass || !confirm) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const users = JSON.parse(localStorage.getItem('users')) || {};
    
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
            showMessage('Password updated successfully', 'success');
            logActivity(getCurrentUsername(), 'Change Password', 'Success');
            
            document.getElementById('currentPassword').value = '';
            document.getElementById('newPassword').value = '';
            document.getElementById('confirmNewPassword').value = '';
            
            closeModal('profileModal');
        }
    );
}

// System settings
function showSystemSettings() {
    const emailNotifications = localStorage.getItem('emailNotifications') === 'true';
    const smsAlerts = localStorage.getItem('smsAlerts') === 'true';
    const backupSchedule = localStorage.getItem('backupSchedule') || 'daily';
    const twoFactorAuth = localStorage.getItem('twoFactorAuth') === 'true';
    const autoBackup = localStorage.getItem('autoBackup') === 'true';
    
    const settingsHTML = `
        <div class="user-details-content">
            <h2>System Settings</h2>
            
            <div class="settings-grid" style="margin-top: 20px;">
                <button onclick="toggleEmailNotifications()" class="settings-btn ${emailNotifications ? 'active' : ''}">
                    <i class="fas fa-envelope"></i> Email Notifications ${emailNotifications ? '(ON)' : '(OFF)'}
                </button>
                <button onclick="toggleSMSAlerts()" class="settings-btn ${smsAlerts ? 'active' : ''}">
                    <i class="fas fa-sms"></i> SMS Alerts ${smsAlerts ? '(ON)' : '(OFF)'}
                </button>
                <button onclick="configureBackupSchedule()" class="settings-btn">
                    <i class="fas fa-clock"></i> Backup Schedule (${backupSchedule})
                </button>
                <button onclick="toggleTwoFactorAuth()" class="settings-btn ${twoFactorAuth ? 'active' : ''}">
                    <i class="fas fa-shield-alt"></i> Two-Factor Auth ${twoFactorAuth ? '(ON)' : '(OFF)'}
                </button>
                <button onclick="toggleAutoBackup()" class="settings-btn ${autoBackup ? 'active' : ''}">
                    <i class="fas fa-database"></i> Auto Backup ${autoBackup ? '(ON)' : '(OFF)'}
                </button>
                <button onclick="viewSystemHealth()" class="settings-btn">
                    <i class="fas fa-heartbeat"></i> System Health
                </button>
                <button onclick="viewAuditLogs()" class="settings-btn">
                    <i class="fas fa-history"></i> Audit Logs
                </button>
                <button onclick="configureTheme()" class="settings-btn">
                    <i class="fas fa-palette"></i> Theme Settings
                </button>
            </div>
        </div>
    `;
    
    showModal('System Settings', settingsHTML);
}

// Toggle email notifications
function toggleEmailNotifications() {
    const current = localStorage.getItem('emailNotifications') === 'true';
    showConfirm(
        'Email Notifications',
        `${!current ? 'Enable' : 'Disable'} email notifications?`,
        function() {
            localStorage.setItem('emailNotifications', !current);
            showMessage(`Email notifications ${!current ? 'enabled' : 'disabled'}`, 'success');
            logActivity(getCurrentUsername(), 'Toggle Email Notifications', 'Success', !current ? 'ON' : 'OFF');
            showSystemSettings();
        }
    );
}

// Toggle SMS alerts
function toggleSMSAlerts() {
    const current = localStorage.getItem('smsAlerts') === 'true';
    showConfirm(
        'SMS Alerts',
        `${!current ? 'Enable' : 'Disable'} SMS alerts?`,
        function() {
            localStorage.setItem('smsAlerts', !current);
            showMessage(`SMS alerts ${!current ? 'enabled' : 'disabled'}`, 'success');
            logActivity(getCurrentUsername(), 'Toggle SMS Alerts', 'Success', !current ? 'ON' : 'OFF');
            showSystemSettings();
        }
    );
}

// Configure backup schedule
function configureBackupSchedule() {
    const schedules = ['daily', 'weekly', 'monthly', 'manual'];
    const current = localStorage.getItem('backupSchedule') || 'daily';
    const currentIndex = schedules.indexOf(current);
    const next = schedules[(currentIndex + 1) % schedules.length];
    
    showConfirm(
        'Backup Schedule',
        `Change backup schedule from ${current} to ${next}?`,
        function() {
            localStorage.setItem('backupSchedule', next);
            showMessage(`Backup schedule set to: ${next}`, 'success');
            logActivity(getCurrentUsername(), 'Configure Backup', 'Success', next);
            showSystemSettings();
        }
    );
}

// Toggle two factor auth
function toggleTwoFactorAuth() {
    const current = localStorage.getItem('twoFactorAuth') === 'true';
    showConfirm(
        'Two-Factor Authentication',
        `${!current ? 'Enable' : 'Disable'} two-factor authentication?`,
        function() {
            localStorage.setItem('twoFactorAuth', !current);
            showMessage(`Two-factor authentication ${!current ? 'enabled' : 'disabled'}`, 'success');
            logActivity(getCurrentUsername(), 'Toggle 2FA', 'Success', !current ? 'ON' : 'OFF');
            showSystemSettings();
        }
    );
}

// Toggle auto backup
function toggleAutoBackup() {
    const current = localStorage.getItem('autoBackup') === 'true';
    showConfirm(
        'Auto Backup',
        `${!current ? 'Enable' : 'Disable'} automatic backups?`,
        function() {
            localStorage.setItem('autoBackup', !current);
            showMessage(`Auto backup ${!current ? 'enabled' : 'disabled'}`, 'success');
            logActivity(getCurrentUsername(), 'Toggle Auto Backup', 'Success', !current ? 'ON' : 'OFF');
            showSystemSettings();
        }
    );
}

// View system health
function viewSystemHealth() {
    const metrics = getSystemMetrics();
    
    const healthHTML = `
        <div class="user-details-content">
            <h2>System Health</h2>
            <div class="user-detail-section">
                <h3><i class="fas fa-heartbeat"></i> Status: <span style="color: #10b981">Healthy</span></h3>
                <div class="user-detail-item">
                    <span class="label">Total Users:</span>
                    <span class="value">${metrics.totalUsers}</span>
                </div>
                <div class="user-detail-item">
                    <span class="label">Active Today:</span>
                    <span class="value">${metrics.activeUsers}</span>
                </div>
                <div class="user-detail-item">
                    <span class="label">Storage Used:</span>
                    <span class="value">${metrics.storageUsed}</span>
                </div>
                <div class="user-detail-item">
                    <span class="label">Last Backup:</span>
                    <span class="value">${metrics.lastBackup}</span>
                </div>
            </div>
        </div>
    `;
    
    showModal('System Health', healthHTML);
}

// View audit logs
function viewAuditLogs() {
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    
    const auditHTML = `
        <div class="user-details-content">
            <h2>Audit Logs (Last 10)</h2>
            ${activities.slice(0, 10).map(log => `
                <div class="user-detail-section">
                    <div class="user-detail-item">
                        <span class="label">Time:</span>
                        <span class="value">${new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                    <div class="user-detail-item">
                        <span class="label">User:</span>
                        <span class="value">${log.username}</span>
                    </div>
                    <div class="user-detail-item">
                        <span class="label">Action:</span>
                        <span class="value">${log.action}</span>
                    </div>
                    <div class="user-detail-item">
                        <span class="label">Status:</span>
                        <span class="value">${log.status}</span>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    showModal('Audit Logs', auditHTML);
}

// Configure theme
function configureTheme() {
    const currentTheme = localStorage.getItem('theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    showConfirm(
        'Theme Settings',
        `Switch to ${newTheme} mode?`,
        function() {
            localStorage.setItem('theme', newTheme);
            document.documentElement.setAttribute('data-theme', newTheme);
            
            const themeToggle = document.getElementById('themeToggle');
            if (themeToggle) {
                themeToggle.checked = newTheme === 'dark';
            }
            
            showMessage(`Theme changed to ${newTheme} mode`, 'success');
            logActivity(getCurrentUsername(), 'Change Theme', 'Success', newTheme);
        }
    );
}

// Configure language
function configureLanguage() {
    showMessage('Language settings updated', 'success');
}

// Configure email settings
function configureEmailSettings() {
    showMessage('Email settings configured', 'success');
}

// Configure security settings
function configureSecuritySettings() {
    showMessage('Security settings updated', 'success');
}

// Add user notification
function addUserNotification(username, message) {
    const notificationsKey = `notifications_${username}`;
    const notifications = JSON.parse(localStorage.getItem(notificationsKey)) || [];
    notifications.unshift({
        id: Date.now(),
        message: message,
        time: new Date().toISOString(),
        read: false
    });
    localStorage.setItem(notificationsKey, JSON.stringify(notifications));
}

// Load user list
function loadUserList() {
    const userList = document.getElementById('userList');
    if (!userList) return;
    
    const users = JSON.parse(localStorage.getItem('users')) || {};
    
    userList.innerHTML = '';
    Object.entries(users).forEach(([username, userData]) => {
        if (username !== 'admin') {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><input type="checkbox" class="user-select" value="${username}"></td>
                <td>${username}</td>
                <td>${userData.email || 'No email'}</td>
                <td><span class="role-badge ${userData.role || 'student'}">${userData.role || 'student'}</span></td>
                <td><span class="status-badge ${userData.status || 'active'}">${userData.status || 'active'}</span></td>
                <td>${userData.lastLogin ? new Date(userData.lastLogin).toLocaleString() : 'Never'}</td>
                <td>${userData.memberSince || 'N/A'}</td>
                <td>
                    <button class="action-btn-small" onclick="editUser('${username}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn-small" onclick="toggleBlockUser('${username}')">
                        <i class="fas ${userData.status === 'blocked' ? 'fa-unlock' : 'fa-ban'}"></i>
                    </button>
                    <button class="action-btn-small delete" onclick="deleteUser('${username}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            userList.appendChild(row);
        }
    });
}

// Filter users
function filterUsers() {
    const search = document.getElementById('userSearch')?.value.toLowerCase() || '';
    const role = document.getElementById('roleFilter')?.value || 'all';
    const status = document.getElementById('statusFilter')?.value || 'all';
    
    const rows = document.querySelectorAll('#userList tr');
    rows.forEach(row => {
        const username = row.cells[1].textContent.toLowerCase();
        const userRole = row.cells[3].textContent.toLowerCase();
        const userStatus = row.cells[4].textContent.toLowerCase();
        
        const matchesSearch = username.includes(search);
        const matchesRole = role === 'all' || userRole === role;
        const matchesStatus = status === 'all' || userStatus === status;
        
        row.style.display = matchesSearch && matchesRole && matchesStatus ? '' : 'none';
    });
}

// Edit user
function editUser(username) {
    const users = JSON.parse(localStorage.getItem('users')) || {};
    const user = users[username];
    const modal = document.getElementById('userEditModal');
    const form = document.getElementById('userEditForm');
    
    if (!modal || !form) return;
    
    form.innerHTML = `
        <div class="input-group">
            <label>Username:</label>
            <input type="text" id="editUsername" value="${username}" readonly class="readonly-field">
        </div>
        <div class="input-group">
            <label>Email:</label>
            <input type="email" id="editEmail" value="${user.email || ''}" placeholder="user@example.com">
        </div>
        <div class="input-group">
            <label>Password:</label>
            <div class="password-field-container">
                <input type="text" id="editPassword" value="${user.password || ''}" placeholder="User password">
                <small class="field-hint"><i class="fas fa-info-circle"></i> Password is visible for editing</small>
            </div>
        </div>
        <div class="input-group">
            <label>Role:</label>
            <select id="editRole">
                <option value="student" ${user.role === 'student' ? 'selected' : ''}>Student</option>
                <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
            </select>
        </div>
        <div class="input-group">
            <label>Status:</label>
            <select id="editStatus">
                <option value="active" ${user.status === 'active' || !user.status ? 'selected' : ''}>Active</option>
                <option value="blocked" ${user.status === 'blocked' ? 'selected' : ''}>Blocked</option>
            </select>
        </div>
        <div class="input-group">
            <label>Member Since:</label>
            <input type="text" id="editMemberSince" value="${user.memberSince || 'N/A'}" readonly class="readonly-field">
        </div>
        <div class="input-group">
            <label>Last Login:</label>
            <input type="text" id="editLastLogin" value="${user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}" readonly class="readonly-field">
        </div>
        <div class="input-group">
            <label>Star Rating:</label>
            <input type="number" id="editStarRating" min="0" max="5" value="${user.starRating || 0}" placeholder="0-5">
        </div>
        <div class="input-group">
            <label>Additional Info:</label>
            <textarea id="editAdditionalInfo" rows="2" placeholder="Additional user notes..." style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">${user.additionalInfo || ''}</textarea>
        </div>
        <div class="modal-actions" style="display: flex; gap: 10px; margin-top: 20px;">
            <button onclick="saveUserEdit('${username}')" class="admin-action-btn" style="flex: 2;">
                <i class="fas fa-save"></i> Save Changes
            </button>
            <button onclick="closeModal('userEditModal')" class="refresh-btn" style="flex: 1;">
                <i class="fas fa-times"></i> Cancel
            </button>
        </div>
    `;
    
    modal.style.display = 'block';
}

// Save user edit
function saveUserEdit(username) {
    const email = document.getElementById('editEmail').value;
    const role = document.getElementById('editRole').value;
    const status = document.getElementById('editStatus').value;
    const password = document.getElementById('editPassword').value;
    const starRating = document.getElementById('editStarRating')?.value || 0;
    const additionalInfo = document.getElementById('editAdditionalInfo')?.value || '';
    
    showConfirm(
        'Save Changes',
        `Save changes for user "${username}"?`,
        function() {
            const users = JSON.parse(localStorage.getItem('users')) || {};
            const ratings = JSON.parse(localStorage.getItem('userRatings')) || {};
            
            users[username].email = email;
            users[username].role = role;
            users[username].status = status;
            users[username].password = password;
            users[username].starRating = parseInt(starRating);
            users[username].additionalInfo = additionalInfo;
            users[username].lastUpdated = new Date().toISOString();
            
            ratings[username] = parseInt(starRating);
            
            localStorage.setItem('users', JSON.stringify(users));
            localStorage.setItem('userRatings', JSON.stringify(ratings));
            
            logActivity(getCurrentUsername(), 'Edit User', 'Success', `Updated ${username}`);
            
            closeModal('userEditModal');
            loadUserList();
            loadAchievementUsers();
            showMessage(`User ${username} updated successfully`, 'success');
        }
    );
}

// Toggle block user
function toggleBlockUser(username) {
    const users = JSON.parse(localStorage.getItem('users')) || {};
    const newStatus = users[username].status === 'blocked' ? 'active' : 'blocked';
    const action = newStatus === 'blocked' ? 'block' : 'unblock';
    
    showConfirm(
        `${action === 'block' ? 'Block' : 'Unblock'} User`,
        `Are you sure you want to ${action} user "${username}"?`,
        function() {
            users[username].status = newStatus;
            localStorage.setItem('users', JSON.stringify(users));
            loadUserList();
            showMessage(`User ${username} ${action}ed`, 'success');
            logActivity(getCurrentUsername(), `${action === 'block' ? 'Block' : 'Unblock'} User`, 'Success', username);
        }
    );
}

// Delete user
function deleteUser(username) {
    showConfirm(
        '⚠️ Delete User',
        `Are you absolutely sure you want to permanently delete user "${username}" and all their data? This action CANNOT be undone.`,
        function() {
            const users = JSON.parse(localStorage.getItem('users')) || {};
            delete users[username];
            localStorage.setItem('users', JSON.stringify(users));
            loadUserList();
            loadAchievementUsers();
            logActivity(getCurrentUsername(), 'Delete User', 'Success', username);
            showMessage(`User ${username} deleted`, 'success');
        }
    );
}

// Helper function to get current username
function getCurrentUsername() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    return currentUser ? currentUser.username : null;
}

// Log activity
function logActivity(username, action, status, details = '') {
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    activities.unshift({
        timestamp: new Date().toISOString(),
        username: username || 'System',
        action: action,
        status: status,
        details: details,
        ip: '127.0.0.1'
    });
    
    // Keep only last 1000 logs
    const trimmedActivities = activities.slice(0, 1000);
    localStorage.setItem('activities', JSON.stringify(trimmedActivities));
}

// Show message
function showMessage(text, type = 'info') {
    const messageEl = document.getElementById('message');
    if (!messageEl) return;
    
    messageEl.textContent = text;
    messageEl.className = `message-toast ${type}`;
    messageEl.style.display = 'block';
    
    setTimeout(() => {
        messageEl.style.display = 'none';
    }, 3000);
}

// Show confirmation dialog
function showConfirm(title, message, onConfirm) {
    let confirmModal = document.getElementById('confirmModal');
    if (!confirmModal) {
        confirmModal = document.createElement('div');
        confirmModal.id = 'confirmModal';
        confirmModal.className = 'modal';
        document.body.appendChild(confirmModal);
    }
    
    confirmModal.innerHTML = `
        <div class="modal-content" style="max-width: 400px;">
            <h3 style="color: var(--text-primary); margin-bottom: 15px;">${title}</h3>
            <p style="color: var(--text-secondary); margin-bottom: 25px; line-height: 1.6;">${message}</p>
            <div style="display: flex; gap: 10px; justify-content: flex-end;">
                <button onclick="closeConfirmModal()" class="refresh-btn" style="padding: 10px 20px;">
                    <i class="fas fa-times"></i> Cancel
                </button>
                <button onclick="executeConfirm()" class="admin-action-btn" style="padding: 10px 20px;">
                    <i class="fas fa-check"></i> Confirm
                </button>
            </div>
        </div>
    `;
    
    confirmModal.style.display = 'block';
    window.confirmCallback = onConfirm;
}

// Close confirm modal
function closeConfirmModal() {
    const modal = document.getElementById('confirmModal');
    if (modal) modal.style.display = 'none';
    window.confirmCallback = null;
}

// Execute confirmation
function executeConfirm() {
    if (window.confirmCallback) {
        window.confirmCallback();
    }
    closeConfirmModal();
}

// Close modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'none';
}

// Toggle admin dropdown
function toggleAdminDropdown() {
    const dropdown = document.getElementById('adminDropdown');
    if (dropdown) dropdown.classList.toggle('show');
}

// Logout function
function logout() {
    showConfirm(
        'Logout',
        'Are you sure you want to logout?',
        function() {
            localStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        }
    );
}

// Password Reset Request Functions

// Load pending password reset requests as floating cards
function loadPasswordResetCards() {
    const container = document.getElementById('passwordResetRequestsContainer');
    if (!container) return;

    const requests = JSON.parse(localStorage.getItem('passwordResetRequests')) || [];
    const pending = requests.filter(r => r.status === 'pending');

    if (pending.length === 0) {
        container.style.display = 'none';
        return;
    }

    container.style.display = 'flex';
    container.innerHTML = pending.map(req => `
        <div class="announcement-card" style="background: linear-gradient(135deg, #f39c12, #e67e22);" data-id="${req.id}">
            <div class="announcement-header">
                <h3><i class="fas fa-key"></i> Password Reset</h3>
                <div class="date-tag">
                    <i class="far fa-clock"></i> ${new Date(req.requestedAt).toLocaleTimeString()}
                </div>
            </div>
            <div class="announcement-content">
                <div class="announcement-message">
                    <strong>${req.username}</strong> (${req.email}) requested password reset.
                </div>
            </div>
            <div class="announcement-footer">
                <div style="display: flex; gap: 10px;">
                    <button class="mini-btn" onclick="approvePasswordResetCard(${req.id})" style="background: #27ae60;">Approve</button>
                    <button class="mini-btn" onclick="denyPasswordResetCard(${req.id})" style="background: #c0392b;">Deny</button>
                    <button class="mini-btn" onclick="deletePasswordResetRequest(${req.id})" style="background: #7f8c8d;" title="Delete permanently">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Approve from card
function approvePasswordResetCard(requestId) {
    const requests = JSON.parse(localStorage.getItem('passwordResetRequests')) || [];
    const req = requests.find(r => r.id === requestId);
    if (!req) return;

    const users = JSON.parse(localStorage.getItem('users')) || {};
    const user = users[req.username];
    if (!user) {
        showMessage('User not found', 'error');
        return;
    }

    showConfirm(
        'Approve Request',
        `Password for ${req.username} is: <strong>${user.password}</strong><br><br>Notify user?`,
        function() {
            req.status = 'approved';
            req.approvedAt = new Date().toISOString();
            localStorage.setItem('passwordResetRequests', JSON.stringify(requests));

            // Notify user
            const notifKey = `notifications_${req.username}`;
            const userNotifs = JSON.parse(localStorage.getItem(notifKey)) || [];
            userNotifs.unshift({
                id: Date.now(),
                message: `Your password reset request was approved. Your password is: ${user.password}`,
                time: new Date().toISOString(),
                read: false
            });
            localStorage.setItem(notifKey, JSON.stringify(userNotifs));

            showMessage('Request approved and user notified.', 'success');
            loadPasswordResetCards();
            loadPasswordResetRequestsTable();
        }
    );
}

// Deny from card
function denyPasswordResetCard(requestId) {
    showConfirm(
        'Deny Request',
        'Are you sure you want to deny this request?',
        function() {
            const requests = JSON.parse(localStorage.getItem('passwordResetRequests')) || [];
            const req = requests.find(r => r.id === requestId);
            if (req) {
                req.status = 'denied';
                req.deniedAt = new Date().toISOString();
                localStorage.setItem('passwordResetRequests', JSON.stringify(requests));

                // Notify user
                const notifKey = `notifications_${req.username}`;
                const userNotifs = JSON.parse(localStorage.getItem(notifKey)) || [];
                userNotifs.unshift({
                    id: Date.now(),
                    message: `Your password reset request was denied. Please contact admin.`,
                    time: new Date().toISOString(),
                    read: false
                });
                localStorage.setItem(notifKey, JSON.stringify(userNotifs));
            }
            showMessage('Request denied.', 'success');
            loadPasswordResetCards();
            loadPasswordResetRequestsTable();
        }
    );
}

// Delete a password reset request permanently
function deletePasswordResetRequest(requestId) {
    showConfirm(
        'Delete Request',
        'Are you sure you want to permanently delete this request?',
        function() {
            let requests = JSON.parse(localStorage.getItem('passwordResetRequests')) || [];
            requests = requests.filter(r => r.id !== requestId);
            localStorage.setItem('passwordResetRequests', JSON.stringify(requests));

            // Also remove from dismissed list if present
            let dismissed = JSON.parse(localStorage.getItem('dismissedPasswordRequests')) || [];
            dismissed = dismissed.filter(id => id !== requestId);
            localStorage.setItem('dismissedPasswordRequests', JSON.stringify(dismissed));

            showMessage('Request deleted.', 'success');
            loadPasswordResetCards();
            loadPasswordResetRequestsTable();
        }
    );
}

// Load table for history
function loadPasswordResetRequestsTable() {
    const list = document.getElementById('passwordResetRequestsList');
    if (!list) return;

    const requests = JSON.parse(localStorage.getItem('passwordResetRequests')) || [];
    if (requests.length === 0) {
        list.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 20px;">No requests</td></tr>';
        return;
    }

    list.innerHTML = requests.map(req => `
        <tr>
            <td>${req.username}</td>
            <td>${req.email}</td>
            <td>${new Date(req.requestedAt).toLocaleString()}</td>
            <td><span class="status-badge ${req.status}">${req.status}</span></td>
            <td>
                ${req.status === 'pending' ? `
                    <button class="action-btn-small" onclick="approvePasswordResetCard(${req.id})">
                        <i class="fas fa-check"></i> Approve
                    </button>
                    <button class="action-btn-small delete" onclick="denyPasswordResetCard(${req.id})">
                        <i class="fas fa-times"></i> Deny
                    </button>
                ` : ''}
                <button class="action-btn-small delete" onclick="deletePasswordResetRequest(${req.id})" title="Delete permanently">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Monitor for new requests
function monitorPasswordResetRequests() {
    setInterval(() => {
        loadPasswordResetCards();
        loadPasswordResetRequestsTable();
    }, 3000);
}

// Close dropdown when clicking outside
window.onclick = function(event) {
    if (!event.target.matches('.btn-admin') && !event.target.matches('.btn-admin *')) {
        const dropdown = document.getElementById('adminDropdown');
        if (dropdown && dropdown.classList.contains('show')) {
            dropdown.classList.remove('show');
        }
    }
}

// Export functions
window.loadSystemStats = loadSystemStats;
window.loadAchievementUsers = loadAchievementUsers;
window.setUserRating = setUserRating;
window.toggleAchievement = toggleAchievement;
window.saveAchievements = saveAchievements;
window.filterAchievementUsers = filterAchievementUsers;
window.switchNotesCategory = switchNotesCategory;
window.saveNote = saveNote;
window.clearNoteForm = clearNoteForm;
window.editNote = editNote;
window.updateNote = updateNote;
window.deleteNote = deleteNote;
window.previewNote = previewNote;
window.loadNotesList = loadNotesList;
window.deleteTopic = deleteTopic;
window.bulkUserAction = bulkUserAction;
window.selectAllUsers = selectAllUsers;
window.exportLogsToCSV = exportLogsToCSV;
window.filterLogsByDate = filterLogsByDate;
window.searchLogs = searchLogs;
window.generateSystemReport = generateSystemReport;
window.scheduleBackup = scheduleBackup;
window.restoreFromBackup = restoreFromBackup;
window.cleanupOldLogs = cleanupOldLogs;
window.postAnnouncement = postAnnouncement;
window.loadAnnouncements = loadAnnouncements;
window.deleteAnnouncement = deleteAnnouncement;
window.toggleMaintenanceMode = toggleMaintenanceMode;
window.uploadFiles = uploadFiles;
window.postFiles = postFiles;
window.deleteFile = deleteFile;
window.switchCategory = switchCategory;
window.exportData = exportData;
window.backupSystem = backupSystem;
window.clearCache = clearCache;
window.viewFullLogs = viewFullLogs;
window.showUserAnalytics = showUserAnalytics;
window.showStudentAnalytics = showStudentAnalytics;
window.showTopicAnalytics = showTopicAnalytics;
window.showActiveToday = showActiveToday;
window.loadLogs = loadLogs;
window.selectAllLogs = selectAllLogs;
window.deleteSelectedLogs = deleteSelectedLogs;
window.refreshLogs = refreshLogs;
window.showSystemSettings = showSystemSettings;
window.toggleEmailNotifications = toggleEmailNotifications;
window.toggleSMSAlerts = toggleSMSAlerts;
window.configureBackupSchedule = configureBackupSchedule;
window.toggleTwoFactorAuth = toggleTwoFactorAuth;
window.toggleAutoBackup = toggleAutoBackup;
window.viewSystemHealth = viewSystemHealth;
window.viewAuditLogs = viewAuditLogs;
window.configureTheme = configureTheme;
window.configureLanguage = configureLanguage;
window.configureEmailSettings = configureEmailSettings;
window.configureSecuritySettings = configureSecuritySettings;
window.showAdminProfile = showAdminProfile;
window.showChangeUsername = showChangeUsername;
window.showChangePassword = showChangePassword;
window.previewPhoto = previewPhoto;
window.removePhoto = removePhoto;
window.updateUsername = updateUsername;
window.updatePassword = updatePassword;
window.editUser = editUser;
window.saveUserEdit = saveUserEdit;
window.toggleBlockUser = toggleBlockUser;
window.deleteUser = deleteUser;
window.filterUsers = filterUsers;
window.loadUserList = loadUserList;
window.toggleAdminDropdown = toggleAdminDropdown;
window.logout = logout;
window.closeModal = closeModal;
window.showConfirm = showConfirm;
window.closeConfirmModal = closeConfirmModal;
window.executeConfirm = executeConfirm;
window.loadPasswordResetCards = loadPasswordResetCards;
window.loadPasswordResetRequestsTable = loadPasswordResetRequestsTable;
window.approvePasswordResetCard = approvePasswordResetCard;
window.denyPasswordResetCard = denyPasswordResetCard;
window.deletePasswordResetRequest = deletePasswordResetRequest;