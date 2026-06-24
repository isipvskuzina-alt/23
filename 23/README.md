# Краткий ответ на задания

---

## 1️⃣ ПЕРЕМЕННЫЕ В CSS (--var-name)

### 📌 **Что такое CSS переменные?**

Пользовательские свойства, которые можно переиспользовать во всём документе.

```css
:root {
    --primary: #6c5ce7;
    --font-size: 16px;
    --spacing: 20px;
}

.element {
    color: var(--primary);
    font-size: var(--font-size);
    padding: var(--spacing);
}
```

---

### 📌 **Синтаксис**

```css
/* Объявление */
--имя-переменной: значение;

/* Использование */
var(--имя-переменной, значение-по-умолчанию);
```

---

### 📌 **Примеры**

```css
:root {
    /* Цвета */
    --primary: #6c5ce7;
    --primary-dark: #5a4bd1;
    --success: #00b894;
    --danger: #dc2626;
    --bg: #f0f2f5;
    --text: #2d3436;
    
    /* Размеры */
    --radius: 15px;
    --shadow: 0 4px 20px rgba(0,0,0,0.08);
    --timer-size: 200px;
    
    /* Отступы */
    --spacing-large: 25px;
    --spacing-medium: 15px;
}

/* Использование */
.app {
    background: var(--bg);
    padding: var(--spacing-large);
    border-radius: var(--radius);
    box-shadow: var(--shadow);
}

.btn {
    background: var(--primary);
    color: white;
}

.btn:hover {
    background: var(--primary-dark);
}
```

---

### 📌 **Преимущества**

| Преимущество | Описание |
|--------------|----------|
| **Переиспользование** | Один раз задали — используем везде |
| **Легкость изменения** | Меняем в одном месте, обновляется везде |
| **Темы** | Можно переключать светлую/тёмную тему |
| **Адаптивность** | Разные значения для разных экранов |
| **Динамическое изменение** | Можно менять через JavaScript |

---

### 📌 **С запасным значением**

```css
.element {
    color: var(--primary, blue);
    /* Если --primary не задана, будет blue */
}
```

---

### 📌 **Локальные переменные**

```css
.card {
    --card-padding: 15px;
    --card-bg: white;
    padding: var(--card-padding);
    background: var(--card-bg);
}
```

---

### 📌 **Изменение через JavaScript**

```javascript
// Меняем переменную
document.documentElement.style.setProperty('--primary', '#ff0000');

// Получаем значение
const color = getComputedStyle(document.documentElement)
    .getPropertyValue('--primary');
```

---

### 📌 **Пример из проекта**

```css
:root {
    --primary: #6c5ce7;
    --primary-dark: #5a4bd1;
    --success: #00b894;
    --bg: #f0f2f5;
    --white: #ffffff;
    --text: #2d3436;
    --shadow: 0 4px 20px rgba(0,0,0,0.08);
    --radius: 15px;
    --timer-size: 200px;
    --transition: 0.3s ease;
}

.app {
    background: var(--white);
    padding: var(--spacing-large);
    border-radius: var(--radius);
    box-shadow: var(--shadow);
}

.btn-start {
    background: var(--primary);
    color: var(--white);
}

.btn-start:hover {
    background: var(--primary-dark);
}
```

---

## 2️⃣ СОСТОЯНИЕ КОМПОНЕНТА

### 📌 **Что такое состояние (state)?**

**Состояние** — это данные, которые могут меняться в процессе работы приложения и влияют на отображение.

---

### 📌 **В React**

```jsx
// useState - хук для состояния
const [count, setCount] = useState(0);
const [isRunning, setIsRunning] = useState(false);

// Изменение состояния
setCount(count + 1);
setIsRunning(true);
```

---

### 📌 **В Vanilla JS (как в проекте)**

```javascript
// Состояние хранится в объекте
const state = {
    isRunning: false,
    isPaused: false,
    timeLeft: 25 * 60,
    cyclesCompleted: 0,
    settings: {
        workTime: 25,
        breakTime: 5
    }
};

// Изменение состояния
state.isRunning = true;
state.timeLeft = 20 * 60;
state.cyclesCompleted++;
```

---

### 📌 **Как изменить состояние?**

| Способ | Пример |
|--------|--------|
| **Прямое изменение** | `state.isRunning = true;` |
| **Через функции** | `startTimer()` → меняет `isRunning` |
| **Через действия пользователя** | `onClick` → меняет состояние |
| **В React** | `setState(newValue)` |

---

### 📌 **Важный принцип**

После изменения состояния нужно обновить интерфейс!

```javascript
// ❌ НЕПРАВИЛЬНО: состояние изменилось, UI не обновлён
state.isRunning = true;

// ✅ ПРАВИЛЬНО: состояние изменилось → обновляем UI
state.isRunning = true;
updateUI(); // Обновляем интерфейс
```

---

### 📌 **Пример в React**

```jsx
function Counter() {
    // Состояние
    const [count, setCount] = useState(0);
    
    // Изменение состояния
    const increment = () => {
        setCount(count + 1); // UI обновится автоматически
    };
    
    return (
        <div>
            <p>Счёт: {count}</p>
            <button onClick={increment}>+1</button>
        </div>
    );
}
```

---

### 📌 **Пример в Vanilla JS (наш проект)**

```javascript
// Состояние
const state = {
    isRunning: false,
    timeLeft: 25 * 60,
    cyclesCompleted: 0
};

// Функция изменения состояния
function startTimer() {
    state.isRunning = true;
    state.timerId = setInterval(tick, 1000);
    updateUI(); // ← Обновляем интерфейс
}

function tick() {
    state.timeLeft--;
    if (state.timeLeft <= 0) {
        state.cyclesCompleted++;
        startNextCycle();
    }
    updateUI(); // ← Обновляем интерфейс
}

// Обновление UI
function updateUI() {
    timerDisplay.textContent = formatTime(state.timeLeft);
    cycleCount.textContent = state.cyclesCompleted;
    
    if (state.isRunning) {
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
    } else {
        startBtn.style.display = 'inline-block';
        pauseBtn.style.display = 'none';
    }
}
```

---

## 🎯 Шпаргалка

### CSS переменные

| Что | Как |
|-----|-----|
| Объявление | `--имя: значение;` |
| Использование | `var(--имя)` |
| Глобальные | `:root { --имя: значение; }` |
| Локальные | `.класс { --имя: значение; }` |
| Запасное значение | `var(--имя, запасное)` |
| JS изменение | `style.setProperty('--имя', 'значение')` |

### Состояние компонента

| Аспект | Описание |
|--------|----------|
| **Что это** | Данные, которые меняются во времени |
| **Где хранится** | В объекте `state` (Vanilla) или `useState` (React) |
| **Как изменить** | Прямое изменение (Vanilla) или `setState` (React) |
| **После изменения** | Нужно обновить UI |
| **Примеры** | `isRunning`, `timeLeft`, `count` |