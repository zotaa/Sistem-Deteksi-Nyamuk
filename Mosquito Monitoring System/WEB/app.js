// Firebase Modular SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import { getDatabase, ref, onValue, query, limitToLast } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-database.js";

// Konfigurasi Firebase
const firebaseConfig = {
  apiKey: "xAf0rd4PU0B4ZIxe---------",
  authDomain: "------------.firebaseapp.com",
  databaseURL: "https://------default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "-------19c49",
  storageBucket: "--------19c49.appspot.com"
};

// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Ambil data terakhir dari Firebase
const latestDataRef = query(ref(db), limitToLast(1));

onValue(latestDataRef, (snapshot) => {
  const dataContainer = document.getElementById("data-container");
  dataContainer.innerHTML = ""; // Clear data lama

  snapshot.forEach((child) => {
    const data = child.val();

    // Format tampilan data
    const html = `
      <p><strong>Waktu:</strong> ${data.waktu}</p>
      <p><strong>Deteksi Nyamuk:</strong> ${data.deteksi_nyamuk}</p>
      <p><strong>Sensor Suara:</strong> ${data.sensor_suara}</p>
      <p><strong>Sensor Gas:</strong> ${data.sensor_gas}</p>
      <p><strong>Sensor Kelembapan:</strong> ${data.sensor_kelembapan}</p>
      <p><strong>Sensor Suhu:</strong> ${data.sensor_suhu}</p>
    `;

    dataContainer.innerHTML = html;
  });
});

