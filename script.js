//official iasi coords 
const lat = 47.1585;
const long = 27.6014;

// month
let calendarDate = new Date();
// manual theme
let manualTheme = null; 

function updateTimeAndTheme() {
    const now = new Date();
    const hour = now.getHours();

    document.getElementById('clock').innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    document.getElementById('full-date').innerText = now.toLocaleDateString('ro-RO', options);

    // bg
    const bgLayer = document.getElementById('bg-layer');
    const themeCheckbox = document.getElementById('theme-checkbox');
    
    let isNight;

    if (manualTheme !== null) {
        isNight = (manualTheme === 'night');
    } else {
        isNight = (hour >= 18 || hour < 6);
    }

    if (isNight) {
        bgLayer.className = 'background-layer night';
        themeCheckbox.checked = true;
    } else {
        bgLayer.className = 'background-layer day';
        themeCheckbox.checked = false;
    }
}

document.getElementById('theme-checkbox').addEventListener('change', (e) => {
    if (e.target.checked) {
        manualTheme = 'night';
    } else {
        manualTheme = 'day';
    }
    updateTimeAndTheme();
});

function generateCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    
    const now = new Date();

    const firstDayOfMonth = new Date(year, month, 1).getDay(); 
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // header calendar
    const monthYear = calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    document.getElementById('calendar-month-year').innerText = monthYear;

    const grid = document.getElementById('calendar-grid');
    grid.innerHTML = '';

    const adjustedFirstDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

    for (let i = 0; i < adjustedFirstDay; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'cal-day empty';
        grid.appendChild(emptyCell);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dayCell = document.createElement('div');
        dayCell.innerText = day;
        dayCell.className = 'cal-day';

        const isToday = (day === now.getDate() && month === now.getMonth() && year === now.getFullYear());

        if (isToday) {
            dayCell.classList.add('today');
        }

        grid.appendChild(dayCell);
    }
}

// listener for calendar
document.getElementById('prev-month').addEventListener('click', () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    generateCalendar();
});

document.getElementById('next-month').addEventListener('click', () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    generateCalendar();
});

async function fetchWeather() {
    try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&current=temperature_2m,is_day,weather_code&timezone=auto`);
        const data = await response.json();
        
        const temp = Math.round(data.current.temperature_2m);
        const isDay = data.current.is_day;
        const code = data.current.weather_code;

        document.getElementById('weather-temp').innerText = `${temp}°C`;
        document.getElementById('weather-icon').innerText = getWeatherIcon(code, isDay);
    } catch (error) {
        console.error(error);
    }
}

function getWeatherIcon(code, isDay) {
    if (code === 0) return isDay ? '☀' : '☾';
    if (code === 1 || code === 2 || code === 3) return '☁';
    if (code >= 45 && code <= 48) return '🌫';
    if (code >= 51 && code <= 67) return '🌧';
    if (code >= 71 && code <= 77) return '❄';
    if (code >= 80 && code <= 82) return 'aad';
    if (code >= 95 && code <= 99) return '⛈';
    return '☀';
}

setInterval(updateTimeAndTheme, 1000);
setInterval(fetchWeather, 600000);

updateTimeAndTheme();
generateCalendar();
fetchWeather();