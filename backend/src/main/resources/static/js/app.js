document.addEventListener('DOMContentLoaded', () => {
    // Check Authentication
    if (!API.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    // Set User Info
    const userName = localStorage.getItem('name');
    const role = localStorage.getItem('role');
    document.getElementById('userNameDisplay').textContent = userName;

    if (role === 'ADMIN') {
        document.getElementById('adminLink').style.display = 'block';
    }

    // State
    let tasks = [];

    // DOM Elements
    const taskList = document.getElementById('taskList');
    const createTaskBtn = document.getElementById('createTaskBtn');
    const taskModal = document.getElementById('taskModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const taskForm = document.getElementById('taskForm');
    const logoutBtn = document.getElementById('logoutBtn');
    const searchInput = document.getElementById('searchInput');
    const filterStatus = document.getElementById('filterStatus');
    const filterPriority = document.getElementById('filterPriority');

    // Theme Toggle
    const toggleBtn = document.getElementById('themeToggleBtn');
    const root = document.documentElement;
    if (localStorage.getItem('theme') === 'dark') {
        root.setAttribute('data-theme', 'dark');
        toggleBtn.textContent = '☀️ Theme';
    }
    toggleBtn.addEventListener('click', () => {
        if (root.getAttribute('data-theme') === 'dark') {
            root.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            toggleBtn.textContent = '🌙 Theme';
        } else {
            root.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            toggleBtn.textContent = '☀️ Theme';
        }
    });

    // Event Listeners
    logoutBtn.addEventListener('click', () => {
        API.logout();
        window.location.href = 'index.html';
    });

    createTaskBtn.addEventListener('click', () => {
        openModal();
    });

    closeModalBtn.addEventListener('click', () => {
        closeModal();
    });

    taskForm.addEventListener('submit', handleTaskSubmit);
    searchInput.addEventListener('input', renderTasks);
    filterStatus.addEventListener('change', renderTasks);
    filterPriority.addEventListener('change', renderTasks);

    // Initial Fetch
    fetchTasks();

    async function fetchTasks() {
        try {
            tasks = await API.get('/api/tasks');
            updateStats();
            renderTasks();
        } catch (error) {
            console.error("Failed to fetch tasks", error);
            taskList.innerHTML = '<div class="error-msg">Failed to load tasks.</div>';
        }
    }

    function renderTasks() {
        taskList.innerHTML = '';
        
        const searchTerm = searchInput.value.toLowerCase();
        const statusFilter = filterStatus.value;
        const priorityFilter = filterPriority.value;

        const filteredTasks = tasks.filter(task => {
            const matchesSearch = task.title.toLowerCase().includes(searchTerm) || task.description.toLowerCase().includes(searchTerm);
            const matchesStatus = statusFilter ? task.status === statusFilter : true;
            const matchesPriority = priorityFilter ? task.priority === priorityFilter : true;
            return matchesSearch && matchesStatus && matchesPriority;
        });

        if (filteredTasks.length === 0) {
            taskList.innerHTML = '<div style="color: var(--text-secondary); padding: 1rem;">No tasks found.</div>';
            return;
        }

        filteredTasks.forEach(task => {
            const card = document.createElement('div');
            card.className = `task-card ${task.status === 'COMPLETED' ? 'completed' : ''}`;
            
            const deadlineDate = new Date(task.deadline);
            
            card.innerHTML = `
                <div class="task-info">
                    <div class="task-header">
                        <h3>${task.title}</h3>
                        <span class="badge badge-${task.priority.toLowerCase()}">${task.priority}</span>
                    </div>
                    <p class="task-desc">${task.description || 'No description provided.'}</p>
                    <div class="task-meta">
                        <span>📅 ${deadlineDate.toLocaleDateString()} ${deadlineDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        <span>📊 ${task.status}</span>
                    </div>
                </div>
                <div class="task-actions">
                    ${task.status === 'PENDING' ? `<button class="btn-icon text-success" onclick="toggleTaskStatus(${task.id})" title="Mark Complete">✓</button>` : `<button class="btn-icon text-warning" onclick="toggleTaskStatus(${task.id})" title="Mark Pending">↺</button>`}
                    <button class="btn-icon" onclick="editTask(${task.id})" title="Edit">✏️</button>
                    <button class="btn-icon text-danger" onclick="deleteTask(${task.id})" title="Delete">🗑️</button>
                </div>
            `;
            taskList.appendChild(card);
        });
    }

    function updateStats() {
        document.getElementById('totalTasksCount').textContent = tasks.length;
        document.getElementById('pendingTasksCount').textContent = tasks.filter(t => t.status === 'PENDING').length;
        document.getElementById('completedTasksCount').textContent = tasks.filter(t => t.status === 'COMPLETED').length;
    }

    function openModal(task = null) {
        taskModal.classList.add('active');
        document.getElementById('modalTitle').textContent = task ? 'Edit Task' : 'Create Task';
        
        if (task) {
            document.getElementById('taskId').value = task.id;
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskDesc').value = task.description || '';
            // Format datetime-local
            const dt = new Date(task.deadline);
            dt.setMinutes(dt.getMinutes() - dt.getTimezoneOffset());
            document.getElementById('taskDeadline').value = dt.toISOString().slice(0,16);
            document.getElementById('taskPriority').value = task.priority;
            
            document.getElementById('statusGroup').style.display = 'block';
            document.getElementById('taskStatus').value = task.status;
        } else {
            taskForm.reset();
            document.getElementById('taskId').value = '';
            document.getElementById('statusGroup').style.display = 'none';
        }
    }

    function closeModal() {
        taskModal.classList.remove('active');
        taskForm.reset();
    }

    async function handleTaskSubmit(e) {
        e.preventDefault();
        
        const taskId = document.getElementById('taskId').value;
        const taskData = {
            title: document.getElementById('taskTitle').value,
            description: document.getElementById('taskDesc').value,
            deadline: document.getElementById('taskDeadline').value,
            priority: document.getElementById('taskPriority').value,
            status: taskId ? document.getElementById('taskStatus').value : 'PENDING'
        };

        try {
            if (taskId) {
                await API.put(`/api/tasks/${taskId}`, taskData);
            } else {
                await API.post('/api/tasks', taskData);
            }
            closeModal();
            fetchTasks();
        } catch (error) {
            alert(error.message);
        }
    }

    // Expose functions to window for inline handlers
    window.editTask = (id) => {
        const task = tasks.find(t => t.id === id);
        if (task) openModal(task);
    };

    window.deleteTask = async (id) => {
        if (confirm('Are you sure you want to delete this task?')) {
            try {
                await API.delete(`/api/tasks/${id}`);
                fetchTasks();
            } catch (error) {
                alert(error.message);
            }
        }
    };

    window.toggleTaskStatus = async (id) => {
        const task = tasks.find(t => t.id === id);
        if (task) {
            const updatedTask = { ...task, status: task.status === 'PENDING' ? 'COMPLETED' : 'PENDING' };
            try {
                await API.put(`/api/tasks/${id}`, updatedTask);
                fetchTasks();
            } catch (error) {
                alert(error.message);
            }
        }
    };
});
