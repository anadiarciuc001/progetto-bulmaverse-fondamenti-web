<?php
$servername = "localhost";
$username_db = "root";
$password_db = "";
$database = "bulmaverse_db";
$connection = new mysqli($servername, $username_db, $password_db, $database);
if ($connection->connect_error) { die("Connessione fallita: " . $connection->connect_error); }
header('Content-Type: application/json');
?>