<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

require dirname(__DIR__, 4) . '/private/private_quiz/config_admin.php';

$sql = "
SELECT id, first_name, last_name, email, phone, open_answer, score, created_at
FROM submissions
WHERE score = 3
  AND open_answer IS NOT NULL
  AND LENGTH(TRIM(open_answer)) > 0
ORDER BY created_at DESC
";
$result = $conn->query($sql);
if (!$result) {
    die("Błąd w zapytaniu SQL: " . $conn->error);
}
?>

<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="UTF-8">
<title>Panel konkursowy</title>
<link rel="stylesheet" href="admin_style.css">
</head>
<body>

<h1>Zakwalifikowane zgłoszenia</h1>

<div class="table-scroll">
<table>
    <thead>
        <tr>
            <th>ID</th>
            <th>Imię</th>
            <th>Nazwisko</th>
            <th>Email</th>
            <th>Telefon</th>
            <th>Odpowiedź</th>
            <th>Data</th>
        </tr>
    </thead>
    <tbody>
        <?php if ($result->num_rows > 0): ?>
            <?php while($row = $result->fetch_assoc()): ?>
                <tr>
                    <td><?= $row['id'] ?></td>
                    <td><?= htmlspecialchars($row['first_name']) ?></td>
                    <td><?= htmlspecialchars($row['last_name']) ?></td>
                    <td><?= htmlspecialchars($row['email']) ?></td>
                    <td><?= htmlspecialchars($row['phone']) ?></td>
                    <td><?= nl2br(htmlspecialchars($row['open_answer'])) ?></td>
                    <td><?= $row['created_at'] ?></td>
                </tr>
            <?php endwhile; ?>
        <?php else: ?>
            <tr><td colspan="7">Brak wyników.</td></tr>
        <?php endif; ?>
    </tbody>
</table>
</div>

</body>
</html>