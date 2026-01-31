// État global
let appData = {
    poidsHistory: [],
    semaines: [],
    score: 0,
    timerId: null
};

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    updateDate();
    loadData();
    initCharts();
    initTracker();
    updateScore();
    setInterval(updateEau, 60000); // Hydratation auto
});

// Navigation onglets
function showTab(id) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    event.target.classList.add('active');
}

// Dashboard
function saveDashboard() {
    const data = {
        poidsActuel: parseFloat(document.getElementById('poidsActuel').value),
        poidsObjectif: parseFloat(document.getElementById('poidsObjectif').value),
        tailleActuel: parseFloat(document.getElementById('tailleActuel').value),
        devCouche: parseFloat(document.getElementById('devCouche').value),
        hipThrust: parseFloat(document.getElementById('hipThrust').value),
        energie: parseInt(document.getElementById('energie').value),
        genou: parseInt(document.getElementById('genou').value)
    };
    
    const perte = data.poidsActuel - data.poidsObjectif;
    document.getElementById('perteCalc').textContent = perte.toFixed(1);
    
    const forceProgress = Math.min(100, ((data.devCouche + data.hipThrust) / 120 * 100));
    document.getElementById('progressForce').style.width = forceProgress + '%';
    
    appData.current = data;
    localStorage.setItem('fitnessApp', JSON.stringify(appData));
    updateScore();
    alert('✅ Dashboard sauvegardé !');
}

// Graphiques Chart.js
let poidsChart, statsChart;
function initCharts() {
    const ctxPoids = document.getElementById('poidsChart').getContext('2d');
    poidsChart = new Chart(ctxPoids, {
        type: 'line',
        data: { labels: [], datasets: [{ label: 'Poids (kg)', data: [], borderColor: '#00fcef', backgroundColor: 'rgba(0,252,239,0.2)', tension: 0.4 }] },
        options: { responsive: true, scales: { y: { beginAtZero: false } } }
    });
    
    const ctxStats = document.getElementById('statsChart').getContext('2d');
    statsChart = new Chart(ctxStats, {
        type: 'doughnut',
        data: { labels: ['Séances', 'Nutrition', 'Hydratation'], datasets: [{ data: [0,0,0], backgroundColor: ['#00fcef', '#ff5fed', '#ffe75c'] }] },
        options: { responsive: true }
    });
}

function addPoidsPoint() {
    const poids = parseFloat(prompt('Nouveau poids (kg):'));
    if (poids) {
        const date = new Date().toLocaleDateString('fr-FR');
        appData.poidsHistory.unshift({ date, poids });
        if (appData.poidsHistory.length > 20) appData.poidsHistory.pop();
        updatePoidsChart();
        saveData();
    }
}

function updatePoidsChart() {
    poidsChart.data.labels = appData.poidsHistory.map(p => p.date);
    poidsChart.data.datasets[0].data = appData.poidsHistory.map(p => p.poids);
    poidsChart.update();
}

// Tracker 20 semaines
function initTracker() {
    const tbody = document.getElementById('trackerBody');
    for (let i = 1; i <= 20; i++) {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>S${i}</td>
            <td>${getWeekDate(i)}</td>
            <td><input type="number" step="0.1"></td>
            <td><input type="number" step="0.1"></td>
            <td><input type="number"></td>
            <td><input type="number"></td>
            <td><select><option>🔋</option><option>⚡</option><option>💤</option></select></td>
            <td><select><option>🟢</option><option>🟡</option><option>🔴</option></select></td>
            <td><input type="checkbox" onchange="updateScore()"></td>
        `;
    }
}

function getWeekDate(week) {
    const start = new Date('2026-02-02');
    start.setDate(start.getDate() + (week-1)*7);
    return start.toLocaleDateString('fr-FR', {month: 'short', day: 'numeric'});
}

// Nutrition & Hydratation
document.querySelectorAll('.meal-check').forEach(check => {
    check.addEventListener('change', updateNutritionProgress);
});

document.getElementById('eauSlider').addEventListener('input', function() {
    const val = this.value;
    document.getElementById('eau').textContent = (val/1000).toFixed(1);
    document.getElementById('eauDisplay').textContent = val/1000 + '/3L';
    updateScore();
});

function updateNutritionProgress() {
    const checks = document.querySelectorAll('.meal-check:checked').length;
    const total = document.querySelectorAll('.meal-check').length;
    document.getElementById('nutritionProgress').style.width = (checks/total*100) + '%';
    updateScore();
}

// Timer entraînement
let timerInterval;
function startTimer() {
    let time = 90;
    document.getElementById('timer').textContent = time;
    timerInterval = setInterval(() => {
        time--;
        document.getElementById('timer').textContent = time;
        if (time <= 0) {
            clearInterval(timerInterval);
            new Audio('data:audio/wav;base64,...').play(); // beep
        }
    }, 1000);
}
function stopTimer() { clearInterval(timerInterval); }

// Journal
function saveJournal() {
    appData.journal = document.getElementById('journal').value;
    localStorage.setItem('fitnessApp', JSON.stringify(appData));
}

// Score de constance
function updateScore() {
    let score = 0;
    score += document.querySelectorAll('.meal-check:checked').length * 10;
    score += (parseInt(document.getElementById('eauSlider').value) / 30);
    score += document.querySelectorAll('#trackerBody input[type="checkbox"]:checked').length * 3;
    appData.score = Math.min(100, score);
    document.getElementById('score').textContent = appData.score;
}

// Photos
document.getElementById('photoAvant').addEventListener('change', handlePhoto);
document.getElementById('photoApres').addEventListener('change', handlePhoto);
function handlePhoto(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = document.createElement('img');
            img.src = e.target.result;
            img.className = 'photo';
            document.getElementById('photos').appendChild(img);
        };
        reader.readAsDataURL(file);
    }
}

// Citations motivantes
const citations = [
    "La constance bat le talent.",
    "Chaque jour compte. 💪",
    "Juin 2026 = plage ready !",
    "Tu es plus fort que tes excuses.",
    "1% mieux chaque jour = 37x mieux en un an."
];
function newCitation() {
    const random = citations[Math.floor(Math.random() * citations.length)];
    document.getElementById('citation').textContent = random;
}

// Utilitaires
function updateDate() {
    document.getElementById('date').textContent = new Date().toLocaleDateString('fr-FR', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
}

function printTracker() {
    window.print();
}

function toggleTheme() {
    document.body.classList.toggle('dark-theme');
}

function loadData() {
    const saved = localStorage.getItem('fitnessApp');
    if (saved) {
        appData = { ...appData, ...JSON.parse(saved) };
        // Restore UI
        if (appData.current) {
            document.getElementById('poidsActuel').value = appData.current.poidsActuel || '';
            // ... etc
        }
        updatePoidsChart();
    }
}

// Service Worker PWA (optionnel)
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js');
}
