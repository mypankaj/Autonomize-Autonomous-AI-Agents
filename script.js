// Global variables
let activityChart;
let taskCounter = 4;
let lastScrollTop = 0;
let mobileMenuOpen = false;
let simulationIntervals = []; // Store interval IDs for cleanup

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeDashboard();
    initializeScrollNavbar();
    startSimulations();
});

// Navigation functionality
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Only prevent default for anchor links (starting with #)
            if (href.startsWith('#')) {
                e.preventDefault();
                
                // Remove active class from all links
                navLinks.forEach(l => l.classList.remove('active'));
                
                // Add active class to clicked link
                this.classList.add('active');
                
                // Smooth scroll to section
                const targetSection = document.querySelector(href);
                
                if (targetSection) {
                    targetSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
            // For regular links (.html files), let them navigate normally
        });
    });
    
    // Update active nav on scroll (only for single-page navigation)
    if (document.querySelectorAll('section[id]').length > 1) {
        window.addEventListener('scroll', updateActiveNav);
    }
}

function updateActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.clientHeight;
        
        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

function toggleMobileMenu(event) {
    event.stopPropagation();
    const mobileNav = document.getElementById('mobile-nav');
    const menuBtn = document.getElementById('mobile-menu-btn');
    
    mobileMenuOpen = !mobileMenuOpen;
    
    if (mobileMenuOpen) {
        mobileNav.classList.add('active');
        menuBtn.classList.add('active');
        
        // Add to browser history for back button support
        history.pushState({mobileMenu: true}, '', window.location.href);
    } else {
        closeMobileMenu();
    }
}

function closeMobileMenu() {
    const mobileNav = document.getElementById('mobile-nav');
    const menuBtn = document.getElementById('mobile-menu-btn');
    
    if (!mobileMenuOpen) return;
    
    mobileMenuOpen = false;
    mobileNav.classList.remove('active');
    menuBtn.classList.remove('active');
}

function initializeScrollNavbar() {
    const header = document.getElementById('header');
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            // Scrolling down
            header.classList.add('hidden');
        } else {
            // Scrolling up
            header.classList.remove('hidden');
        }
        
        lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    });
    
    // Close mobile menu on outside click
    document.addEventListener('click', function(e) {
        const mobileNav = document.getElementById('mobile-nav');
        const menuBtn = document.getElementById('mobile-menu-btn');
        
        if (mobileMenuOpen && 
            !mobileNav.contains(e.target) && 
            !menuBtn.contains(e.target) &&
            e.target !== menuBtn &&
            !e.target.classList.contains('nav-link')) {
            closeMobileMenu();
        }
    });
    
    // Handle browser back button
    window.addEventListener('popstate', function(e) {
        if (mobileMenuOpen) {
            closeMobileMenu();
        }
    });
    
    // Prevent menu close when clicking inside mobile nav (except nav links)
    document.getElementById('mobile-nav').addEventListener('click', function(e) {
        if (!e.target.classList.contains('nav-link')) {
            e.stopPropagation();
        }
    });
    
    // Add touch event support for mobile
    let touchStartY = 0;
    document.addEventListener('touchstart', function(e) {
        touchStartY = e.touches[0].clientY;
    });
    
    document.addEventListener('touchend', function(e) {
        const touchEndY = e.changedTouches[0].clientY;
        const touchDiff = touchStartY - touchEndY;
        
        // Close menu on swipe up gesture
        if (mobileMenuOpen && touchDiff > 50) {
            closeMobileMenu();
        }
    });
}

// Dashboard functionality
function showDashboard() {
    const modal = document.getElementById('dashboard-modal');
    if (modal) {
        modal.style.display = 'block';
        
        // Initialize chart if not already done
        if (!activityChart) {
            initializeChart();
        }
    }
}

function closeDashboard() {
    const modal = document.getElementById('dashboard-modal');
    modal.style.display = 'none';
}

function initializeDashboard() {
    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        const modal = document.getElementById('dashboard-modal');
        if (e.target === modal) {
            closeDashboard();
        }
    });
}

function selectAgent(agentType) {
    const agentItems = document.querySelectorAll('.agent-item');
    agentItems.forEach(item => item.classList.remove('active'));
    
    event.target.closest('.agent-item').classList.add('active');
    
    // Update tasks based on selected agent
    updateTasksForAgent(agentType);
}

function updateTasksForAgent(agentType) {
    const tasks = {
        logistics: [
            { name: 'Route Optimization', status: 'completed', progress: 100 },
            { name: 'Inventory Check', status: 'in-progress', progress: 65 },
            { name: 'Delivery Scheduling', status: 'pending', progress: 0 }
        ],
        ecommerce: [
            { name: 'Customer Query Response', status: 'in-progress', progress: 80 },
            { name: 'Order Processing', status: 'completed', progress: 100 },
            { name: 'Product Recommendation', status: 'pending', progress: 0 }
        ],
        finance: [
            { name: 'Risk Assessment', status: 'pending', progress: 0 },
            { name: 'Fraud Detection', status: 'pending', progress: 0 },
            { name: 'Report Generation', status: 'pending', progress: 0 }
        ]
    };
    
    const tbody = document.getElementById('task-tbody');
    tbody.innerHTML = '';
    
    tasks[agentType].forEach(task => {
        const row = createTaskRow(task.name, task.status, `${agentType.charAt(0).toUpperCase() + agentType.slice(1)} Agent`, task.progress);
        tbody.appendChild(row);
    });
}

function createTaskRow(taskName, status, agent, progress) {
    const row = document.createElement('tr');
    
    const statusClass = status.replace(' ', '-');
    const statusText = status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ');
    
    row.innerHTML = `
        <td>${taskName}</td>
        <td><span class="status-badge ${statusClass}">${statusText}</span></td>
        <td>${agent}</td>
        <td><div class="progress-bar"><div class="progress" style="width: ${progress}%"></div></div></td>
    `;
    
    return row;
}

function addRandomTask() {
    const taskNames = [
        'Data Analysis',
        'Customer Support',
        'Inventory Update',
        'Report Generation',
        'Quality Check',
        'Process Optimization',
        'System Monitoring',
        'Performance Review'
    ];
    
    const agents = ['Logistics Agent', 'E-commerce Agent', 'Finance Agent'];
    const statuses = ['pending', 'in-progress', 'completed'];
    
    const randomTask = taskNames[Math.floor(Math.random() * taskNames.length)];
    const randomAgent = agents[Math.floor(Math.random() * agents.length)];
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
    const randomProgress = randomStatus === 'completed' ? 100 : 
                          randomStatus === 'in-progress' ? Math.floor(Math.random() * 80) + 20 : 0;
    
    const tbody = document.getElementById('task-tbody');
    const newRow = createTaskRow(`${randomTask} ${taskCounter}`, randomStatus, randomAgent, randomProgress);
    
    tbody.insertBefore(newRow, tbody.firstChild);
    taskCounter++;
    
    // Add notification
    addNotification('New Task Added', `${randomTask} ${taskCounter - 1} has been assigned to ${randomAgent}`, 'fa-plus-circle');
    
    // Update chart
    updateChart();
}

function initializeChart() {
    const ctx = document.getElementById('activityChart').getContext('2d');
    
    activityChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM'],
            datasets: [{
                label: 'Tasks Completed',
                data: [12, 19, 15, 25, 22, 30, 28],
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }, {
                label: 'Active Agents',
                data: [2, 3, 2, 3, 3, 2, 3],
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                }
            }
        }
    });
}

function updateChart() {
    if (activityChart) {
        // Add new data point
        const newTasksCompleted = Math.floor(Math.random() * 10) + 20;
        const newActiveAgents = Math.floor(Math.random() * 2) + 2;
        
        activityChart.data.datasets[0].data.push(newTasksCompleted);
        activityChart.data.datasets[1].data.push(newActiveAgents);
        
        // Remove old data if too many points
        if (activityChart.data.datasets[0].data.length > 10) {
            activityChart.data.datasets[0].data.shift();
            activityChart.data.datasets[1].data.shift();
            activityChart.data.labels.shift();
        }
        
        // Add new label
        const currentTime = new Date();
        const timeLabel = currentTime.getHours() + ':' + 
                         (currentTime.getMinutes() < 10 ? '0' : '') + 
                         currentTime.getMinutes();
        activityChart.data.labels.push(timeLabel);
        
        activityChart.update();
    }
}

function addNotification(title, message, iconClass) {
    const notifications = document.getElementById('notifications');
    if (!notifications) return;
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    
    const icon = document.createElement('i');
    icon.className = `fas ${iconClass}`;
    
    const content = document.createElement('div');
    
    const titleElement = document.createElement('strong');
    titleElement.textContent = title; // Safe text content
    
    const messageElement = document.createElement('p');
    messageElement.textContent = message; // Safe text content
    
    const timeElement = document.createElement('small');
    timeElement.textContent = 'Just now';
    
    content.appendChild(titleElement);
    content.appendChild(messageElement);
    content.appendChild(timeElement);
    
    notification.appendChild(icon);
    notification.appendChild(content);
    
    notifications.insertBefore(notification, notifications.firstChild);
    
    // Remove old notifications if too many
    if (notifications.children.length > 5) {
        notifications.removeChild(notifications.lastChild);
    }
    
    // Add animation
    notification.style.opacity = '0';
    notification.style.transform = 'translateX(20px)';
    
    setTimeout(() => {
        notification.style.transition = 'all 0.3s ease';
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 100);
}

// Form handling
function handleFormSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    // Simulate form submission
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        submitBtn.textContent = 'Message Sent!';
        submitBtn.style.background = '#10b981';
        
        setTimeout(() => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            submitBtn.style.background = '';
            form.reset();
        }, 2000);
    }, 1500);
}

// Simulation functions
function startSimulations() {
    // Clear existing intervals
    clearSimulations();
    
    // Simulate task progress updates
    const progressInterval = setInterval(updateTaskProgress, 5000);
    simulationIntervals.push(progressInterval);
    
    // Simulate new notifications
    const notificationInterval = setInterval(generateRandomNotification, 15000);
    simulationIntervals.push(notificationInterval);
    
    // Simulate chart updates
    const chartInterval = setInterval(() => {
        const modal = document.getElementById('dashboard-modal');
        if (activityChart && modal && modal.style.display === 'block') {
            updateChart();
        }
    }, 10000);
    simulationIntervals.push(chartInterval);
}

// Add cleanup function
function clearSimulations() {
    simulationIntervals.forEach(intervalId => clearInterval(intervalId));
    simulationIntervals = [];
}

function updateTaskProgress() {
    const progressBars = document.querySelectorAll('.progress');
    
    progressBars.forEach(bar => {
        const currentWidth = parseInt(bar.style.width) || 0;
        if (currentWidth < 100 && currentWidth > 0) {
            const newWidth = Math.min(currentWidth + Math.floor(Math.random() * 10) + 1, 100);
            bar.style.width = newWidth + '%';
            
            // Update status if completed
            if (newWidth === 100) {
                const row = bar.closest('tr');
                const statusBadge = row.querySelector('.status-badge');
                statusBadge.textContent = 'Completed';
                statusBadge.className = 'status-badge completed';
            }
        }
    });
}

function generateRandomNotification() {
    const notifications = [
        { title: 'Task Completed', message: 'Route optimization finished successfully', icon: 'fa-check-circle' },
        { title: 'New Order', message: 'Customer placed order #12345', icon: 'fa-shopping-cart' },
        { title: 'System Alert', message: 'High CPU usage detected on server 2', icon: 'fa-exclamation-triangle' },
        { title: 'Agent Update', message: 'Logistics agent updated to version 2.1', icon: 'fa-robot' },
        { title: 'Performance Report', message: 'Weekly performance report generated', icon: 'fa-chart-line' }
    ];
    
    const randomNotification = notifications[Math.floor(Math.random() * notifications.length)];
    addNotification(randomNotification.title, randomNotification.message, randomNotification.icon);
}

// Utility functions
function scrollTo(selector) {
    const element = document.querySelector(selector);
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Add smooth scrolling for anchor links only
document.addEventListener('click', function(e) {
    if (e.target.matches('a[href^="#"]')) {
        e.preventDefault();
        const targetId = e.target.getAttribute('href');
        scrollTo(targetId);
    }
});

// Add loading animation for buttons
document.addEventListener('click', function(e) {
    if (e.target.matches('.btn:not(.dashboard-btn):not(.close-btn)')) {
        const btn = e.target;
        const originalText = btn.textContent;
        
        btn.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
            btn.style.transform = '';
        }, 150);
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // ESC to close dashboard or mobile menu
    if (e.key === 'Escape') {
        if (mobileMenuOpen) {
            closeMobileMenu();
        } else {
            closeDashboard();
        }
    }
    
    // Ctrl/Cmd + D to open dashboard
    if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        showDashboard();
    }
});

// Add intersection observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', function() {
    const animatedElements = document.querySelectorAll('.feature-card, .pricing-card, .team-card, .timeline-item');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    clearSimulations();
});