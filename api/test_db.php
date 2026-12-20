<?php


require_once(__DIR__ . "/db.php");

try {
    $stmt = $pdo->query("SELECT 1");
    echo "Połączenie z bazą działa!";
} catch(PDOException $e) {
    echo "Błąd połączenia: " . $e->getMessage();
}

?>