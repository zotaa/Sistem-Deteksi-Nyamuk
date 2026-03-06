let trendChart = null;
let envChart = null;
let airChart = null;
let soundChart = null;

// Update chart tren deteksi nyamuk 24 jam terakhir
function updateTrendChart(data) {
    const ctx = document.getElementById('trendChart');
    if (!ctx) return;

    if (trendChart) trendChart.destroy();

    const now = Date.now();
    const yesterday = now - 24 * 60 * 60 * 1000;

    const hourlyData = {};
    Object.values(data).forEach(d => {
        if (d.timestamp >= yesterday) {
            const hour = new Date(d.timestamp).getHours();
            hourlyData[hour] = (hourlyData[hour] || 0) + (d.status === 'ada' ? 1 : 0);
        }
    });

    const hours = [...Array(24).keys()];
    const counts = hours.map(h => hourlyData[h] || 0);

    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: hours.map(h => `${h}:00`),
            datasets: [{
                label: 'Deteksi Nyamuk',
                data: counts,
                borderColor: 'rgb(75, 85, 99)',
                backgroundColor: 'rgba(75, 85, 99, 0.1)',
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 14, weight: 'bold' },
                    bodyFont: { size: 13 }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { display: true, color: 'rgba(0, 0, 0, 0.05)' }
                },
                x: { grid: { display: false } }
            }
        }
    });
}

// Update chart suhu & kelembapan
function updateEnvChart(data) {
    const ctx = document.getElementById('envChart');
    if (!ctx) return;

    if (envChart) envChart.destroy();

    const now = Date.now();
    const yesterday = now - 24 * 60 * 60 * 1000;

    const hourlyTemp = {};
    const hourlyHumidity = {};

    Object.values(data).forEach(d => {
        if (d.timestamp >= yesterday) {
            const hour = new Date(d.timestamp).getHours();
            if (!hourlyTemp[hour]) {
                hourlyTemp[hour] = [];
                hourlyHumidity[hour] = [];
            }
            hourlyTemp[hour].push(d.temperature);
            hourlyHumidity[hour].push(d.humidity);
        }
    });

    const hours = [...Array(24).keys()];
    const temps = hours.map(h => {
        const vals = hourlyTemp[h] || [];
        return vals.length ? vals.reduce((a, b) => a + b) / vals.length : null;
    });
    const humidities = hours.map(h => {
        const vals = hourlyHumidity[h] || [];
        return vals.length ? vals.reduce((a, b) => a + b) / vals.length : null;
    });

    envChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: hours.map(h => `${h}:00`),
            datasets: [{
                    label: 'Suhu (°C)',
                    data: temps,
                    borderColor: 'rgb(239, 68, 68)',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.3,
                    yAxisID: 'y-temp',
                    spanGaps: true // ✅ Tambahkan ini
                },
                {
                    label: 'Kelembapan (%)',
                    data: humidities,
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.3,
                    yAxisID: 'y-humidity',
                    spanGaps: true // ✅ Tambahkan ini
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { position: 'top' },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12
                }
            },
            scales: {
                'y-temp': {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: { display: true, text: 'Suhu (°C)' }
                },
                'y-humidity': {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: { display: true, text: 'Kelembapan (%)' },
                    grid: { display: false }
                }
            }
        }
    });
}

// Update chart kualitas udara (CO2)
function updateAirChart(data) {
    const ctx = document.getElementById('airChart');
    if (!ctx) return;

    if (airChart) airChart.destroy();

    const now = Date.now();
    const yesterday = now - 24 * 60 * 60 * 1000;

    const hourlyCO2 = {};

    Object.values(data).forEach(d => {
        if (d.timestamp >= yesterday) {
            const hour = new Date(d.timestamp).getHours();
            if (!hourlyCO2[hour]) hourlyCO2[hour] = [];
            hourlyCO2[hour].push(d.co2);
        }
    });

    const hours = [...Array(24).keys()];
    const co2Levels = hours.map(h => {
        const vals = hourlyCO2[h] || [];
        return vals.length ? vals.reduce((a, b) => a + b) / vals.length : null;
    });

    airChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: hours.map(h => `${h}:00`),
            datasets: [{
                label: 'CO₂ (ppm)',
                data: co2Levels,
                borderColor: 'rgb(16, 185, 129)',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: ctx => `${Math.round(ctx.parsed.y)} ppm`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'CO₂ (ppm)' }
                }
            }
        }
    });
}

// Update chart level suara
function updateSoundChart(data) {
    const ctx = document.getElementById('soundChart');
    if (!ctx) return;

    if (soundChart) soundChart.destroy();

    const now = Date.now();
    const yesterday = now - 24 * 60 * 60 * 1000;

    const hourlySound = {};

    Object.values(data).forEach(d => {
        if (d.timestamp >= yesterday) {
            const hour = new Date(d.timestamp).getHours();
            if (!hourlySound[hour]) hourlySound[hour] = [];
            hourlySound[hour].push(d.sound);
        }
    });

    const hours = [...Array(24).keys()];
    const soundLevels = hours.map(h => {
        const vals = hourlySound[h] || [];
        return vals.length ? vals.reduce((a, b) => a + b) / vals.length : null;
    });

    soundChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: hours.map(h => `${h}:00`),
            datasets: [{
                label: 'Level Suara (dB)',
                data: soundLevels,
                borderColor: 'rgb(234, 179, 8)',
                backgroundColor: 'rgba(234, 179, 8, 0.1)',
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: ctx => `${ctx.parsed.y.toFixed(1)} dB`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Level Suara (dB)' }
                }
            }
        }
    });
}

// Fungsi inisialisasi semua chart
function initializeCharts(data) {
    updateTrendChart(data);
    updateEnvChart(data);
    updateAirChart(data);
    updateSoundChart(data);
}