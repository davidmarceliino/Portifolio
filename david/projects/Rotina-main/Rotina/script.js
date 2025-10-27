// ----------------------
// Variáveis globais para evitar duplicação
// ----------------------
let tasks = [];
let agenda = [];
let weeklyCards = {};
let goals = [];

// ----------------------
// Calendário
// ----------------------
const calendarBody = document.getElementById('calendarBody');
const monthYear = document.getElementById('monthYear');
const date = new Date();
const todayDate = date.getDate();
const todayMonth = date.getMonth();
const todayYear = date.getFullYear();
const months = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
monthYear.textContent = `${months[todayMonth]} ${todayYear}`;

function generateCalendar() {
    calendarBody.innerHTML = '';
    const firstDay = new Date(todayYear, todayMonth, 1).getDay();
    const lastDate = new Date(todayYear, todayMonth + 1, 0).getDate();

    let row = document.createElement('tr');
    let dayCount = 1;

    for (let i = 0; i < firstDay; i++) row.appendChild(document.createElement('td'));
    for (let i = firstDay; i < 7; i++) {
        const cell = document.createElement('td');
        cell.textContent = dayCount;
        if(dayCount === todayDate && todayMonth === date.getMonth() && todayYear === date.getFullYear()) {
            cell.classList.add('today');
        }
        row.appendChild(cell);
        dayCount++;
    }
    calendarBody.appendChild(row);

    while(dayCount <= lastDate) {
        row = document.createElement('tr');
        for(let i = 0; i < 7 && dayCount <= lastDate; i++) {
            const cell = document.createElement('td');
            cell.textContent = dayCount;
            if(dayCount === todayDate && todayMonth === date.getMonth() && todayYear === date.getFullYear()) {
                cell.classList.add('today');
            }
            row.appendChild(cell);
            dayCount++;
        }
        calendarBody.appendChild(row);
    }
}

// ----------------------
// Destacar dias com eventos/tarefas
// ----------------------
function highlightCalendarDays() {
    const allDates = [...tasks.map(t => t.data), ...agenda.map(a => a.date)].filter(d => d);
    document.querySelectorAll('#calendarBody td').forEach(td => td.classList.remove('has-event'));
    allDates.forEach(dateStr => {
        const [y, m, d] = dateStr.split('-').map(Number);
        if(m-1 === todayMonth && y === todayYear) {
            const cell = Array.from(calendarBody.querySelectorAll('td')).find(td => parseInt(td.textContent) === d);
            if(cell) cell.classList.add('has-event');
        }
    });
}

// ----------------------
// LocalStorage helpers
// ----------------------
function loadData() {
    tasks = getTasks();
    agenda = getAgenda();
    weeklyCards = getWeeklyCards();
    goals = getGoals();
}

function getTasks(){ return localStorage.getItem('tasks') ? JSON.parse(localStorage.getItem('tasks')) : [] }
function saveTasks(){ localStorage.setItem('tasks', JSON.stringify(tasks)); }

function getAgenda(){ return localStorage.getItem('agenda') ? JSON.parse(localStorage.getItem('agenda')) : [] }
function saveAgenda(){ localStorage.setItem('agenda', JSON.stringify(agenda)); }

function getWeeklyCards() { return localStorage.getItem('weeklyCards') ? JSON.parse(localStorage.getItem('weeklyCards')) : {}; }
function saveWeeklyCards() { localStorage.setItem('weeklyCards', JSON.stringify(weeklyCards)); }

function getGoals() { return localStorage.getItem('goals') ? JSON.parse(localStorage.getItem('goals')) : []; }
function saveGoals() { localStorage.setItem('goals', JSON.stringify(goals)); }

// ----------------------
// Utilitário de proteção de texto
// ----------------------
function protectCardText(el) {
    el.style.wordBreak = 'break-word';
    el.style.overflowWrap = 'anywhere';
    el.style.whiteSpace = 'normal';
    el.style.minWidth = '0';
}

// ----------------------
// Cards semanais editáveis
// ----------------------
function createWeeklyCard(day, tasksArray) {
    const card = document.createElement('div');
    card.classList.add('day-card');
    protectCardText(card);

    const tasksHtml = tasksArray.map(t => `<li>${t}</li>`).join('');
    card.innerHTML = `
        <h3>${day}</h3>
        <ul>${tasksHtml}</ul>
        <button class="edit-weekly-btn" style="margin-top:5px; font-size:12px;">Editar</button>
    `;

    const ul = card.querySelector('ul');
    if (ul) {
        ul.style.paddingLeft = '18px';
        ul.style.margin = '0';
        ul.style.wordBreak = 'break-word';
        ul.style.overflowWrap = 'anywhere';
        ul.style.whiteSpace = 'normal';
    }

    card.querySelector('.edit-weekly-btn').addEventListener('click', () => {
        const textarea = document.createElement('textarea');
        textarea.style.width = '100%';
        textarea.style.height = '100px';
        textarea.value = tasksArray.join('\n');

        card.innerHTML = `<h3>${day}</h3>`;
        card.appendChild(textarea);

        const saveBtn = document.createElement('button');
        saveBtn.textContent = 'Salvar';
        saveBtn.style.marginTop = '5px';
        saveBtn.style.fontSize = '12px';
        card.appendChild(saveBtn);

        saveBtn.addEventListener('click', () => {
            const newTasks = textarea.value.split('\n').map(t => t.trim()).filter(t => t);
            weeklyCards[day] = newTasks;
            saveWeeklyCards();
            card.replaceWith(createWeeklyCard(day, newTasks));
        });
    });

    return card;
}

function renderWeeklyCards() {
    const container = document.querySelector('.weekly-cards');
    container.innerHTML = '';
    const defaultCards = {
        "Segunda": ["📚 Inglês: 1 pomodoro", "🌍 Intercâmbio: 1 pomodoro", "🏋️‍♂️ Treino Físico"],
        "Terça": ["📚 Inglês: 1 pomodoro", "💻 Programação – Empresa: 1 pomodoro", "🏋️‍♂️ Treino Físico"],
        "Quarta": ["🌍 Intercâmbio: 1 pomodoro", "💻 Programação – AI: 1 pomodoro"],
        "Quinta": ["🌍 Intercâmbio: 1 pomodoro", "💻 Programação – Empresa: 1 pomodoro"],
        "Sexta": ["🌍 Intercâmbio: 1 pomodoro", "💻 Programação – Empresa: 1 pomodoro"],
        "Sábado": ["📚 Inglês Prático", "🌍 Intercâmbio: 1 pomodoro"],
        "Domingo": ["📚 Conteúdo em inglês", "🧘 Yoga ou alongamento"]
    };
    const cards = {...defaultCards, ...weeklyCards};
    Object.keys(cards).forEach(day => {
        container.appendChild(createWeeklyCard(day, cards[day]));
    });
}

// ----------------------
// Cards de tarefas
// ----------------------
function createTaskCard(task) {
    const card = document.createElement("div");
    card.classList.add("task-card");
    card.style.background = "#222";
    card.style.color = "white";
    card.style.padding = "10px";
    card.style.borderRadius = "8px";
    card.style.border = "1px solid #555";
    card.style.fontSize = "14px";
    card.style.width = "250px";
    card.style.flex = "0 0 auto";
    card.style.display = "flex";
    card.style.flexDirection = "column";
    card.style.marginBottom = "10px";
    card.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";
    protectCardText(card);

    card.innerHTML = `
        <h4 style="margin:0 0 5px 0; font-size:16px;">${task.nome}</h4>
        ${task.status ? `<p style="margin:2px 0;"><strong>Status:</strong> ${task.status}</p>` : ``}
        ${task.dificuldade ? `<p style="margin:2px 0;"><strong>Dificuldade:</strong> ${task.dificuldade}</p>` : ``}
        ${task.data ? `<p style="margin:2px 0;"><strong>Data:</strong> ${task.data}</p>` : ``}
        ${task.descricao ? `<p style="margin:2px 0;">${task.descricao}</p>` : ``}
        <div class="task-actions" style="margin-top:8px; display:flex; gap:5px;">
            <button class="edit-btn" style="font-size:12px; flex:1;">Editar</button>
            <button class="delete-btn" style="font-size:12px; flex:1;">Excluir</button>
        </div>
    `;

    card.querySelector(".delete-btn").addEventListener("click", () => {
        tasks = tasks.filter(t => t.id !== task.id);
        saveTasks();
        card.remove();
        renderTasksChart();
        highlightCalendarDays();
    });

    card.querySelector(".edit-btn").addEventListener("click", () => {
        const idx = tasks.findIndex(t => t.id === task.id);
        if (idx === -1) return;

        card.innerHTML = `
            <input type="text" class="edit-name" value="${task.nome}" placeholder="Nome" style="width:250px; margin-bottom:5px;">
            <select class="edit-status" style="width:250px; margin-bottom:5px;">
                <option value="Pendente">Pendente</option>
                <option value="Em andamento">Em andamento</option>
                <option value="Concluída">Concluída</option>
            </select>
            <select class="edit-difficulty" style="width:250px; margin-bottom:5px;">
                <option value="Fácil">Fácil</option>
                <option value="Médio">Médio</option>
                <option value="Difícil">Difícil</option>
            </select>
            <input type="date" class="edit-date" value="${task.data || ''}" style="width:250px; margin-bottom:5px;">
            <input type="text" class="edit-desc" value="${task.descricao || ''}" placeholder="Descrição" style="width:250px; margin-bottom:5px;">
            <button class="save-btn" style="width:250px;">Salvar</button>
        `;

        card.querySelector(".edit-status").value = task.status;
        card.querySelector(".edit-difficulty").value = task.dificuldade;

        card.querySelector(".save-btn").addEventListener("click", () => {
            task.nome = card.querySelector(".edit-name").value.trim();
            task.status = card.querySelector(".edit-status").value;
            task.dificuldade = card.querySelector(".edit-difficulty").value;
            task.data = card.querySelector(".edit-date").value || '';
            task.descricao = card.querySelector(".edit-desc").value.trim() || '';

            tasks[idx] = task;
            saveTasks();
            card.replaceWith(createTaskCard(task));
            renderTasksChart();
            highlightCalendarDays();
        });
    });

    return card;
}

function renderTasksSection() {
    const taskList = document.getElementById("taskList");
    taskList.innerHTML = '';
    const addBtn = document.getElementById("addTaskBtn");

    tasks.forEach(task => taskList.appendChild(createTaskCard(task)));

    addBtn.addEventListener("click", () => {
        const nome = document.getElementById("taskName").value.trim();
        const status = document.getElementById("taskStatus").value;
        const dificuldade = document.getElementById("taskDifficulty").value;
        const data = document.getElementById("taskDate").value || '';
        const descricao = document.getElementById("taskDesc").value.trim() || '';
        if (!nome) return;

        const task = { id: Date.now(), nome, status, dificuldade, data, descricao };
        tasks.push(task);
        saveTasks();
        taskList.appendChild(createTaskCard(task));
        renderTasksChart();
        highlightCalendarDays();

        document.getElementById("taskName").value = "";
        document.getElementById("taskDesc").value = "";
        document.getElementById("taskDate").value = "";
    });
}

// ----------------------
// Gráfico de tarefas
// ----------------------
function renderTasksChart() {
    const counts = { Pendente: 0, "Em andamento": 0, Concluída: 0 };
    tasks.forEach(task => { if (counts[task.status] !== undefined) counts[task.status]++; });

    const ctx = document.getElementById('tasksChart').getContext('2d');
    if (window.tasksChartInstance) window.tasksChartInstance.destroy();

    window.tasksChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Pendente', 'Em andamento', 'Concluída'],
            datasets: [{
                label: 'Tarefas',
                data: [counts.Pendente, counts['Em andamento'], counts.Concluída],
                fill: false,
                borderColor: '#ff6b6b',
                backgroundColor: '#ffd93d',
                tension: 0.3,
                pointRadius: 5,
                pointBackgroundColor: '#4ecdc4'
            }]
        },
        options: {
            responsive: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, precision: 0, ticks: { color: '#eee', font: { size: 10 } } },
                x: { ticks: { color: '#eee', font: { size: 10 } } }
            }
        }
    });
}

// ----------------------
// Agenda Digital
// ----------------------
function createAgendaCard(item) {
    const card = document.createElement('div');
    card.classList.add('agenda-card');
    card.style.width = '250px';
    card.style.padding = '10px';
    card.style.marginBottom = '10px';
    card.style.background = '#1f1f1f';
    card.style.color = 'white';
    card.style.borderRadius = '8px';
    card.style.border = '1px solid #555';
    card.style.boxShadow = '0 2px 6px rgba(0,0,0,0.3)';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    protectCardText(card);

    card.innerHTML = `
        <h4 style="margin:0 0 5px 0;">${item.title}</h4>
        ${item.date ? `<p style="margin:2px 0; font-size:13px;"><strong>Data:</strong> ${item.date}</p>` : ``}
        ${item.desc ? `<p style="margin:2px 0; font-size:13px;">${item.desc}</p>` : ``}
        <div style="margin-top:8px; display:flex; gap:5px;">
            <button class="edit-btn" style="font-size:12px; flex:1;">Editar</button>
            <button class="delete-btn" style="font-size:12px; flex:1;">Excluir</button>
        </div>
    `;

    card.querySelector('.delete-btn').addEventListener('click', () => {
        agenda = agenda.filter(a => a.id !== item.id);
        saveAgenda();
        card.remove();
        highlightCalendarDays();
    });

    card.querySelector('.edit-btn').addEventListener('click', () => {
        const idx = agenda.findIndex(a => a.id === item.id);
        if (idx === -1) return;

        card.innerHTML = `
            <input type="text" class="edit-title" value="${item.title}" placeholder="Título" style="width:250px; margin-bottom:5px;">
            <input type="date" class="edit-date" value="${item.date || ''}" style="width:250px; margin-bottom:5px;">
            <textarea class="edit-desc" placeholder="Descrição" style="width:250px; margin-bottom:5px;">${item.desc || ''}</textarea>
            <button class="save-btn" style="width:250px;">Salvar</button>
        `;

        card.querySelector('.save-btn').addEventListener('click', () => {
            item.title = card.querySelector('.edit-title').value.trim();
            item.date = card.querySelector('.edit-date').value || '';
            item.desc = card.querySelector('.edit-desc').value.trim() || '';

            agenda[idx] = item;
            saveAgenda();
            card.replaceWith(createAgendaCard(item));
            highlightCalendarDays();
        });
    });

    return card;
}

function renderAgenda() {
    const list = document.getElementById('agendaList');
    list.innerHTML = '';
    agenda.forEach(item => list.appendChild(createAgendaCard(item)));
}

document.getElementById('addAgendaBtn').addEventListener('click', () => {
    const title = document.getElementById('agendaTitle').value.trim();
    const date = document.getElementById('agendaDate').value || '';
    const desc = document.getElementById('agendaDesc').value.trim() || '';
    if (!title) return;

    const item = { id: Date.now(), title, date, desc };
    agenda.push(item);
    saveAgenda();
    renderAgenda();
    highlightCalendarDays();

    document.getElementById('agendaTitle').value = '';
    document.getElementById('agendaDate').value = '';
    document.getElementById('agendaDesc').value = '';
});

// ----------------------
// Cards de Metas (Task List)
// ----------------------
function createGoalCard(goal) {
    const card = document.createElement('div');
    card.classList.add('goal-card');
    card.style.background = '#222';
    card.style.color = 'white';
    card.style.padding = '10px';
    card.style.borderRadius = '8px';
    card.style.border = '1px solid #555';
    card.style.width = '250px';
    card.style.flex = '0 0 auto';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.marginBottom = '10px';
    card.style.boxShadow = '0 2px 6px rgba(0,0,0,0.3)';
    protectCardText(card);

    const checkedStyle = goal.status === 'Concluída' ? 'background-color: #4ecdc4; color: #000;' : '';
    card.innerHTML = `
        <h4 style="margin:0 0 5px 0; font-size:16px;">${goal.title}</h4>
        <input type="checkbox" id="goalStatus_${goal.id}" ${goal.status === 'Concluída' ? 'checked' : ''} style="margin: 5px 0;">
        <label for="goalStatus_${goal.id}" style="margin-left: 5px; font-size: 12px;">Concluída</label>
        <div style="margin-top:8px; display:flex; gap:5px;">
            <button class="edit-goal-btn" style="font-size:12px; flex:1;">Editar</button>
            <button class="delete-goal-btn" style="font-size:12px; flex:1;">Excluir</button>
        </div>
    `;

    card.querySelector(`#goalStatus_${goal.id}`).addEventListener('change', (e) => {
        const idx = goals.findIndex(g => g.id === goal.id);
        if (idx !== -1) {
            goals[idx].status = e.target.checked ? 'Concluída' : 'Pendente';
            saveGoals();
            card.replaceWith(createGoalCard(goals[idx]));
        }
    });

    card.querySelector('.delete-goal-btn').addEventListener('click', () => {
        goals = goals.filter(g => g.id !== goal.id);
        saveGoals();
        card.remove();
    });

    card.querySelector('.edit-goal-btn').addEventListener('click', () => {
        const idx = goals.findIndex(g => g.id === goal.id);
        if (idx === -1) return;

        card.innerHTML = `
            <input type="text" class="edit-title" value="${goal.title}" placeholder="Título" style="width:250px; margin-bottom:5px;">
            <button class="save-btn" style="width:250px;">Salvar</button>
        `;

        card.querySelector('.save-btn').addEventListener('click', () => {
            goal.title = card.querySelector('.edit-title').value.trim();
            goals[idx] = goal;
            saveGoals();
            card.replaceWith(createGoalCard(goal));
        });
    });

    return card;
}

function renderGoals() {
    const list = document.getElementById('goalsList');
    list.innerHTML = '';
    goals.forEach(goal => list.appendChild(createGoalCard(goal)));
}

document.getElementById('addQuickTopicBtn').addEventListener('click', () => {
    const title = document.getElementById('quickTopic').value.trim();
    if (!title) return;

    const goal = { id: Date.now(), title, status: 'Pendente' };
    goals.push(goal);
    saveGoals();
    renderGoals();

    document.getElementById('quickTopic').value = '';
});

// ----------------------
// Gerenciamento de Menu e Seções
// ----------------------
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        const section = item.getAttribute('data-section');
        document.querySelectorAll('.weekly-cards, #taskSection, #agendaSection, #goalsSection').forEach(s => s.style.display = 'none');
        document.getElementById('topicContent').innerHTML = '';

        if (section === 'overview') {
            document.querySelector('.weekly-cards').style.display = 'flex';
            document.getElementById('taskSection').style.display = 'block';
            document.getElementById('agendaSection').style.display = 'block';
            document.getElementById('goalsSection').style.display = 'block';
            renderWeeklyCards();
            renderTasksSection();
            renderAgenda();
            renderGoals();
        } else if (section === 'weekly') {
            document.querySelector('.weekly-cards').style.display = 'flex';
            renderWeeklyCards();
        } else if (section === 'agenda' || section === 'today') {
            if (section === 'agenda') {
                document.getElementById('agendaSection').style.display = 'block';
                renderAgenda();
            } else {
                document.getElementById('taskSection').style.display = 'block';
                renderTasksSection();
            }
        } else if (section === 'goals') {
            document.getElementById('goalsSection').style.display = 'block';
            renderGoals();
        }
    });
});

// ----------------------
// Inicialização
// ----------------------
loadData();
generateCalendar();
renderTasksSection();
renderAgenda();
renderTasksChart();
highlightCalendarDays();
renderWeeklyCards();
renderGoals();
document.querySelector('.nav-item[data-section="overview"]').click();