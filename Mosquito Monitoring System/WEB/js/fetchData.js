// Fungsi untuk mengambil data dari server
async function fetchDataFromServer() {
  try {
    const response = await fetch("getData.php");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching data:", error);
    return [];
  }
}

// Fungsi untuk menampilkan data
async function displayData() {
  const data = await fetchDataFromServer();
  const dataContainer = document.getElementById("data-container");

  if (data.length > 0) {
    const list = document.createElement("ul");
    data.forEach((item) => {
      const listItem = document.createElement("li");
      listItem.textContent = item;
      list.appendChild(listItem);
    });
    dataContainer.appendChild(list);
  } else {
    dataContainer.innerHTML = "<p>Tidak ada data yang ditemukan</p>";
  }
}

// Panggil fungsi saat halaman dimuat
document.addEventListener("DOMContentLoaded", displayData);
