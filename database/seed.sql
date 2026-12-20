-- Quiz content from the database export.
-- Contains questions only; no participant submissions or personal data.

SET NAMES utf8mb4;

INSERT INTO `questions`
  (`id`, `question`, `answer_a`, `answer_b`, `answer_c`, `correct_answer`)
VALUES
  (1, 'Gdzie produkowane są laboratoryjne i medyczne urządzenia LIEBHERR ?', 'W Austrii', 'W Chinach', 'W Polsce', 'A'),
  (2, 'Jak nazywa się oprogramowanie LIEBHERR do monitoringu temperatury w urządzeniach chłodniczych ?', 'Fuento', 'SmartMonitoring', 'Temperaturex', 'B'),
  (3, 'Jak długim okresem gwarancji obejęte są urządzenia profesjonalne LIEBHERR ?', '1 rok', '2 lata', '5 lat', 'C');

INSERT INTO `open_question` (`id`, `question`)
VALUES
  (1, 'Dlaczego Twoje laboratorium potrzebuje profesjonalnej zamrażarki LIEBHERR?');
