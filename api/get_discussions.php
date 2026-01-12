<?php
include 'config.php';
$sql = "SELECT d.id, d.title, u.username AS author, DATE_FORMAT(d.created_at, '%d/%m/%Y') AS date, d.replies, d.views 
        FROM discussions d JOIN users u ON d.author_id = u.id ORDER BY d.created_at DESC";
$result = $connection->query($sql);
$discussions = [];
while($row = $result->fetch_assoc()) {
    $colors = ['#D4A59A', '#4F3A65', '#e0b8af', '#8C5DAE', '#a095c3'];
    $row['avatarColor'] = $colors[ $row['id'] % count($colors) ];
    $discussions[] = $row;
}
echo json_encode($discussions);
?>