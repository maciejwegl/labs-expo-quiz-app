<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header("Content-Type: application/json");

require_once(__DIR__ . "/db.php");

if (!$pdo) {
    die(json_encode(["error" => "Database connection not established"]));
}

// Get closed questions

$stmt = $pdo->query("SELECT id, question, answer_a, answer_b, answer_c FROM questions");
$closed_questions = $stmt->fetchAll(PDO::FETCH_ASSOC);

$closed_questions = array_map(function($q) {
    return [
        "id" => $q["id"],
        "question" => $q["question"],
        "options" => [
            $q["answer_a"],
            $q["answer_b"],
            $q["answer_c"]
        ]
    ];
}, $closed_questions);

// Get open question

$stmt = $pdo->query("SELECT id, question FROM open_question LIMIT 1");
$open_question = $stmt->fetch(PDO::FETCH_ASSOC);

echo json_encode([
    "closed_questions" => $closed_questions,
    "open_question" => $open_question
]);

?>
