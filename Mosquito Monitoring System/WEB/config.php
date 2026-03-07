<?php
// config.php - File konfigurasi database
$servername = "localhost";
$username = "root"; // username default untuk XAMPP
$password = "";     // password default untuk XAMPP
$dbname = "----"; // nama database

// Membuat koneksi
$conn = new mysqli($servername, $username, $password, $dbname);

// Memeriksa koneksi
if ($conn->connect_error) {
    die("Koneksi gagal: " . $conn->connect_error);
}

?>
