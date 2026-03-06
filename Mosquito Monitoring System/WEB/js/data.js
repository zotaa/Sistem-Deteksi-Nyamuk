// Inisialisasi Realtime Database
const db = firebase.database();

// Fungsi update statistik (total deteksi hari ini, suhu, kelembapan, udara, suara)
function updateStats(data) {
    const values = Object.values(data);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayCount = values.filter(d => d.timestamp >= today.getTime() && d.status === 'ada').length;
    document.getElementById('todayCount').textContent = todayCount;

    if (values.length > 0) {
        const last = values.reduce((a, b) => a.timestamp > b.timestamp ? a : b);
        document.getElementById('currentTemp').textContent = last.temperature.toFixed(1) + '°C';
        document.getElementById('currentHumidity').textContent = last.humidity.toFixed(1) + '%';
        document.getElementById('currentAir').textContent = last.co2.toFixed(0) + ' ppm';
        document.getElementById('currentSound').textContent = last.sound.toFixed(1) + ' dB';
    }
}

// Fungsi update tabel data
function updateTable(data) {
    const tbody = document.getElementById('dataTable');
    tbody.innerHTML = '';
    const sorted = Object.values(data).sort((a, b) => b.timestamp - a.timestamp);

    sorted.forEach(d => {
        const dateObj = parseCustomDateString(d.rawWaktu);
        const displayDate = dateObj ? formatDate(dateObj) : 'Invalid Date';

        const tr = document.createElement('tr');
        tr.innerHTML = `
      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${displayDate}</td>
      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${d.sound.toFixed(1)}</td>
      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${d.temperature.toFixed(1)}</td>
      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${d.humidity.toFixed(1)}</td>
      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${d.co2.toFixed(0)}</td>
      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${d.status}</td>
    `;
        tbody.appendChild(tr);
    });
}

// Fungsi mendengarkan data dari Realtime Database
function listenRealtimeData() {
    db.ref('/').limitToLast(1000).on('value', (snapshot) => {
        const rawData = snapshot.val();
        const data = {};
        if (!rawData) return;

        Object.keys(rawData).forEach((key) => {
            const d = rawData[key]['suarabesar'];
            if (d && d.sensor_suara !== undefined && d.sensor_suhu !== undefined &&
                d.sensor_kelembapan !== undefined && d.sensor_gas !== undefined &&
                d.deteksi_nyamuk !== undefined && d.waktu) {

                const parsedDate = parseCustomDateString(d.waktu);
                const waktuMs = parsedDate ? parsedDate.getTime() : 0;

                data[key] = {
                    timestamp: waktuMs,
                    rawWaktu: d.waktu, // simpan string mentah untuk ditampilkan
                    sound: parseFloat(d.sensor_suara),
                    temperature: parseFloat(d.sensor_suhu),
                    humidity: parseFloat(d.sensor_kelembapan),
                    co2: parseFloat(d.sensor_gas),
                    status: d.deteksi_nyamuk,
                    count: d.deteksi_nyamuk === "ada" ? 1 : 0,
                };
            }
        });

        updateStats(data);
        updateTable(data);
        updateMLAnalysis(data); // Pastikan fungsi ini ada
        initializeCharts(data); // charts.js
    }, (error) => {
        console.error("Error listening to Realtime Database:", error);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    listenRealtimeData();
});