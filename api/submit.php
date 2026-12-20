<?php

ini_set('display_errors', 1);
error_reporting(E_ALL);

header("Content-Type: application/json");

require_once(__DIR__ . "/db.php");

if (!$pdo) {
    die(json_encode(["error" => "Database connection not established"]));
}

// Pobranie danych z POST
$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    die(json_encode(["error" => "No data received"]));
}

$user_answers = $data['answers'] ?? [];
$open_answer = $data['open_question'] ?? '';
$contact = $data['contact'] ?? [];

// Pobranie poprawnych odpowiedzi z bazy
try {
    $stmt = $pdo->query("SELECT id, correct_answer FROM questions");
    $correct_answers = $stmt->fetchAll(PDO::FETCH_KEY_PAIR); // [id => correct_answer]
} catch (PDOException $e) {
    die(json_encode(["error" => "Failed to fetch correct answers", "details" => $e->getMessage()]));
}

// Obliczenie wyniku
$score = 0;
foreach ($user_answers as $question_id => $answer) {
    if (isset($correct_answers[$question_id]) && $correct_answers[$question_id] === $answer) {
        $score++;
    }
}

// Zapis do tabeli submissions
try {
    $stmt = $pdo->prepare("
        INSERT INTO submissions
        (first_name, last_name, email, phone, gdpr, answers, open_answer, score)
        VALUES (:first_name, :last_name, :email, :phone, :gdpr, :answers, :open_answer, :score)
    ");

    $success = $stmt->execute([
        ':first_name'   => $contact['firstName'] ?? '',
        ':last_name'    => $contact['lastName'] ?? '',
        ':email'        => $contact['email'] ?? '',
        ':phone'        => $contact['phone'] ?? '',
        ':gdpr'         => $contact['gdpr'] ?? 0,
        ':answers'      => json_encode($user_answers),
        ':open_answer'  => $open_answer,
        ':score'        => $score,
    ]);

    if (!$success) {
        // Jeśli INSERT się nie powiódł
        $errorInfo = $stmt->errorInfo();
        die(json_encode([
            "error" => "Failed to save submission",
            "details" => $errorInfo
        ]));
    }

} catch (PDOException $e) {
    die(json_encode(["error" => "Database error during submission", "details" => $e->getMessage()]));
}

// Zwrócenie wyniku quizu
echo json_encode([
    'success' => true,
    'score' => $score
]);



?>