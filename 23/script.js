// ========================================
// 1. СОСТОЯНИЕ КОМПОНЕНТА (state)
// ========================================

const state = {
    // Настройки
    settings: {
        workTime: 25,           // минуты работы
        breakTime: 5,           // минуты отдыха
        longBreakTime: 15,      // минуты длинного отдыха
        cyclesBeforeLongBreak: 4 // циклов до длинного отдыха
    },
    
    // Текущее состояние
    isRunning: false,
    isPaused: false,
    isBreak: false,
    isLongBreak: false,
    
    // Время
    timeLeft: 25 * 60,          // секунд осталось
    totalTime: 25 * 60,         // всего секунд в текущем режиме
    timerId: null,
    
    // Статистика
    cyclesCompleted: 0,
    totalFocusTime: 0,          // секунд
    totalBreakTime: 0,          // секунд
    currentCycle: 0
};

// ========================================
// 2. DOM ЭЛЕМЕНТЫ
// ========================================

const timerDisplay = document.getElementById('timerDisplay');
const timerStatus = document.getElementById('timerStatus');
const timerCircle = document.querySelector('.timer');

const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');

const cycleCount = document.getElementById('cycleCount');
const focusTime = document.getElementById('focusTime');
const breakTime = document.getElementById('breakTime');

const workTimeInput = document.getElementById('workTime');
const breakTimeInput = document.getElementById('breakTimeSetting');
const longBreakTimeInput = document.getElementById('longBreakTime');
const cyclesBeforeLongBreakInput = document.getElementById('cyclesBeforeLongBreak');
const applySettingsBtn = document.getElementById('applySettingsBtn');

// ========================================
// 3. LOCALSTORAGE
// ========================================

function loadState() {
    try {
        const saved = localStorage.getItem('pomodoroState');
        if (saved) {
            const data = JSON.parse(saved);
            // Загружаем только статистику и настройки
            state.cyclesCompleted = data.cyclesCompleted || 0;
            state.totalFocusTime = data.totalFocusTime || 0;
            state.totalBreakTime = data.totalBreakTime || 0;
            state.currentCycle = data.currentCycle || 0;
            
            if (data.settings) {
                state.settings = { ...state.settings, ...data.settings };
            }
            return true;
        }
    } catch (e) {
        console.error('Ошибка загрузки:', e);
    }
    return false;
}

function saveState() {
    try {
        const data = {
            cyclesCompleted: state.cyclesCompleted,
            totalFocusTime: state.totalFocusTime,
            totalBreakTime: state.totalBreakTime,
            currentCycle: state.currentCycle,
            settings: state.settings
        };
        localStorage.setItem('pomodoroState', JSON.stringify(data));
    } catch (e) {
        console.error('Ошибка сохранения:', e);
    }
}

// ========================================
// 4. ОБНОВЛЕНИЕ ИНТЕРФЕЙСА
// ========================================

function updateDisplay() {
    const mins = Math.floor(state.timeLeft / 60);
    const secs = state.timeLeft % 60;
    timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    
    // Цвет таймера
    timerDisplay.className = 'timer-display';
    if (state.isBreak) {
        timerDisplay.classList.add('break');
    } else {
        timerDisplay.classList.add('work');
    }
    
    // Статус
    let statusText = state.isBreak ? 'Отдых' : 'Работа';
    if (state.isLongBreak) statusText = 'Длинный отдых';
    timerStatus.textContent = statusText;
    timerStatus.className = 'timer-status';
    if (state.isBreak) {
        timerStatus.classList.add('break');
    } else {
        timerStatus.classList.add('work');
    }
    
    // Класс для круга
    timerCircle.className = 'timer';
    if (state.isRunning) {
        timerCircle.classList.add('running');
        if (state.isBreak) timerCircle.classList.add('break');
    }
    if (state.isPaused) {
        timerCircle.classList.add('paused');
    }
}

function updateStats() {
    cycleCount.textContent = state.cyclesCompleted;
    focusTime.textContent = formatTime(state.totalFocusTime);
    breakTime.textContent = formatTime(state.totalBreakTime);
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
}

function updateButtons() {
    if (state.isRunning && !state.isPaused) {
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
        pauseBtn.textContent = '⏸️ Пауза';
    } else if (state.isRunning && state.isPaused) {
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
        pauseBtn.textContent = '▶️ Продолжить';
    } else {
        startBtn.style.display = 'inline-block';
        pauseBtn.style.display = 'none';
    }
}

// ========================================
// 5. ФУНКЦИИ ТАЙМЕРА
// ========================================

function startTimer() {
    if (state.isRunning && !state.isPaused) return;
    
    if (state.isPaused) {
        // Продолжаем
        state.isPaused = false;
    } else {
        // Запускаем новый таймер
        if (state.timeLeft === 0) {
            // Если таймер на нуле, начинаем новый цикл
            startNextCycle();
            return;
        }
        state.isRunning = true;
    }
    
    state.timerId = setInterval(tick, 1000);
    updateButtons();
    updateDisplay();
    saveState();
}

function pauseTimer() {
    if (!state.isRunning) return;
    
    state.isPaused = !state.isPaused;
    
    if (state.isPaused) {
        clearInterval(state.timerId);
        state.timerId = null;
    } else {
        state.timerId = setInterval(tick, 1000);
    }
    
    updateButtons();
    updateDisplay();
    saveState();
}

function resetTimer() {
    clearInterval(state.timerId);
    state.timerId = null;
    state.isRunning = false;
    state.isPaused = false;
    
    // Сбрасываем на текущий режим
    const settings = state.settings;
    if (state.isBreak) {
        const breakDuration = state.isLongBreak ? settings.longBreakTime : settings.breakTime;
        state.timeLeft = breakDuration * 60;
        state.totalTime = breakDuration * 60;
    } else {
        state.timeLeft = settings.workTime * 60;
        state.totalTime = settings.workTime * 60;
    }
    
    updateButtons();
    updateDisplay();
    saveState();
}

function tick() {
    state.timeLeft--;
    
    if (state.timeLeft <= 0) {
        clearInterval(state.timerId);
        state.timerId = null;
        state.isRunning = false;
        state.isPaused = false;
        
        // Сигнал завершения
        playNotification();
        
        // Переход к следующему циклу
        startNextCycle();
        return;
    }
    
    updateDisplay();
    saveState();
}

// ========================================
// 6. УПРАВЛЕНИЕ ЦИКЛАМИ
// ========================================

function startNextCycle() {
    const settings = state.settings;
    
    if (!state.isBreak) {
        // Завершён рабочий цикл
        state.cyclesCompleted++;
        state.totalFocusTime += state.totalTime;
        state.currentCycle++;
        
        // Проверяем, нужен ли длинный отдых
        const shouldLongBreak = state.currentCycle % settings.cyclesBeforeLongBreak === 0;
        state.isLongBreak = shouldLongBreak;
        
        state.isBreak = true;
        const breakDuration = shouldLongBreak ? settings.longBreakTime : settings.breakTime;
        state.timeLeft = breakDuration * 60;
        state.totalTime = breakDuration * 60;
        
    } else {
        // Завершён отдых
        state.totalBreakTime += state.totalTime;
        state.isBreak = false;
        state.isLongBreak = false;
        state.timeLeft = settings.workTime * 60;
        state.totalTime = settings.workTime * 60;
    }
    
    state.isRunning = false;
    state.isPaused = false;
    
    updateStats();
    updateDisplay();
    updateButtons();
    saveState();
}

// ========================================
// 7. УВЕДОМЛЕНИЕ
// ========================================

function playNotification() {
    // Визуальное уведомление
    timerDisplay.style.transform = 'scale(1.1)';
    setTimeout(() => {
        timerDisplay.style.transform = 'scale(1)';
    }, 300);
    
    // Мигание
    document.body.style.background = state.isBreak ? '#d4edda' : '#f8d7da';
    setTimeout(() => {
        document.body.style.background = '';
    }, 500);
    
    // Звук через Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        gainNode.gain.value = 0.3;
        
        oscillator.start();
        setTimeout(() => {
            oscillator.stop();
        }, 300);
    } catch (e) {
        // Если звук не поддерживается
    }
}

// ========================================
// 8. НАСТРОЙКИ
// ========================================

function applySettings() {
    const work = parseInt(workTimeInput.value);
    const breakTime = parseInt(breakTimeInput.value);
    const longBreak = parseInt(longBreakTimeInput.value);
    const cyclesBeforeLong = parseInt(cyclesBeforeLongBreakInput.value);
    
    if (isNaN(work) || work < 1) {
        alert('Введите корректное время работы (мин)');
        return;
    }
    if (isNaN(breakTime) || breakTime < 1) {
        alert('Введите корректное время отдыха (мин)');
        return;
    }
    if (isNaN(longBreak) || longBreak < 1) {
        alert('Введите корректное время длинного отдыха (мин)');
        return;
    }
    if (isNaN(cyclesBeforeLong) || cyclesBeforeLong < 2) {
        alert('Введите корректное количество циклов (минимум 2)');
        return;
    }
    
    // Обновляем настройки
    state.settings.workTime = work;
    state.settings.breakTime = breakTime;
    state.settings.longBreakTime = longBreak;
    state.settings.cyclesBeforeLongBreak = cyclesBeforeLong;
    
    // Если таймер не запущен, обновляем отображение
    if (!state.isRunning) {
        if (state.isBreak) {
            const duration = state.isLongBreak ? longBreak : breakTime;
            state.timeLeft = duration * 60;
            state.totalTime = duration * 60;
        } else {
            state.timeLeft = work * 60;
            state.totalTime = work * 60;
        }
        updateDisplay();
    }
    
    saveState();
    alert('✅ Настройки применены!');
}

// ========================================
// 9. ЗАГРУЗКА НАСТРОЕК В ФОРМУ
// ========================================

function loadSettingsToForm() {
    workTimeInput.value = state.settings.workTime;
    breakTimeInput.value = state.settings.breakTime;
    longBreakTimeInput.value = state.settings.longBreakTime;
    cyclesBeforeLongBreakInput.value = state.settings.cyclesBeforeLongBreak;
}

// ========================================
// 10. ИНИЦИАЛИЗАЦИЯ
// ========================================

function init() {
    console.log('🍅 Таймер Помодоро');
    
    // Загружаем состояние
    loadState();
    loadSettingsToForm();
    
    // Устанавливаем начальное время
    state.timeLeft = state.settings.workTime * 60;
    state.totalTime = state.settings.workTime * 60;
    
    // Обновляем интерфейс
    updateDisplay();
    updateStats();
    updateButtons();
    
    // ===== ОБРАБОТЧИКИ =====
    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);
    applySettingsBtn.addEventListener('click', applySettings);
    
    // Клавиатура
    document.addEventListener('keydown', function(e) {
        if (e.key === ' ' || e.key === 'Space') {
            e.preventDefault();
            if (state.isRunning && !state.isPaused) {
                pauseTimer();
            } else if (state.isRunning && state.isPaused) {
                startTimer();
            } else {
                startTimer();
            }
        }
        if (e.key === 'r' || e.key === 'R') {
            resetTimer();
        }
    });
    
    console.log(`📊 Загружено циклов: ${state.cyclesCompleted}`);
    console.log(`⏱️ Всего фокуса: ${formatTime(state.totalFocusTime)}`);
    console.log('✅ Таймер Помодоро готов!');
}

// ========================================
// 11. ЗАПУСК
// ========================================

document.addEventListener('DOMContentLoaded', init);