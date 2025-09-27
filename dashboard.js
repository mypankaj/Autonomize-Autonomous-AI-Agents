// Dashboard JavaScript - Full-Featured AI Agent Platform
let charts = {};
let simulationSpeed = 'normal';
let isPaused = false;
let darkMode = false;
let notificationCount = 0;
let simulationIntervals = []; // Store interval IDs for cleanup

// Sample data for simulation
const sampleAgents = [
    { id: 1, name: 'E-commerce Agent', status: 'active', tasks: 45, performance: 98.2, lastActivity: '2 min ago', type: 'ecommerce' },
    { id: 2, name: 'Logistics Agent', status: 'active', tasks: 32, performance: 95.7, lastActivity: '5 min ago', type: 'logistics' },
    { id: 3, name: 'Finance Agent', status: 'idle', tasks: 18, performance: 99.1, lastActivity: '15 min ago', type: 'finance' },
    { id: 4, name: 'Customer Support Agent', status: 'active', tasks: 67, performance: 96.8, lastActivity: '1 min ago', type: 'support' },
    { id: 5, name: 'Analytics Agent', status: 'offline', tasks: 0, performance: 0, lastActivity: '2 hours ago', type: 'analytics' },
    { id: 6, name: 'Marketing Agent', status: 'active', tasks: 23, performance: 94.3, lastActivity: '8 min ago', type: 'marketing' }
];

const sampleTasks = [
    { id: 1, name: 'Process Customer Orders', agent: 'E-commerce Agent', status: 'in-progress', priority: 'high', startTime: '10:30 AM', type: 'customer-support' },
    { id: 2, name: 'Optimize Delivery Routes', agent: 'Logistics Agent', status: 'pending', priority: 'medium', startTime: '11:00 AM', type: 'logistics' },
    { id: 3, name: 'Fraud Detection Scan', agent: 'Finance Agent', status: 'completed', priority: 'high', startTime: '09:15 AM', type: 'finance' },
    { id: 4, name: 'Generate Sales Report', agent: 'Analytics Agent', status: 'pending', priority: 'low', startTime: '02:00 PM', type: 'analytics' },
    { id: 5, name: 'Customer Query Response', agent: 'Customer Support Agent', status: 'in-progress', priority: 'high', startTime: '10:45 AM', type: 'customer-support' }
];

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    
    // Delay heavy operations to improve loading
    setTimeout(() => {
        initializeCharts();
        populateAgentsTable();
        populateTasksBoard();
        populateNotifications();
    }, 100);
    
    // Start simulations after everything loads
    setTimeout(() => {
        startSimulations();
    }, 500);
    
    // Set initial theme
    if (localStorage.getItem('darkMode') === 'true') {
        enableDarkMode();
    }
});

// Navigation between sections
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.dashboard-section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update nav items using data-section
    const allNavItems = document.querySelectorAll('.nav-item');
    allNavItems.forEach(item => item.classList.remove('active'));
    
    const activeItems = document.querySelectorAll(`[data-section="${sectionId}"]`);
    activeItems.forEach(item => item.classList.add('active'));
    
    // Update charts if switching to analytics
    if (sectionId === 'analytics') {
        setTimeout(() => {
            if (charts.analyticsLine) {
                charts.analyticsLine.resize();
                charts.analyticsLine.update();
            }
            if (charts.analyticsBar) {
                charts.analyticsBar.resize();
                charts.analyticsBar.update();
            }
            if (charts.analyticsPie) {
                charts.analyticsPie.resize();
                charts.analyticsPie.update();
            }
        }, 200);
    }
}

// Toggle sidebar
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('collapsed');
    }
}

// Mobile menu functionality
let mobileMenuOpen = false;

function toggleMobileMenu() {
    const mobileNav = document.getElementById('mobile-nav');
    const mobileNavOverlay = document.getElementById('mobile-nav-overlay');
    const menuBtn = document.getElementById('mobile-menu-btn');
    
    mobileMenuOpen = !mobileMenuOpen;
    
    if (mobileMenuOpen) {
        mobileNav.classList.add('active');
        mobileNavOverlay.classList.add('active');
        menuBtn.classList.add('active');
        document.body.style.overflow = 'hidden';
    } else {
        closeMobileMenu();
    }
}

function closeMobileMenu() {
    const mobileNav = document.getElementById('mobile-nav');
    const mobileNavOverlay = document.getElementById('mobile-nav-overlay');
    const menuBtn = document.getElementById('mobile-menu-btn');
    
    if (!mobileMenuOpen) return;
    
    mobileMenuOpen = false;
    mobileNav.classList.remove('active');
    mobileNavOverlay.classList.remove('active');
    menuBtn.classList.remove('active');
    document.body.style.overflow = '';
}

// Make functions globally accessible
window.toggleSidebar = toggleSidebar;
window.toggleMobileMenu = toggleMobileMenu;
window.closeMobileMenu = closeMobileMenu;

// Toggle theme
function toggleTheme() {
    darkMode = !darkMode;
    if (darkMode) {
        enableDarkMode();
    } else {
        disableDarkMode();
    }
    localStorage.setItem('darkMode', darkMode);
}

function enableDarkMode() {
    document.body.classList.add('dark-mode');
    const themeIcon = document.querySelector('.theme-toggle i');
    if (themeIcon) themeIcon.className = 'fas fa-sun';
    darkMode = true;
}

function disableDarkMode() {
    document.body.classList.remove('dark-mode');
    const themeIcon = document.querySelector('.theme-toggle i');
    if (themeIcon) themeIcon.className = 'fas fa-moon';
    darkMode = false;
}

// Initialize all charts
function initializeCharts() {
    try {
        // Dashboard Tasks Chart
        const tasksCtx = document.getElementById('tasksChart');
        if (tasksCtx) {
            charts.tasksChart = new Chart(tasksCtx.getContext('2d'), {
                type: 'line',
                data: {
                    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                    datasets: [{
                        label: 'Tasks Completed',
                        data: [45, 52, 48, 61, 55, 67, 73],
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        y: { 
                            beginAtZero: true,
                            grid: { color: 'rgba(148, 163, 184, 0.1)' },
                            ticks: { color: '#94a3b8' }
                        },
                        x: {
                            grid: { color: 'rgba(148, 163, 184, 0.1)' },
                            ticks: { color: '#94a3b8' }
                        }
                    }
                }
            });
        }

        // Dashboard Agent Chart
        const agentCtx = document.getElementById('agentChart');
        if (agentCtx) {
            charts.agentChart = new Chart(agentCtx.getContext('2d'), {
                type: 'doughnut',
                data: {
                    labels: ['Active', 'Idle', 'Offline'],
                    datasets: [{
                        data: [6, 1, 1],
                        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { 
                            position: 'bottom',
                            labels: { color: '#94a3b8' }
                        }
                    }
                }
            });
        }

        // Initialize analytics charts
        setTimeout(() => initializeAnalyticsCharts(), 100);
    } catch (error) {
        console.error('Chart initialization error:', error);
    }
}

// Initialize analytics charts
function initializeAnalyticsCharts() {
    try {
        // Line Chart
        const lineCtx = document.getElementById('analyticsLineChart');
        if (lineCtx) {
            charts.analyticsLine = new Chart(lineCtx.getContext('2d'), {
                type: 'line',
                data: {
                    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                    datasets: [{
                        label: 'Tasks Completed',
                        data: [320, 450, 380, 520],
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 2,
                        fill: true
                    }, {
                        label: 'Success Rate (%)',
                        data: [94, 96, 95, 97],
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 2,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { 
                        legend: { 
                            display: false,
                            labels: { color: '#94a3b8' }
                        }
                    },
                    scales: { 
                        y: { 
                            beginAtZero: true,
                            grid: { color: 'rgba(148, 163, 184, 0.1)' },
                            ticks: { color: '#94a3b8' }
                        },
                        x: {
                            grid: { color: 'rgba(148, 163, 184, 0.1)' },
                            ticks: { color: '#94a3b8' }
                        }
                    }
                }
            });
        }

        // Bar Chart
        const barCtx = document.getElementById('analyticsBarChart');
        if (barCtx) {
            charts.analyticsBar = new Chart(barCtx.getContext('2d'), {
                type: 'bar',
                data: {
                    labels: ['E-commerce', 'Logistics', 'Finance', 'Support'],
                    datasets: [{
                        label: 'Active',
                        data: [1, 1, 0, 1],
                        backgroundColor: '#10b981'
                    }, {
                        label: 'Idle',
                        data: [0, 0, 1, 0],
                        backgroundColor: '#f59e0b'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { 
                        legend: { 
                            position: 'top',
                            labels: { color: '#94a3b8' }
                        }
                    },
                    scales: { 
                        y: { 
                            beginAtZero: true, 
                            max: 2,
                            grid: { color: 'rgba(148, 163, 184, 0.1)' },
                            ticks: { color: '#94a3b8' }
                        },
                        x: {
                            grid: { color: 'rgba(148, 163, 184, 0.1)' },
                            ticks: { color: '#94a3b8' }
                        }
                    }
                }
            });
        }

        // Pie Chart
        const pieCtx = document.getElementById('analyticsPieChart');
        if (pieCtx) {
            charts.analyticsPie = new Chart(pieCtx.getContext('2d'), {
                type: 'pie',
                data: {
                    labels: ['Customer Support', 'Logistics', 'Finance'],
                    datasets: [{
                        data: [45, 30, 25],
                        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b']
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { 
                        legend: { 
                            position: 'bottom',
                            labels: { color: '#94a3b8' }
                        }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Analytics charts initialization error:', error);
    }
}

// Agent Management Functions
function populateAgentsTable() {
    const tbody = document.getElementById('agentsTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    sampleAgents.forEach(agent => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="agent-name">
                    <i class="fas fa-robot"></i>
                    ${agent.name}
                </div>
            </td>
            <td><span class="status-badge ${agent.status}">${agent.status.charAt(0).toUpperCase() + agent.status.slice(1)}</span></td>
            <td>${agent.tasks}</td>
            <td>
                <div class="performance-bar">
                    <div class="performance-fill" style="width: ${agent.performance}%"></div>
                </div>
                <span class="performance-text">${agent.performance}%</span>
            </td>
            <td>${agent.lastActivity}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm ${agent.status === 'active' ? 'btn-secondary' : 'btn-primary'}" 
                            onclick="toggleAgent(${agent.id})">
                        ${agent.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                    <button class="btn btn-sm btn-outline" onclick="editAgent(${agent.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function toggleAgent(agentId) {
    const agent = sampleAgents.find(a => a.id === agentId);
    if (agent) {
        agent.status = agent.status === 'active' ? 'idle' : 'active';
        populateAgentsTable();
        showToast(`${agent.name} ${agent.status === 'active' ? 'activated' : 'deactivated'}`, 'info');
        updateMetrics();
    }
}

function editAgent(agentId) {
    showToast('Agent configuration panel would open here', 'info');
}

function createNewAgent() {
    showToast('New agent creation wizard would open here', 'info');
}

function filterAgents() {
    const searchTerm = document.getElementById('agentSearch').value.toLowerCase();
    const statusFilter = document.getElementById('agentStatusFilter').value;
    
    const rows = document.querySelectorAll('#agentsTableBody tr');
    rows.forEach(row => {
        const name = row.cells[0].textContent.toLowerCase();
        const status = row.cells[1].textContent.toLowerCase();
        
        const matchesSearch = name.includes(searchTerm);
        const matchesStatus = statusFilter === 'all' || status.includes(statusFilter);
        
        row.style.display = matchesSearch && matchesStatus ? '' : 'none';
    });
}

// Task Management Functions
function populateTasksBoard() {
    const pendingContainer = document.getElementById('pendingTasks');
    const progressContainer = document.getElementById('inProgressTasks');
    const completedContainer = document.getElementById('completedTasks');
    
    if (!pendingContainer || !progressContainer || !completedContainer) return;
    
    // Clear containers
    pendingContainer.innerHTML = '';
    progressContainer.innerHTML = '';
    completedContainer.innerHTML = '';
    
    // Populate tasks
    sampleTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        
        switch(task.status) {
            case 'pending':
                pendingContainer.appendChild(taskElement);
                break;
            case 'in-progress':
                progressContainer.appendChild(taskElement);
                break;
            case 'completed':
                completedContainer.appendChild(taskElement);
                break;
        }
    });
    
    updateTaskCounts();
}

function createTaskElement(task) {
    const taskDiv = document.createElement('div');
    taskDiv.className = `task-item priority-${task.priority}`;
    taskDiv.draggable = true;
    taskDiv.dataset.taskId = task.id;
    taskDiv.ondragstart = drag;
    
    const isOverdue = task.status === 'pending' && Math.random() > 0.7;
    if (isOverdue) taskDiv.classList.add('overdue');
    
    // Create elements safely without innerHTML
    const taskHeader = document.createElement('div');
    taskHeader.className = 'task-header';
    
    const taskTitle = document.createElement('h4');
    taskTitle.textContent = task.name; // Safe text content
    
    const priorityBadge = document.createElement('span');
    priorityBadge.className = `priority-badge ${task.priority}`;
    priorityBadge.textContent = task.priority.toUpperCase();
    
    taskHeader.appendChild(taskTitle);
    taskHeader.appendChild(priorityBadge);
    
    const taskDetails = document.createElement('div');
    taskDetails.className = 'task-details';
    
    const taskAgent = document.createElement('div');
    taskAgent.className = 'task-agent';
    taskAgent.innerHTML = '<i class="fas fa-robot"></i>';
    taskAgent.appendChild(document.createTextNode(task.agent));
    
    const taskTime = document.createElement('div');
    taskTime.className = 'task-time';
    taskTime.innerHTML = '<i class="fas fa-clock"></i>';
    taskTime.appendChild(document.createTextNode(task.startTime));
    
    taskDetails.appendChild(taskAgent);
    taskDetails.appendChild(taskTime);
    
    taskDiv.appendChild(taskHeader);
    taskDiv.appendChild(taskDetails);
    
    if (task.status === 'in-progress') {
        const progressDiv = document.createElement('div');
        progressDiv.className = 'task-progress';
        progressDiv.innerHTML = '<div class="progress-bar"><div class="progress" style="width: ' + (Math.random() * 80 + 10) + '%"></div></div>';
        taskDiv.appendChild(progressDiv);
    }
    
    if (isOverdue) {
        const overdueDiv = document.createElement('div');
        overdueDiv.className = 'overdue-badge';
        overdueDiv.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Overdue';
        taskDiv.appendChild(overdueDiv);
    }
    
    return taskDiv;
}

function updateTaskCounts() {
    const pendingCount = document.querySelectorAll('#pendingTasks .task-item').length;
    const progressCount = document.querySelectorAll('#inProgressTasks .task-item').length;
    const completedCount = document.querySelectorAll('#completedTasks .task-item').length;
    
    document.getElementById('pendingCount').textContent = pendingCount;
    document.getElementById('progressCount').textContent = progressCount;
    document.getElementById('completedCount').textContent = completedCount;
}

// Drag and Drop Functions
function allowDrop(ev) {
    ev.preventDefault();
}

function drag(ev) {
    ev.dataTransfer.setData('text', ev.target.dataset.taskId);
}

function drop(ev) {
    ev.preventDefault();
    const taskId = ev.dataTransfer.getData('text');
    const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
    const targetColumn = ev.currentTarget;
    const newStatus = targetColumn.parentElement.dataset.status;
    
    if (taskElement && targetColumn) {
        targetColumn.appendChild(taskElement);
        
        // Update task status in data
        const task = sampleTasks.find(t => t.id == taskId);
        if (task) {
            task.status = newStatus;
            showToast(`Task moved to ${newStatus.replace('-', ' ')}`, 'success');
        }
        
        updateTaskCounts();
        updateMetrics();
    }
}

function createNewTask() {
    // Create a modal dialog instead of using prompt
    const modal = document.createElement('div');
    modal.className = 'task-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <h3>Create New Task</h3>
            <input type="text" id="taskNameInput" placeholder="Enter task name" maxlength="100">
            <div class="modal-buttons">
                <button onclick="submitNewTask()" class="btn btn-primary">Create</button>
                <button onclick="closeTaskModal()" class="btn btn-secondary">Cancel</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    const input = document.getElementById('taskNameInput');
    if (input) input.focus();
}

function submitNewTask() {
    const taskNameInput = document.getElementById('taskNameInput');
    const taskName = taskNameInput ? taskNameInput.value.trim() : '';
    
    if (taskName && taskName.length > 0) {
        // Sanitize input
        const sanitizedName = taskName.replace(/[<>"'&]/g, '');
        
        const newTask = {
            id: Math.max(...sampleTasks.map(t => t.id), 0) + 1,
            name: sanitizedName,
            agent: 'Unassigned',
            status: 'pending',
            priority: 'medium',
            startTime: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            type: 'general'
        };
        
        sampleTasks.push(newTask);
        populateTasksBoard();
        showToast('New task created', 'success');
    }
    closeTaskModal();
}

function closeTaskModal() {
    const modal = document.querySelector('.task-modal');
    if (modal) {
        modal.remove();
    }
}

function filterTasks() {
    const statusFilter = document.getElementById('taskStatusFilter').value;
    const priorityFilter = document.getElementById('taskPriorityFilter').value;
    const searchTerm = document.getElementById('taskSearch').value.toLowerCase();
    
    const allTasks = document.querySelectorAll('.task-item');
    allTasks.forEach(task => {
        const taskName = task.querySelector('h4').textContent.toLowerCase();
        const taskPriority = task.classList.contains('priority-high') ? 'high' : 
                           task.classList.contains('priority-medium') ? 'medium' : 'low';
        const taskStatus = task.closest('.task-list').id.includes('pending') ? 'pending' :
                          task.closest('.task-list').id.includes('inProgress') ? 'in-progress' : 'completed';
        
        const matchesSearch = taskName.includes(searchTerm);
        const matchesStatus = statusFilter === 'all' || taskStatus === statusFilter;
        const matchesPriority = priorityFilter === 'all' || taskPriority === priorityFilter;
        
        task.style.display = matchesSearch && matchesStatus && matchesPriority ? 'block' : 'none';
    });
}

// Notification Functions
function populateNotifications() {
    const notifications = [
        { id: 1, type: 'success', title: 'Task Completed', message: 'E-commerce Agent completed order processing', time: '2 min ago', read: false },
        { id: 2, type: 'warning', title: 'Agent Idle', message: 'Finance Agent has been idle for 15 minutes', time: '15 min ago', read: false },
        { id: 3, type: 'info', title: 'System Update', message: 'Dashboard updated with new features', time: '1 hour ago', read: true },
        { id: 4, type: 'error', title: 'Connection Lost', message: 'Analytics Agent lost connection', time: '2 hours ago', read: false },
        { id: 5, type: 'success', title: 'Performance Milestone', message: 'Achieved 95% efficiency this week', time: '1 day ago', read: true }
    ];
    
    const notificationsList = document.getElementById('notificationsList');
    const panelContent = document.getElementById('notificationPanelContent');
    
    if (notificationsList) {
        notificationsList.innerHTML = notifications.map(notif => `
            <div class="notification-item ${notif.read ? 'read' : 'unread'}" data-type="${notif.type}">
                <div class="notification-icon ${notif.type}">
                    <i class="fas fa-${getNotificationIcon(notif.type)}"></i>
                </div>
                <div class="notification-content">
                    <h4>${notif.title}</h4>
                    <p>${notif.message}</p>
                    <span class="notification-time">${notif.time}</span>
                </div>
                <div class="notification-actions">
                    <button class="btn btn-sm" onclick="markAsRead(${notif.id})">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="btn btn-sm" onclick="deleteNotification(${notif.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    if (panelContent) {
        panelContent.innerHTML = notifications.slice(0, 5).map(notif => `
            <div class="panel-notification ${notif.read ? 'read' : 'unread'}">
                <div class="notif-icon ${notif.type}">
                    <i class="fas fa-${getNotificationIcon(notif.type)}"></i>
                </div>
                <div class="notif-content">
                    <strong>${notif.title}</strong>
                    <p>${notif.message}</p>
                    <small>${notif.time}</small>
                </div>
            </div>
        `).join('');
    }
    
    // Update notification count
    const unreadCount = notifications.filter(n => !n.read).length;
    document.getElementById('notificationCount').textContent = unreadCount;
}

function getNotificationIcon(type) {
    switch(type) {
        case 'success': return 'check-circle';
        case 'warning': return 'exclamation-triangle';
        case 'error': return 'times-circle';
        default: return 'info-circle';
    }
}

function toggleNotifications() {
    const panel = document.getElementById('notificationPanel');
    panel.classList.toggle('active');
}

function markAllAsRead() {
    showToast('All notifications marked as read', 'success');
    document.getElementById('notificationCount').textContent = '0';
}

function clearAllNotifications() {
    document.getElementById('notificationsList').innerHTML = '<div class="empty-state">No notifications</div>';
    document.getElementById('notificationCount').textContent = '0';
    showToast('All notifications cleared', 'info');
}

function filterNotifications(type) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    const notifications = document.querySelectorAll('.notification-item');
    notifications.forEach(notif => {
        if (type === 'all' || notif.dataset.type === type) {
            notif.style.display = 'flex';
        } else {
            notif.style.display = 'none';
        }
    });
}

// Toast Notifications
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
        </div>
        <div class="toast-content">
            <span>${message}</span>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    const container = document.getElementById('toastContainer');
    container.appendChild(toast);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 300);
        }
    }, 4000);
}

// Initialize dashboard
function initializeDashboard() {
    // Set up profile dropdown
    const profileDropdown = document.querySelector('.profile-dropdown');
    if (profileDropdown) {
        profileDropdown.addEventListener('click', function(e) {
            e.stopPropagation();
            const dropdown = this.querySelector('.dropdown-content');
            dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
        });
    }
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', function() {
        const dropdowns = document.querySelectorAll('.dropdown-content');
        dropdowns.forEach(dropdown => dropdown.style.display = 'none');
    });
    
    // Initialize settings tabs
    initializeSettings();
    
    // Update metrics initially
    updateMetrics();
}

// Settings Functions
function initializeSettings() {
    // Load saved settings
    const darkModeToggle = document.getElementById('darkModeToggle');
    if (darkModeToggle) {
        darkModeToggle.checked = localStorage.getItem('darkMode') === 'true';
    }
}

function showSettingsTab(tabName) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.settings-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // Show selected tab
    const targetTab = document.getElementById(tabName + 'Settings');
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    // Update nav
    const navItems = document.querySelectorAll('.settings-nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    event.target.classList.add('active');
}

// Update metrics in real-time
function updateMetrics() {
    const activeAgents = sampleAgents.filter(a => a.status === 'active').length;
    const completedTasks = Math.floor(Math.random() * 50) + 200;
    const pendingTasks = sampleTasks.filter(t => t.status === 'pending').length;
    const efficiency = (94 + Math.random() * 6).toFixed(1);
    const revenue = Math.floor(Math.random() * 10000) + 40000;
    
    document.getElementById('activeAgents').textContent = activeAgents;
    document.getElementById('tasksToday').textContent = completedTasks;
    document.getElementById('pendingTasks').textContent = pendingTasks;
    document.getElementById('efficiency').textContent = efficiency + '%';
    document.getElementById('revenue').textContent = '₹' + revenue.toLocaleString();
}

// Analytics Functions
function updateAnalyticsCharts() {
    // Update charts with new data
    if (charts.analyticsLine) {
        const newData = [320, 450, 380, 520].map(val => val + Math.floor(Math.random() * 100) - 50);
        charts.analyticsLine.data.datasets[0].data = newData;
        charts.analyticsLine.update();
    }
}

function setAnalyticsPeriod(period) {
    const buttons = document.querySelectorAll('.time-range .btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    showToast(`Analytics updated for ${period.toUpperCase()} period`, 'info');
    updateAnalyticsCharts();
}

function updateAnalytics() {
    showToast('Analytics filters updated', 'info');
    updateAnalyticsCharts();
}

// Quick Action Functions
function startNewTask() {
    createNewTask();
}

// Simulation Functions
function startSimulations() {
    // Clear existing intervals to prevent duplicates
    clearSimulations();
    
    // Update metrics every 8 seconds (reduced frequency)
    const metricsInterval = setInterval(() => {
        if (!isPaused) {
            updateMetrics();
            simulateActivity();
        }
    }, 8000);
    simulationIntervals.push(metricsInterval);
    
    // Update charts every 15 seconds (reduced frequency)
    const chartsInterval = setInterval(() => {
        if (!isPaused && charts.tasksChart) {
            updateDashboardCharts();
        }
    }, 15000);
    simulationIntervals.push(chartsInterval);
    
    // Generate random notifications every 20 seconds
    const notificationInterval = setInterval(() => {
        if (!isPaused) {
            generateRandomNotification();
        }
    }, 20000);
    simulationIntervals.push(notificationInterval);
}

// Add cleanup function
function clearSimulations() {
    simulationIntervals.forEach(intervalId => clearInterval(intervalId));
    simulationIntervals = [];
}

function simulateActivity() {
    const activities = [
        { type: 'success', message: 'E-commerce Agent completed order processing', agent: 'E-commerce Agent' },
        { type: 'info', message: 'Logistics Agent started route optimization', agent: 'Logistics Agent' },
        { type: 'warning', message: 'Finance Agent detected unusual transaction', agent: 'Finance Agent' },
        { type: 'success', message: 'Customer Support Agent resolved ticket', agent: 'Customer Support Agent' },
        { type: 'info', message: 'Marketing Agent updated campaign metrics', agent: 'Marketing Agent' }
    ];
    
    const randomActivity = activities[Math.floor(Math.random() * activities.length)];
    addActivityToFeed(randomActivity);
}

function addActivityToFeed(activity) {
    const feed = document.getElementById('activityFeed');
    if (!feed) return;
    
    const activityElement = document.createElement('div');
    activityElement.className = 'activity-item';
    activityElement.innerHTML = `
        <div class="activity-icon ${activity.type}">
            <i class="fas fa-${getNotificationIcon(activity.type)}"></i>
        </div>
        <div class="activity-content">
            <p><strong>${activity.agent}</strong> ${activity.message}</p>
            <span class="activity-time">Just now</span>
        </div>
    `;
    
    feed.insertBefore(activityElement, feed.firstChild);
    
    // Keep only last 10 activities
    while (feed.children.length > 10) {
        feed.removeChild(feed.lastChild);
    }
}

function pauseActivityFeed() {
    isPaused = !isPaused;
    const btn = document.getElementById('pauseBtn');
    if (btn) {
        btn.innerHTML = isPaused ? '<i class="fas fa-play"></i> Resume' : '<i class="fas fa-pause"></i> Pause';
    }
    showToast(isPaused ? 'Activity feed paused' : 'Activity feed resumed', 'info');
}

function clearActivityFeed() {
    const feed = document.getElementById('activityFeed');
    if (feed) {
        feed.innerHTML = '<div class="empty-state">No recent activity</div>';
    }
    showToast('Activity feed cleared', 'info');
}

function updateDashboardCharts() {
    if (charts.tasksChart) {
        const currentData = charts.tasksChart.data.datasets[0].data;
        const newValue = Math.floor(Math.random() * 20) + 50;
        currentData.push(newValue);
        currentData.shift();
        charts.tasksChart.update();
    }
}

function generateRandomNotification() {
    const notifications = [
        { type: 'success', title: 'Task Completed', message: 'Agent finished processing batch' },
        { type: 'warning', title: 'High Load', message: 'System experiencing high load' },
        { type: 'info', title: 'Update Available', message: 'New agent update available' },
        { type: 'error', title: 'Connection Issue', message: 'Agent connection unstable' }
    ];
    
    const randomNotif = notifications[Math.floor(Math.random() * notifications.length)];
    showToast(randomNotif.message, randomNotif.type);
    
    // Update notification count
    const countElement = document.getElementById('notificationCount');
    if (countElement) {
        const currentCount = parseInt(countElement.textContent) || 0;
        countElement.textContent = currentCount + 1;
    }
}

// Keyboard shortcuts and global event handlers
document.addEventListener('keydown', function(e) {
    // ESC key closes panels and dropdowns
    if (e.key === 'Escape') {
        const panel = document.getElementById('notificationPanel');
        if (panel.classList.contains('active')) {
            panel.classList.remove('active');
        }
        
        const dropdowns = document.querySelectorAll('.dropdown-content');
        dropdowns.forEach(dropdown => dropdown.style.display = 'none');
    }
    
    // Ctrl/Cmd + K for quick search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[placeholder*="Search"]');
        if (searchInput) {
            searchInput.focus();
        }
    }
    
    // Ctrl/Cmd + N for new task
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        createNewTask();
    }
});

// Add event listeners for navigation
document.addEventListener('DOMContentLoaded', function() {
    // Add click handlers for navigation using data-section
    document.addEventListener('click', function(e) {
        const target = e.target.closest('[data-section]');
        if (target) {
            e.preventDefault();
            const section = target.getAttribute('data-section');
            if (section) {
                showSection(section);
            }
        }
    });
    
    // Show welcome message
    setTimeout(() => {
        showToast('Welcome to AI Agent Dashboard!', 'success');
    }, 1500);
});

// Utility Functions
function updateChartPeriod() {
    const period = document.getElementById('chartPeriod').value;
    showToast(`Chart updated for last ${period} days`, 'info');
    updateDashboardCharts();
}

// Export functions for global access
window.showSection = showSection;
window.toggleSidebar = toggleSidebar;
window.toggleTheme = toggleTheme;
window.toggleNotifications = toggleNotifications;
window.createNewAgent = createNewAgent;
window.createNewTask = createNewTask;
window.startNewTask = startNewTask;
window.filterAgents = filterAgents;
window.filterTasks = filterTasks;
window.filterNotifications = filterNotifications;
window.markAllAsRead = markAllAsRead;
window.clearAllNotifications = clearAllNotifications;
window.showSettingsTab = showSettingsTab;
window.setAnalyticsPeriod = setAnalyticsPeriod;
window.updateAnalytics = updateAnalytics;
window.pauseActivityFeed = pauseActivityFeed;
window.clearActivityFeed = clearActivityFeed;
window.updateChartPeriod = updateChartPeriod;
window.allowDrop = allowDrop;
window.drag = drag;
window.drop = drop;
window.toggleAgent = toggleAgent;
window.editAgent = editAgent;
window.submitNewTask = submitNewTask;
window.closeTaskModal = closeTaskModal;

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    clearSimulations();
});