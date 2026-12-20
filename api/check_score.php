<?php
header("Content-Type: application/json");
require_once(__DIR__ . "/db.php"); 

if (!$pdo) {
    die(json_encode(["error" => "Database connection not established"]));
}


$data = json_decode(file_get_contents("php://input"), true);
$user_answers = $data['answers'] ?? [];

if (empty($user_answers)) {
    die(json_encode(["error" => "No answers provided"]));
}

try {
    $stmt = $pdo->query("SELECT id, correct_answer FROM questions");
    $correct_answers = $stmt->fetchAll(PDO::FETCH_KEY_PAIR); // [id => correct_answer]
} catch (PDOException $e) {
    die(json_encode([
        "error" => "Failed to fetch correct answers",
        "details" => $e->getMessage()
    ]));
}

$score = 0;
foreach ($user_answers as $question_id => $answer) {
    
    if (isset($correct_answers[$question_id]) && trim($correct_answers[$question_id]) === trim($answer)) {
        $score++;
    }
}

echo json_encode([
    "success" => true,
    "score" => $score
]);

?>