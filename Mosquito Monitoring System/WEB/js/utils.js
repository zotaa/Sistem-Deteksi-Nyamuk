// Format tanggal dan waktu ke lokal Indonesia, contoh: "2 Juni 2025, 15.16"
function formatDate(date) {
    if (!(date instanceof Date) || isNaN(date.getTime())) return 'Invalid Date';
    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short'
    }).format(date);
}

// Parsing format dari Firebase Realtime Database:
// Contoh input: "June 02, 2025 at 03:16:06 PM UTC+7"
function parseCustomDateString(waktuStr) {
    if (typeof waktuStr !== 'string') return null;
    try {
        // Hapus "at" dan "UTC+X" agar bisa diparse
        const cleaned = waktuStr.replace(' at ', ' ').replace(/ UTC[+-]\d+/, '');
        const parsed = new Date(cleaned);
        return isNaN(parsed.getTime()) ? null : parsed;
    } catch {
        return null;
    }
}

// Fungsi hitung prediksi probabilitas kehadiran nyamuk
function calculateMLPrediction(temp, humidity, co2, hour, detectionRate = 0) {
    let tempFactor = (temp >= 25 && temp <= 30) ? 0.25 :
        (temp >= 20 && temp < 25 || (temp > 30 && temp <= 35)) ? 0.15 : 0.05;

    let humidityFactor = (humidity >= 70 && humidity <= 85) ? 0.25 :
        (humidity > 85) ? 0.2 :
        (humidity >= 60 && humidity < 70) ? 0.15 : 0.05;

    let airFactor = (co2 >= 500) ? 0.2 :
        (co2 >= 300) ? 0.15 : 0.05;

    let timeFactor = ((hour >= 17 && hour <= 20) || (hour >= 4 && hour <= 7)) ? 0.15 :
        (hour >= 21 || hour <= 3) ? 0.1 : 0.05;

    let detectionFactor = detectionRate * 0.15;

    let probability = tempFactor + humidityFactor + airFactor + timeFactor + detectionFactor;
    probability = Math.min(probability, 1); // Batas maksimum 100%

    return {
        probability,
        factors: {
            tempFactor,
            humidityFactor,
            airFactor,
            timeFactor,
            detectionFactor
        }
    };
}