<?php
include 'config.php';
session_start();
if (!isset($_SESSION['role']) || $_SESSION['role'] !== 'admin') {
    http_response_code(403);
    echo json_encode(['error' => 'Accesso negato']);
    exit;
}
$sql = "SELECT id, username, email, role, created_at FROM users";
$result = $connection->query($sql);
$users = [];
while($row = $result->fetch_assoc()) { $users[] = $row; }
echo json_encode($users);
?>