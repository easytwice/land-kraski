<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function reply(int $status, string $message, bool $ok = false): never {
    http_response_code($status);
    echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') reply(405, 'Метод не поддерживается.');
if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') reply(415, 'Неверный формат заявки.');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== explode(':', $host)[0]) reply(403, 'Запрос с другого сайта отклонён.');

$raw = file_get_contents('php://input', false, null, 0, 4097);
if ($raw === false || strlen($raw) > 4096) reply(413, 'Заявка слишком большая.');
$data = json_decode($raw, true);
if (!is_array($data)) reply(400, 'Не удалось прочитать заявку.');
if (!empty($data['website'])) reply(200, 'Заявка принята.', true);
if (!is_string($data['name'] ?? null) || !is_string($data['phone'] ?? null) || !is_string($data['product'] ?? null)) {
    reply(400, 'Проверьте имя, телефон и выбранный цвет.');
}
if (($data['consent'] ?? null) !== true) reply(400, 'Подтвердите согласие на обработку персональных данных.');

$name = trim($data['name']);
$phone = trim($data['phone']);
$product = $data['product'];
$products = [
    'nutec' => ['title' => 'NUtec Topaz T10-GF', 'colors' => ['cyan', 'magenta', 'yellow', 'black', 'light-cyan', 'light-magenta']],
    'triangle' => ['title' => 'Triangle MSR', 'colors' => ['cyan', 'magenta', 'yellow', 'black', 'light-cyan', 'light-magenta']],
    'jetora' => ['title' => 'ECO Star ECO Alpha', 'colors' => ['cyan', 'magenta', 'yellow', 'black']],
];
$parts = explode(':', $product);
$line = $parts[0] ?? '';
$color = $parts[1] ?? '';
if (count($parts) !== 2 || !isset($products[$line]) || !in_array($color, $products[$line]['colors'], true)
    || mb_strlen($name) < 2 || mb_strlen($name) > 80
    || !preg_match('/^[+\d][\d\s()+-]{8,29}$/u', $phone)
    || !is_int($data['quantity'] ?? null) || $data['quantity'] < 1 || $data['quantity'] > 99) {
    reply(400, 'Проверьте имя, телефон и выбранный цвет.');
}

$rateFile = sys_get_temp_dir() . '/ink-leads-' . hash('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown')) . '.json';
$handle = @fopen($rateFile, 'c+');
if ($handle !== false && flock($handle, LOCK_EX)) {
    $existing = stream_get_contents($handle);
    $times = json_decode($existing ?: '[]', true);
    if (!is_array($times)) $times = [];
    $times = array_values(array_filter($times, fn($time) => is_int($time) && time() - $time < 600));
    if (count($times) >= 5) {
        flock($handle, LOCK_UN);
        fclose($handle);
        reply(429, 'Слишком много заявок. Попробуйте позже или позвоните нам.');
    }
    $times[] = time();
    rewind($handle);
    ftruncate($handle, 0);
    fwrite($handle, json_encode($times));
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
}

$recipient = getenv('LEAD_TO_EMAIL') ?: 'info@tehno-print.com';
$body = "Новая заявка с сайта\n\nТовар: {$products[$line]['title']}, {$color}\nКоличество: {$data['quantity']} шт.\nИмя: {$name}\nТелефон: {$phone}\nСогласие на обработку персональных данных: да\nПолитика: /privacy/\nВремя: " . gmdate('c') . "\n";
$sent = mail($recipient, 'New ink lead', $body, ['Content-Type' => 'text/plain; charset=UTF-8']);
if (!$sent) {
    error_log('Ink lead mail failed');
    reply(502, 'Не удалось отправить заявку. Позвоните нам: +7 (931) 111-29-67.');
}
reply(200, 'Заявка отправлена.', true);
