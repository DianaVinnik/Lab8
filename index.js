document.addEventListener('DOMContentLoaded', function() {
    // Элементы DOM
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const filterAllBtn = document.getElementById('filterAll');
    const filterCompletedBtn = document.getElementById('filterCompleted');
    const filterUncompletedBtn = document.getElementById('filterUncompleted');
    
    // Состояние приложения
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    
    // Инициализация
    renderTasks();
    
    // Обработчики событий
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    filterAllBtn.addEventListener('click', () => setFilter('all'));
    filterCompletedBtn.addEventListener('click', () => setFilter('completed'));
    filterUncompletedBtn.addEventListener('click', () => setFilter('uncompleted'));
    
    // Функции
    function addTask() {
        const taskText = taskInput.value.trim();
        
        if (taskText === '') {
            showNotification('Пожалуйста, введите задачу', 'error');
            return;
        }
        
        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.push(newTask);
        saveTasks();
        renderTasks();
        
        // Показываем уведомление
        showNotification('Задача добавлена!', 'success');
        
        // Очистка поля ввода
        taskInput.value = '';
        taskInput.focus();
    }
    
    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
        showNotification('Задача удалена', 'info');
    }
    
    function toggleTaskComplete(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                const newStatus = !task.completed;
                setTimeout(() => {
                    showNotification(newStatus ? 'Задача выполнена!' : 'Задача активна', 'info');
                }, 100);
                return { ...task, completed: newStatus };
            }
            return task;
        });
        saveTasks();
        renderTasks();
    }
    
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    function renderTasks() {
        // Очистка списка
        taskList.innerHTML = '';
        
        // Фильтрация задач
        let filteredTasks = tasks;
        if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        } else if (currentFilter === 'uncompleted') {
            filteredTasks = tasks.filter(task => !task.completed);
        }
        
        // Сортировка: невыполненные сначала
        filteredTasks.sort((a, b) => {
            if (a.completed === b.completed) {
                return new Date(b.createdAt) - new Date(a.createdAt);
            }
            return a.completed ? 1 : -1;
        });
        
        // Рендеринг задач
        if (filteredTasks.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.className = 'empty-message';
            emptyMessage.textContent = getEmptyMessage();
            taskList.appendChild(emptyMessage);
            return;
        }
        
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            if (task.completed) {
                li.classList.add('completed');
            }
            
            li.innerHTML = `
                <span class="task-text">${escapeHtml(task.text)}</span>
                <div class="task-actions">
                    <button class="complete-btn ${task.completed ? 'completed' : ''}">
                        ${task.completed ? '✓' : 'Выполнить'}
                    </button>
                    <button class="delete-btn">×</button>
                </div>
            `;
            
            // Обработчики для кнопок
            const completeBtn = li.querySelector('.complete-btn');
            const deleteBtn = li.querySelector('.delete-btn');
            const taskText = li.querySelector('.task-text');
            
            completeBtn.addEventListener('click', () => toggleTaskComplete(task.id));
            deleteBtn.addEventListener('click', () => deleteTask(task.id));
            taskText.addEventListener('click', () => toggleTaskComplete(task.id));
            
            taskList.appendChild(li);
        });
    }
    
    function setFilter(filter) {
        currentFilter = filter;
        
        // Обновление активной кнопки фильтра
        [filterAllBtn, filterCompletedBtn, filterUncompletedBtn].forEach(btn => {
            btn.classList.remove('active');
        });
        
        if (filter === 'all') filterAllBtn.classList.add('active');
        if (filter === 'completed') filterCompletedBtn.classList.add('active');
        if (filter === 'uncompleted') filterUncompletedBtn.classList.add('active');
        
        renderTasks();
    }
    
    function getEmptyMessage() {
        switch(currentFilter) {
            case 'all':
                return 'Нет задач. Добавьте новую задачу!';
            case 'completed':
                return 'Нет выполненных задач';
            case 'uncompleted':
                return 'Все задачи выполнены!';
            default:
                return 'Нет задач';
        }
    }
    
    // Функция для показа уведомлений
    function showNotification(message, type = 'info') {
        // Создаем элемент уведомления
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Добавляем стили
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            opacity: 0;
            transform: translateX(100px);
            transition: all 0.3s ease;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            max-width: 300px;
        `;
        
        // Устанавливаем цвет в зависимости от типа
        switch(type) {
            case 'success':
                notification.style.backgroundColor = '#84fab0';
                break;
            case 'error':
                notification.style.backgroundColor = '#ff7b81';
                break;
            case 'info':
                notification.style.backgroundColor = '#a1c4fd';
                break;
            default:
                notification.style.backgroundColor = '#ffb6c1';
        }
        
        // Добавляем в DOM
        document.body.appendChild(notification);
        
        // Показываем с анимацией
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        // Убираем через 3 секунды
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100px)';
            
            // Удаляем из DOM после анимации
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // Вспомогательная функция для безопасного вывода текста
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});