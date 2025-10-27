// ===== SISTEMA DE NOTIFICAÇÕES =====
class NotificationSystem {
    constructor() {
        this.notifications = [];
        this.init();
    }

    init() {
        // Solicitar permissão para notificações do navegador
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }

    show(title, body, icon = 'fas fa-bell') {
        // Notificação no sistema
        const notification = {
            id: Date.now(),
            title,
            body,
            icon,
            timestamp: new Date(),
            read: false
        };

        this.notifications.push(notification);
        this.renderNotification(notification);
        
        // Notificação do navegador
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
                body,
                icon: '/favicon.ico',
                badge: '/favicon.ico'
            });
        }
    }

    renderNotification(notification) {
        const notificationBar = document.createElement('div');
        notificationBar.className = 'fixed top-20 right-4 glass p-4 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300';
        notificationBar.innerHTML = `
            <div class="flex items-center">
                <i class="${notification.icon} text-yellow-400 mr-3"></i>
                <div>
                    <div class="font-semibold">${notification.title}</div>
                    <div class="text-sm text-gray-400">${notification.body}</div>
                </div>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-gray-400 hover:text-white">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        document.body.appendChild(notificationBar);

        // Animação de entrada
        setTimeout(() => {
            notificationBar.classList.remove('translate-x-full');
        }, 100);

        // Auto-remover após 5 segundos
        setTimeout(() => {
            notificationBar.classList.add('translate-x-full');
            setTimeout(() => {
                notificationBar.remove();
            }, 300);
        }, 5000);
    }
}

// ===== SISTEMA DE BACKUP =====
class BackupSystem {
    constructor() {
        this.data = this.loadData();
    }

    saveData(type, data) {
        const timestamp = new Date().toISOString();
        const backup = {
            type,
            data,
            timestamp,
            version: '1.0'
        };

        localStorage.setItem(`organize_ai_${type}`, JSON.stringify(backup));
        
        // Salvar no histórico
        const history = this.getBackupHistory();
        history.push(backup);
        
        // Manter apenas os últimos 10 backups
        if (history.length > 10) {
            history.shift();
        }
        
        localStorage.setItem('organize_ai_backup_history', JSON.stringify(history));
    }

    loadData() {
        const types = ['tasks', 'goals', 'notes', 'checklist'];
        const data = {};

        types.forEach(type => {
            const saved = localStorage.getItem(`organize_ai_${type}`);
            if (saved) {
                data[type] = JSON.parse(saved);
            }
        });

        return data;
    }

    getBackupHistory() {
        const history = localStorage.getItem('organize_ai_backup_history');
        return history ? JSON.parse(history) : [];
    }

    exportData() {
        const data = this.loadData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `organize_ai_backup_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
    }

    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                // Restaurar dados
                Object.keys(data).forEach(type => {
                    localStorage.setItem(`organize_ai_${type}`, JSON.stringify(data[type]));
                });
                
                notificationSystem.show('Backup Restaurado', 'Seus dados foram importados com sucesso!', 'fas fa-check-circle');
                location.reload(); // Recarregar para aplicar mudanças
            } catch (error) {
                notificationSystem.show('Erro', 'Arquivo inválido ou corrompido.', 'fas fa-exclamation-circle');
            }
        };
        reader.readAsText(file);
    }
}

// ===== SISTEMA DE TEMAS =====
class ThemeSystem {
    constructor() {
        this.currentTheme = localStorage.getItem('organize_ai_theme') || 'dark';
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.createThemeToggle();
    }

    applyTheme(theme) {
        const root = document.documentElement;
        
        if (theme === 'light') {
            root.style.setProperty('--dark-bg', '#FFFFFF');
            root.style.setProperty('--dark-card', '#F5F5F5');
            root.style.setProperty('--text-white', '#000000');
            root.style.setProperty('--text-gray', '#666666');
        } else {
            root.style.setProperty('--dark-bg', '#0A0A0A');
            root.style.setProperty('--dark-card', '#1A1A1A');
            root.style.setProperty('--text-white', '#FFFFFF');
            root.style.setProperty('--text-gray', '#B3B3B3');
        }
        
        localStorage.setItem('organize_ai_theme', theme);
        this.currentTheme = theme;
    }

    createThemeToggle() {
        const toggle = document.createElement('button');
        toggle.className = 'fixed bottom-6 right-6 glass p-3 rounded-full shadow-lg z-50 hover:animate-glow';
        toggle.innerHTML = '<i class="fas fa-moon text-yellow-400"></i>';
        toggle.onclick = () => this.toggleTheme();
        
        document.body.appendChild(toggle);
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(newTheme);
        
        // Atualizar ícone
        const toggle = document.querySelector('button[class*="fixed bottom-6 right-6"]');
        toggle.innerHTML = newTheme === 'dark' ? 
            '<i class="fas fa-moon text-yellow-400"></i>' : 
            '<i class="fas fa-sun text-yellow-400"></i>';
    }
}

// ===== ASSISTENTE DE VOZ =====
class VoiceAssistant {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.init();
    }

    init() {
        if ('webkitSpeechRecognition' in window) {
            this.recognition = new webkitSpeechRecognition();
            this.recognition.lang = 'pt-BR';
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            
            this.recognition.onresult = (event) => {
                const command = event.results[0][0].transcript.toLowerCase();
                this.processCommand(command);
            };
            
            this.recognition.onerror = (event) => {
                notificationSystem.show('Erro de Voz', 'Não consegui entender o comando.', 'fas fa-exclamation-circle');
            };
        }
    }

    processCommand(command) {
        if (command.includes('adicionar tarefa') || command.includes('nova tarefa')) {
            openModal('addTask');
            this.speak('Abrindo formulário para adicionar tarefa.');
        } else if (command.includes('adicionar meta') || command.includes('nova meta')) {
            openModal('addGoal');
            this.speak('Abrindo formulário para criar meta.');
        } else if (command.includes('relatório') || command.includes('análise')) {
            generateAIReport();
            this.speak('Gerando relatório inteligente.');
        } else if (command.includes('calendário')) {
            scrollToSection('calendario');
            this.speak('Abrindo calendário.');
        } else {
            this.speak('Comando não reconhecido. Tente: adicionar tarefa, adicionar meta, relatório ou calendário.');
        }
    }

    startListening() {
        if (this.recognition) {
            this.recognition.start();
            notificationSystem.show('Assistente de Voz', 'Estou ouvindo...', 'fas fa-microphone');
        } else {
            notificationSystem.show('Erro', 'Seu navegador não suporta reconhecimento de voz.', 'fas fa-exclamation-circle');
        }
    }

    speak(text) {
        if (this.synthesis) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'pt-BR';
            utterance.rate = 1.2;
            this.synthesis.speak(utterance);
        }
    }
}

// ===== SISTEMA DE CONQUISTAS =====
class AchievementSystem {
    constructor() {
        this.achievements = [
            { id: 'first_task', name: 'Primeira Tarefa', description: 'Complete sua primeira tarefa', icon: 'fas fa-star', points: 10 },
            { id: 'week_complete', name: 'Semana Perfeita', description: 'Complete todas as tarefas da semana', icon: 'fas fa-trophy', points: 50 },
            { id: 'month_streak', name: 'Mês de Fogo', description: 'Mantenha streak de 30 dias', icon: 'fas fa-fire', points: 100 },
            { id: 'early_bird', name: 'Madrugador', description: 'Complete 5 tarefas antes das 8h', icon: 'fas fa-sun', points: 30 },
            { id: 'goal_master', name: 'Mestre das Metas', description: 'Alcance 10 metas', icon: 'fas fa-target', points: 75 }
        ];
        
        this.userAchievements = JSON.parse(localStorage.getItem('organize_ai_achievements')) || [];
        this.userPoints = parseInt(localStorage.getItem('organize_ai_points')) || 0;
    }

    checkAchievements(action, data = {}) {
        switch(action) {
            case 'task_completed':
                this.unlockAchievement('first_task');
                if (data.time && data.time < '08:00') {
                    this.unlockAchievement('early_bird');
                }
                break;
            case 'week_completed':
                this.unlockAchievement('week_complete');
                break;
            case 'streak_30':
                this.unlockAchievement('month_streak');
                break;
            case 'goal_completed':
                const completedGoals = JSON.parse(localStorage.getItem('organize_ai_goals') || '[]').filter(g => g.completed).length;
                if (completedGoals >= 10) {
                    this.unlockAchievement('goal_master');
                }
                break;
        }
    }

    unlockAchievement(achievementId) {
        const achievement = this.achievements.find(a => a.id === achievementId);
        if (achievement && !this.userAchievements.includes(achievementId)) {
            this.userAchievements.push(achievementId);
            this.userPoints += achievement.points;
            
            // Salvar
            localStorage.setItem('organize_ai_achievements', JSON.stringify(this.userAchievements));
            localStorage.setItem('organize_ai_points', this.userPoints.toString());
            
            // Mostrar notificação
            this.showAchievementNotification(achievement);
        }
    }

    showAchievementNotification(achievement) {
        notificationSystem.show(
            '🏆 Conquista Desbloqueada!',
            `${achievement.name}: ${achievement.description} (+${achievement.points} pontos)`,
            achievement.icon
        );
    }

    getUnlockedAchievements() {
        return this.achievements.filter(a => this.userAchievements.includes(a.id));
    }
}

// ===== INICIALIZAÇÃO =====
const notificationSystem = new NotificationSystem();
const backupSystem = new BackupSystem();
const themeSystem = new ThemeSystem();
const voiceAssistant = new VoiceAssistant();
const achievementSystem = new AchievementSystem();

// Atalhos de teclado
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Shift + V = Assistente de Voz
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'V') {
        e.preventDefault();
        voiceAssistant.startListening();
    }
    
    // Ctrl/Cmd + S = Salvar tudo
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        backupSystem.saveData('all', backupSystem.loadData());
        notificationSystem.show('Sucesso', 'Todos os dados foram salvos!', 'fas fa-check-circle');
    }
    
    // Ctrl/Cmd + / = Ajuda
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        showHelp();
    }
});

// Sistema de ajuda
function showHelp() {
    const helpModal = document.createElement('div');
    helpModal.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50';
    helpModal.innerHTML = `
        <div class="bg-gray-900 p-6 rounded-2xl max-w-lg w-full mx-4">
            <h3 class="text-2xl font-bold mb-4">Atalhos e Comandos</h3>
            <div class="space-y-3 text-sm">
                <div class="flex justify-between">
                    <span>Salvar tudo</span>
                    <span class="text-yellow-400">Ctrl + S</span>
                </div>
                <div class="flex justify-between">
                    <span>Assistente de voz</span>
                    <span class="text-yellow-400">Ctrl + Shift + V</span>
                </div>
                <div class="flex justify-between">
                    <span>Ajuda</span>
                    <span class="text-yellow-400">Ctrl + /</span>
                </div>
                <div class="flex justify-between">
                    <span>Nova tarefa</span>
                    <span class="text-gray-400">"adicionar tarefa"</span>
                </div>
                <div class="flex justify-between">
                    <span>Nova meta</span>
                    <span class="text-gray-400">"adicionar meta"</span>
                </div>
                <div class="flex justify-between">
                    <span>Relatório IA</span>
                    <span class="text-gray-400">"relatório"</span>
                </div>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" class="mt-4 btn-primary w-full">
                Entendi
            </button>
        </div>
    `;
    document.body.appendChild(helpModal);
}

// Auto-save a cada 30 segundos
setInterval(() => {
    const data = backupSystem.loadData();
    backupSystem.saveData('auto_backup', data);
}, 30000);

// Notificação de boas-vindas
setTimeout(() => {
    notificationSystem.show(
        'Bem-vindo ao Organize com I.A! 🧠',
        'Comece organizando sua primeira tarefa ou peça ajuda à nossa IA.',
        'fas fa-brain'
    );
}, 2000);