<?php
declare(strict_types=1);
date_default_timezone_set('Europe/Moscow');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

// ====== НАСТРОЙКИ ======
const ADMIN_PASSWORD = '1221';   // пароль мастера для admin.html
const SLOTS = ['10:00','11:00','12:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00'];
const SERVICES = ['Д/У','Коррекция','Окрашивание','Д/У 1.0','Д/У 2.0','Комплекс','Архитектура','Удаление усиков','Уход'];
const MAX_ACTIVE_PER_CLIENT = 3;
const MAX_DAYS_AHEAD = 120;
// =======================

function out(array $d, int $code = 200): void {
    http_response_code($code);
    echo json_encode($d, JSON_UNESCAPED_UNICODE);
    exit;
}
function fail(string $msg, int $code = 400): void { out(['error' => $msg], $code); }
function validDate(string $d): bool {
    $x = DateTime::createFromFormat('Y-m-d', $d);
    return $x && $x->format('Y-m-d') === $d;
}
function isPast(string $date, string $time): bool {
    return strtotime("$date $time:00") <= time();
}

$dir = __DIR__ . '/data';
if (!is_dir($dir)) {
    mkdir($dir, 0755, true);
    file_put_contents($dir . '/.htaccess',
        "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
}
$db = new PDO('sqlite:' . $dir . '/bookings.sqlite');
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$db->exec("CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL, time TEXT NOT NULL,
    service TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL,
    token_hash TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL)");
$db->exec("CREATE UNIQUE INDEX IF NOT EXISTS uq_active ON bookings(date, time) WHERE status='active'");
$db->exec("CREATE TABLE IF NOT EXISTS blocks (
    date TEXT NOT NULL, time TEXT NOT NULL, PRIMARY KEY (date, time))"); // time='*' — весь день

$action = $_GET['action'] ?? '';
$in = json_decode(file_get_contents('php://input') ?: '[]', true) ?: [];

function requireAdmin(): void {
    $pass = $_SERVER['HTTP_X_ADMIN_PASSWORD'] ?? '';
    if (!hash_equals(ADMIN_PASSWORD, $pass)) fail('Неверный пароль', 401);
}

switch ($action) {

    // Занятые часы на дату (без личных данных)
    case 'busy': {
        $date = (string)($_GET['date'] ?? '');
        if (!validDate($date)) fail('Неверная дата');
        $st = $db->prepare("SELECT time FROM bookings WHERE date=? AND status='active'");
        $st->execute([$date]);
        $busy = $st->fetchAll(PDO::FETCH_COLUMN);
        $st = $db->prepare("SELECT time FROM blocks WHERE date=?");
        $st->execute([$date]);
        foreach ($st->fetchAll(PDO::FETCH_COLUMN) as $t) {
            if ($t === '*') { $busy = SLOTS; break; }
            $busy[] = $t;
        }
        out(['busy' => array_values(array_unique($busy))]);
    }

    // Создание записи
    case 'book': {
        $date = (string)($in['date'] ?? '');
        $time = (string)($in['time'] ?? '');
        $service = (string)($in['service'] ?? '');
        $name = trim((string)($in['name'] ?? ''));
        $phone = preg_replace('/\D+/', '', (string)($in['phone'] ?? ''));
        $token = (string)($in['token'] ?? '');

        if (!validDate($date) || !in_array($time, SLOTS, true)) fail('Выберите дату и время');
        if (!in_array($service, SERVICES, true)) fail('Выберите услугу');
        if (mb_strlen($name) < 2 || mb_strlen($name) > 60) fail('Введите имя');
        if (strlen($phone) < 10 || strlen($phone) > 11) fail('Введите корректный телефон');
        if (isPast($date, $time)) fail('Это время уже прошло');
        if (strtotime($date) > strtotime('+' . MAX_DAYS_AHEAD . ' days')) fail('Слишком далёкая дата');

        $st = $db->prepare("SELECT 1 FROM blocks WHERE date=? AND (time=? OR time='*')");
        $st->execute([$date, $time]);
        if ($st->fetch()) fail('Это время недоступно', 409);

        if (!preg_match('/^[a-f0-9]{32}$/', $token)) $token = bin2hex(random_bytes(16));
        $hash = hash('sha256', $token);

        $st = $db->prepare("SELECT COUNT(*) FROM bookings WHERE status='active' AND date>=? AND (token_hash=? OR phone=?)");
        $st->execute([date('Y-m-d'), $hash, $phone]);
        if ((int)$st->fetchColumn() >= MAX_ACTIVE_PER_CLIENT)
            fail('Слишком много активных записей. Отмените лишнюю или напишите мастеру.', 429);

        try {
            $st = $db->prepare("INSERT INTO bookings (date,time,service,name,phone,token_hash,created_at) VALUES (?,?,?,?,?,?,?)");
            $st->execute([$date, $time, $service, $name, $phone, $hash, date('c')]);
        } catch (PDOException $e) {
            fail('Это время только что заняли. Выберите другое.', 409);
        }
        out(['ok' => true, 'token' => $token, 'id' => (int)$db->lastInsertId()]);
    }

    // Мои записи (по токену этого устройства)
    case 'my': {
        $token = (string)($_GET['token'] ?? '');
        if (!preg_match('/^[a-f0-9]{32}$/', $token)) out(['bookings' => []]);
        $st = $db->prepare("SELECT id,date,time,service FROM bookings
            WHERE token_hash=? AND status='active' AND date>=? ORDER BY date,time");
        $st->execute([hash('sha256', $token), date('Y-m-d')]);
        out(['bookings' => $st->fetchAll()]);
    }

    // Отмена клиентом
    case 'cancel': {
        $id = (int)($in['id'] ?? 0);
        $token = (string)($in['token'] ?? '');
        $st = $db->prepare("UPDATE bookings SET status='cancelled' WHERE id=? AND token_hash=? AND status='active'");
        $st->execute([$id, hash('sha256', $token)]);
        out(['ok' => $st->rowCount() > 0]);
    }

    // ===== Для мастера =====
    case 'admin_list': {
        requireAdmin();
        $st = $db->prepare("SELECT id,date,time,service,name,phone FROM bookings
            WHERE status='active' AND date>=? ORDER BY date,time");
        $st->execute([date('Y-m-d', strtotime('-1 day'))]);
        $b = $db->query("SELECT date,time FROM blocks ORDER BY date,time")->fetchAll();
        out(['bookings' => $st->fetchAll(), 'blocks' => $b]);
    }
    case 'admin_cancel': {
        requireAdmin();
        $st = $db->prepare("UPDATE bookings SET status='cancelled' WHERE id=?");
        $st->execute([(int)($in['id'] ?? 0)]);
        out(['ok' => true]);
    }
    case 'admin_block': {
        requireAdmin();
        $date = (string)($in['date'] ?? ''); $time = (string)($in['time'] ?? '*');
        if (!validDate($date) || ($time !== '*' && !in_array($time, SLOTS, true))) fail('Неверные данные');
        $db->prepare("INSERT OR IGNORE INTO blocks (date,time) VALUES (?,?)")->execute([$date, $time]);
        out(['ok' => true]);
    }
    case 'admin_unblock': {
        requireAdmin();
        $db->prepare("DELETE FROM blocks WHERE date=? AND time=?")
           ->execute([(string)($in['date'] ?? ''), (string)($in['time'] ?? '')]);
        out(['ok' => true]);
    }

    default: fail('Неизвестное действие', 404);
}
