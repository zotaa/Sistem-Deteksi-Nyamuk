<?php
// Disable error display and log errors instead
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/error_log.txt'); // Log errors to error_log.txt in current directory
error_reporting(E_ALL);

header('Content-Type: application/json');
include 'config.php';

// Debug: Log current database and table columns
$dbNameResult = $conn->query("SELECT DATABASE() as dbname");
if ($dbNameResult) {
    $row = $dbNameResult->fetch_assoc();
    error_log("Connected to database: " . $row['dbname']);
} else {
    error_log("Failed to get database name: " . $conn->error);
}

$columnsResult = $conn->query("SHOW COLUMNS FROM datasetnyamuk");
if ($columnsResult) {
    $columns = [];
    while ($col = $columnsResult->fetch_assoc()) {
        $columns[] = $col['Field'];
    }
    error_log("Columns in datasetnyamuk: " . implode(", ", $columns));
} else {
    error_log("Failed to get columns from datasetnyamuk: " . $conn->error);
}

$date = isset($_GET['date']) ? $_GET['date'] : null;

if ($date) {
    // Filter data by date (assuming timestamp column is datetime)
    $start = $date . " 00:00:00";
    $end = $date . " 23:59:59";
    $sql = "SELECT * FROM datasetnyamuk WHERE `timestamp` BETWEEN '$start' AND '$end' ORDER BY `timestamp` DESC";
} else {
    $sql = "SELECT * FROM datasetnyamuk ORDER BY `timestamp` DESC";
}

$result = $conn->query($sql);

if (!$result) {
    error_log("Database query error: " . $conn->error);
    echo json_encode(['error' => $conn->error]);
    exit;
}

$data = [];

if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $data[] = [
            'timestamp' => strtotime($row['timestamp']) * 1000, // untuk JavaScript (dalam ms)
            'count' => (int)$row['jumlah'],
            'temperature' => (float)$row['suhu'],
            'humidity' => (float)$row['kelembapan'],
            'co2' => (int)$row['co2'],
            'status' => $row['status']
        ];
    }
}

echo json_encode($data);
?>
