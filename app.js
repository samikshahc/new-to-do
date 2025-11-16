// Global state
let tasks = [];
let currentFilter = 'all';
let currentSort = 'newest';
let searchTerm = '';

// DOM Elements
const taskInput = document.getElementById('taskInput');
const prioritySelect = document.getElementById('prioritySelect');
const categorySelect = document.getElementById('categorySelect');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const addBtn = document.getElementById('addBtn');
const tasksContainer = document.getElementById('tasksContainer');
const clearBtn = document.getElementById('clearBtn');
const themeToggle = document.getElementById('themeToggle');
const filterBtns = document.querySelectorAll('.filter-btn');
const navBtns = document.querySelectorAll('.nav-btn');

// Stat elements
const totalTasksEl = document.getElementById('totalTasks');
const activeTasksEl = document.getElementById('activeTasks');
const completedTasksEl = document.getElementById('completedTasks');
const progressPercentEl = document.getElementById('progressPercent');
const progressCircle = document.querySelector('.progress-circle');
const taskCountEl = document.getElementById('taskCount');

// Badge elements
const badges = {
    work: document.getElementById('badge-work'),
    personal: document.getElementById('badge-personal'),
    shopping: document.getElementById('badge-shopping'),
    health: document.getElementById('badge-health')
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    setupTheme();
    renderTasks();
    updateStats();
});

// Event Listeners
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});
clearBtn.addEventListener('click', clearCompleted);
themeToggle.addEventListener('click', toggleTheme);
searchInput.addEventListener('input', (e) => {
    searchTerm = e.target.value.toLowerCase();
    renderTasks();
});
sortSelect.addEventListener('change', (e) => {
    currentSort = e.target.value;
    renderTasks();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        renderTasks();
    });
});

navBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        categorySelect.value = e.currentTarget.dataset.category;
    });
});

// Add Task
function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        priority: prioritySelect.value,
        category: categorySelect.value,
        createdAt: new Date().getTime()
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    updateStats();
    taskInput.value = '';
    taskInput.focus();
}

// Delete Task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
    updateStats();
}

// Toggle Task
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Clear Completed
function clearCompleted() {
    if (tasks.filter(t => t.completed).length === 0) {
        alert('No completed tasks to clear');
        return;
    }
    if (confirm('Delete all completed tasks?')) {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Render Tasks
function renderTasks() {
    let filteredTasks = tasks;

    // Filter
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }

    // Search
    if (searchTerm) {
        filteredTasks = filteredTasks.filter(t => 
            t.text.toLowerCase().includes(searchTerm)
        );
    }

    // Sort
    filteredTasks.sort((a, b) => {
        if (currentSort === 'oldest') {
            return a.createdAt - b.createdAt;
        } else if (currentSort === 'priority') {
            const priorityOrder = { high: 0, medium: 1, low: 2 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return b.createdAt - a.createdAt;
    });

    tasksContainer.innerHTML = '';

    if (filteredTasks.length === 0) {
        tasksContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-inbox"></i>
                </div>
                <h3>No tasks found</h3>
                <p>Create your first task to get started! 🚀</p>
            </div>
        `;
        return;
    }

    filteredTasks.forEach(task => {
        const taskEl = document.createElement('div');
        taskEl.className = `task-item ${task.category}`;
        if (task.completed) taskEl.classList.add('completed');
        if (task.priority === 'high') taskEl.classList.add('high-priority');

        taskEl.innerHTML = `
            <input 
                type="checkbox" 
                class="task-checkbox" 
                ${task.completed ? 'checked' : ''} 
                onchange="toggleTask(${task.id})"
            >
            <span class="task-text">${escapeHtml(task.text)}</span>
            <div class="task-meta">
                <span class="task-priority ${task.priority}">${task.priority}</span>
                <span class="task-category ${task.category}">${task.category}</span>
                <button class="task-delete" onclick="deleteTask(${task.id})" title="Delete">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `;

        tasksContainer.appendChild(taskEl);
    });
}

// Update Stats
function updateStats() {
    const total = tasks.length;
    const active = tasks.filter(t => !t.completed).length;
    const completed = tasks.filter(t => t.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    totalTasksEl.textContent = total;
    activeTasksEl.textContent = active;
    completedTasksEl.textContent = completed;
    progressPercentEl.textContent = percent + '%';
    taskCountEl.textContent = `${total} ${total === 1 ? 'task' : 'tasks'}`;

    // Update progress circle
    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (percent / 100) * circumference;
    progressCircle.style.strokeDashoffset = offset;

    // Update badges
    Object.keys(badges).forEach(category => {
        const count = tasks.filter(t => t.category === category && !t.completed).length;
        badges[category].textContent = count;
    });
}

// Storage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
    const stored = localStorage.getItem('tasks');
    if (stored) {
        tasks = JSON.parse(stored);
    }
}

// Theme
function setupTheme() {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

// Utilities
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
