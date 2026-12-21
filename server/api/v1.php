<?php
/* HAMROH AI — ilova va sayt uchun API (JSON). Manzil: /hamrohai/api/v1.php?a=... */
declare(strict_types=1);
require __DIR__ . '/lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }

function out(array $a, int $code = 200): never { http_response_code($code); echo json_encode($a, JSON_UNESCAPED_UNICODE); exit; }
$in = json_decode((string)file_get_contents('php://input'), true) ?: [];
$p = fn(string $k, $def = null) => $in[$k] ?? $_GET[$k] ?? $_POST[$k] ?? $def;
$ip = $_SERVER['REMOTE_ADDR'] ?? '0';

function auth_device(callable $p): array {
    $d = q('SELECT * FROM devices WHERE id=?', [(string)$p('device_id', '')])->fetch();
    if (!$d || !hash_equals((string)$d['secret'], (string)$p('secret', ''))) out(['ok' => false, 'error' => 'auth'], 403);
    q('UPDATE devices SET last_seen=? WHERE id=?', [time(), $d['id']]);
    return $d;
}

try {
    escalate_due(); due_reminders();
    $a = (string)$p('a', 'ping');
    switch ($a) {
    case 'ping':
        $c = cfg();
        out(['ok' => true, 'time' => time(), 'bot' => $c['username'] ?? null, 'version' => '1.0']);

    case 'stats':
        $day = strtotime('today');
        out(['ok' => true,
             'devices' => (int)q('SELECT COUNT(*) c FROM devices')->fetch()['c'],
             'links' => (int)q('SELECT COUNT(*) c FROM links')->fetch()['c'],
             'events_today' => (int)q('SELECT COUNT(*) c FROM events WHERE created>=?', [$day])->fetch()['c'],
             'open' => (int)q("SELECT COUNT(*) c FROM events WHERE status='open'")->fetch()['c'],
             'bot' => cfg()['username'] ?? null]);

    case 'register':
        if (limit_hit("reg:$ip", 20, 3600)) out(['ok' => false, 'error' => 'limit'], 429);
        $id = rid(8); $sec = rid(16); $code = new_code();
        $elder = mb_substr(trim((string)$p('elder', 'Karim ota')), 0, 40) ?: 'Karim ota';
        $model = mb_substr(trim((string)$p('model', 'Titan')), 0, 20);
        q('INSERT INTO devices(id,secret,code,elder,model,created,last_seen) VALUES(?,?,?,?,?,?,?)', [$id, $sec, $code, $elder, $model, time(), time()]);
        out(['ok' => true, 'device_id' => $id, 'secret' => $sec, 'code' => $code, 'bot' => cfg()['username'] ?? null]);

    case 'device':
        $d = auth_device($p);
        $links = array_map(fn($l) => ['role' => $l['role'], 'name' => $l['name']], links_of($d['id']));
        $ev = q('SELECT id,type,level,title,created,status FROM events WHERE device_id=? ORDER BY id DESC LIMIT 5', [$d['id']])->fetchAll();
        out(['ok' => true, 'code' => $d['code'], 'elder' => $d['elder'], 'links' => $links, 'vitals' => vitals($d['id']), 'events' => $ev, 'bot' => cfg()['username'] ?? null]);

    case 'event':
        $d = auth_device($p);
        if (limit_hit('ev:' . $d['id'], 30, 600)) out(['ok' => false, 'error' => 'limit'], 429);
        out(create_event($d['id'], (string)$p('type', 'sos')));

    case 'steps':
        $d = auth_device($p);
        $e = q('SELECT * FROM events WHERE id=? AND device_id=?', [(int)$p('event_id', 0), $d['id']])->fetch();
        if (!$e) out(['ok' => false, 'error' => 'not found'], 404);
        $st = q('SELECT at,actor,text FROM steps WHERE event_id=? ORDER BY id', [$e['id']])->fetchAll();
        out(['ok' => true, 'status' => $e['status'], 'created' => (int)$e['created'], 'steps' => $st]);

    case 'close':
        $d = auth_device($p);
        $eid = (int)$p('event_id', 0);
        q("UPDATE events SET status='closed', closed=? WHERE id=? AND device_id=?", [time(), $eid, $d['id']]);
        add_step($eid, 'Ilova', 'Hodisa ilovadan yopildi');
        out(['ok' => true]);

    default:
        out(['ok' => false, 'error' => 'unknown action'], 400);
    }
} catch (Throwable $e) {
    error_log('hamroh api: ' . $e->getMessage());
    out(['ok' => false, 'error' => 'server'], 500);
}
