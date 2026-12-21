<?php
/* HAMROH AI — umumiy funksiyalar: sozlamalar, ma'lumotlar bazasi, Telegram. */
declare(strict_types=1);
date_default_timezone_set('Asia/Tashkent');

const APP_URL  = 'https://umarkhujaev.github.io/hamroh-ai/app/';
const SITE_URL = 'https://umarkhujaev.github.io/hamroh-ai/';
const ESCALATE_SEC = 120;   // qizil hodisa shu vaqtda yopilmasa — inspektorga

function data_dir(): string {
    // public_html/hamrohai/api  ->  uy papkasi/hamroh_data (veb orqali ochilmaydi)
    $d = getenv('HAMROH_DATA') ?: dirname(__DIR__, 3) . '/hamroh_data';
    if (!is_dir($d)) { @mkdir($d, 0700, true); @file_put_contents("$d/.htaccess", "Require all denied\nDeny from all\n"); }
    return $d;
}
function cfg(): array {
    $f = data_dir() . '/bot.json';
    return is_file($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : [];
}
function cfg_save(array $c): void {
    $f = data_dir() . '/bot.json';
    file_put_contents($f, json_encode($c, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
    @chmod($f, 0600);
}

function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $pdo = new PDO('sqlite:' . data_dir() . '/hamroh.sqlite');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=4000;');
    $pdo->exec("
      CREATE TABLE IF NOT EXISTS devices(id TEXT PRIMARY KEY, secret TEXT, code TEXT UNIQUE, elder TEXT, model TEXT,
        created INTEGER, last_seen INTEGER, demo INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS links(id INTEGER PRIMARY KEY AUTOINCREMENT, device_id TEXT, chat_id INTEGER, role TEXT,
        name TEXT, created INTEGER, UNIQUE(device_id, chat_id));
      CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT, device_id TEXT, type TEXT, level TEXT,
        title TEXT, created INTEGER, status TEXT DEFAULT 'open', closed INTEGER, escalated INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS steps(id INTEGER PRIMARY KEY AUTOINCREMENT, event_id INTEGER, at INTEGER, actor TEXT, text TEXT);
      CREATE TABLE IF NOT EXISTS reminders(id INTEGER PRIMARY KEY AUTOINCREMENT, device_id TEXT, chat_id INTEGER, text TEXT,
        hhmm TEXT, last_day TEXT, created INTEGER);
      CREATE TABLE IF NOT EXISTS chats(chat_id INTEGER PRIMARY KEY, name TEXT, wait TEXT, created INTEGER);
      CREATE TABLE IF NOT EXISTS hits(k TEXT PRIMARY KEY, n INTEGER, t INTEGER);
    ");
    return $pdo;
}
function q(string $sql, array $a = []): PDOStatement { $s = db()->prepare($sql); $s->execute($a); return $s; }

function rid(int $n = 16): string { return bin2hex(random_bytes($n)); }
function new_code(): string {
    do { $c = (string)random_int(100000, 999999); } while (q('SELECT 1 FROM devices WHERE code=?', [$c])->fetch());
    return $c;
}
function limit_hit(string $key, int $max, int $win): bool {   // oddiy so'rovlar cheklovi
    $now = time(); $r = q('SELECT n,t FROM hits WHERE k=?', [$key])->fetch();
    if (!$r || $now - (int)$r['t'] > $win) { q('REPLACE INTO hits(k,n,t) VALUES(?,?,?)', [$key, 1, $now]); return false; }
    if ((int)$r['n'] >= $max) return true;
    q('UPDATE hits SET n=n+1 WHERE k=?', [$key]); return false;
}

/* ---------- namunaviy ko'rsatkichlar (braslet simulyatsiyasi) ---------- */
function vitals(string $device_id): array {
    $t = time(); $s = crc32($device_id) % 97;
    $pulse = 70 + (int)round(4 * sin($t / 300 + $s)) + (int)round(2 * sin($t / 47));
    $spo2 = 96 + (int)round(sin($t / 900 + $s));
    $temp = round(36.5 + 0.2 * sin($t / 1800 + $s), 1);
    $steps = (int)(max(0, (int)date('G') - 7) * 260 + ($s * 7) % 200);
    return ['pulse' => $pulse, 'spo2' => $spo2, 'temp' => $temp, 'steps' => $steps, 'bp' => '132/84', 'at' => $t];
}

/* ---------- Telegram ---------- */
function tg(string $method, array $p = []): array {
    $c = cfg(); if (empty($c['token'])) return ['ok' => false, 'description' => 'no token'];
    static $ch = null;   // bitta ulanish qayta ishlatiladi (keep-alive) — tezroq
    if (!$ch) $ch = curl_init();
    curl_setopt_array($ch, [CURLOPT_URL => "https://api.telegram.org/bot{$c['token']}/$method", CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 15, CURLOPT_CONNECTTIMEOUT => 8, CURLOPT_IPRESOLVE => CURL_IPRESOLVE_V4, CURLOPT_TCP_KEEPALIVE => 1,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'], CURLOPT_POSTFIELDS => json_encode($p, JSON_UNESCAPED_UNICODE)]);
    $r = curl_exec($ch); $err = curl_error($ch);
    if ($r === false) return ['ok' => false, 'description' => $err];
    return json_decode($r, true) ?: ['ok' => false, 'description' => 'bad json'];
}
function send(int $chat, string $html, ?array $kb = null): array {
    $p = ['chat_id' => $chat, 'text' => $html, 'parse_mode' => 'HTML', 'disable_web_page_preview' => true];
    if ($kb) $p['reply_markup'] = ['inline_keyboard' => $kb];
    return tg('sendMessage', $p);
}
function h(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_HTML5, 'UTF-8'); }

const ROLES = ['farzand' => '👨‍👩‍👦 Farzand', 'qoshni' => '🏠 Qo‘shni', 'hamshira' => '🩺 Patronaj hamshira', 'inspektor' => '🛡 Profilaktika inspektori'];
const TYPES = [
  'fallNone' => ['r', 'Yiqilish aniqlandi, javob yo‘q'],
  'liveness' => ['r', 'Tiriklik signali yo‘qoldi: puls va harakat yo‘q'],
  'sos'      => ['r', 'SOS tugmasi bosildi'],
  'fallOk'   => ['y', 'Yiqildi, o‘zi turdi — «Yaxshiman» dedi'],
  'pressure' => ['y', 'Qon bosimi 3 kun yuqori (168/102)'],
  'meds'     => ['y', 'Dori ichilmadi (08:00, bosim dorisi)'],
  'ok'       => ['g', '«Men yaxshiman» tugmasi bosildi'],
];

function add_step(int $event_id, string $actor, string $text): void {
    q('INSERT INTO steps(event_id,at,actor,text) VALUES(?,?,?,?)', [$event_id, time(), $actor, $text]);
}
function links_of(string $device_id, array $roles = []): array {
    $rows = q('SELECT * FROM links WHERE device_id=? ORDER BY id', [$device_id])->fetchAll();
    return $roles ? array_values(array_filter($rows, fn($r) => in_array($r['role'], $roles, true))) : $rows;
}

/** Hodisa yaratish va zanjirni ishga tushirish */
function create_event(string $device_id, string $type): array {
    $d = q('SELECT * FROM devices WHERE id=?', [$device_id])->fetch();
    if (!$d || !isset(TYPES[$type])) return ['ok' => false];
    [$lv, $title] = TYPES[$type];
    q('INSERT INTO events(device_id,type,level,title,created) VALUES(?,?,?,?,?)', [$device_id, $type, $lv, $title, time()]);
    $eid = (int)db()->lastInsertId();
    $elder = h($d['elder'] ?: 'Yaqiningiz');
    add_step($eid, 'Braslet', $title);
    if ($lv === 'g') {
        foreach (links_of($device_id, ['farzand']) as $l) send((int)$l['chat_id'], "🟢 <b>$elder — hammasi joyida</b>\n«Men yaxshiman» tugmasini bosdi. " . date('H:i'));
        q("UPDATE events SET status='closed', closed=? WHERE id=?", [time(), $eid]);
        add_step($eid, 'HAMROH AI', 'Yaqinlarga yashil xabar yuborildi');
        return ['ok' => true, 'event_id' => $eid, 'sent' => count(links_of($device_id, ['farzand']))];
    }
    $v = vitals($device_id);
    $head = $lv === 'r' ? "🔴 <b>QIZIL SIGNAL · $elder</b>" : "🟡 <b>E’tibor · $elder</b>";
    $txt = "$head\n" . h($title) . "\n\n❤️ Puls: {$v['pulse']} · SpO₂ {$v['spo2']}%\n📍 Joylashuv: uyda (namuna)\n🕒 " . date('H:i:s');
    $kb = [[['text' => '✅ Qabul qildim', 'callback_data' => "ack:$eid"], ['text' => '🚗 Yo‘ldaman', 'callback_data' => "way:$eid"]],
           [['text' => '📍 Yetib keldim', 'callback_data' => "here:$eid"], ['text' => '🔒 Hodisani yopish', 'callback_data' => "close:$eid"]],
           [['text' => '📱 Ilovada ochish', 'url' => APP_URL]]];
    $targets = $lv === 'r' ? ['farzand', 'qoshni', 'hamshira'] : ['farzand', 'hamshira'];
    $n = 0;
    foreach (links_of($device_id, $targets) as $l) { $r = send((int)$l['chat_id'], $txt, $kb); if (!empty($r['ok'])) $n++; }
    add_step($eid, 'HAMROH AI', $lv === 'r' ? "AI so‘radi: «Yaxshimisiz?» — javob yo‘q. Qizil signal: $n kishiga Telegram xabar" : "Sariq signal: $n kishiga Telegram xabar");
    if ($lv === 'r') add_step($eid, '103', 'Tez yordam dispetcheriga avtomatik qo‘ng‘iroq (demo rejimida taqlid)');
    return ['ok' => true, 'event_id' => $eid, 'sent' => $n];
}

/** Qizil hodisa uzoq yopilmasa — inspektorga (kron yoki har so'rovda tekshiriladi) */
function escalate_due(): void {
    $rows = q("SELECT * FROM events WHERE status='open' AND level='r' AND escalated=0 AND created < ?", [time() - ESCALATE_SEC])->fetchAll();
    foreach ($rows as $e) {
        q('UPDATE events SET escalated=1 WHERE id=?', [$e['id']]);
        $arrived = q("SELECT 1 FROM steps WHERE event_id=? AND text LIKE '%yetib keldi%'", [$e['id']])->fetch();
        if ($arrived) continue;
        $d = q('SELECT * FROM devices WHERE id=?', [$e['device_id']])->fetch();
        $txt = "🚨 <b>Faol chaqiruv · " . h($d['elder'] ?? '') . "</b>\nHodisadan " . (int)((time() - $e['created']) / 60) . " daqiqa o‘tdi, hali hech kim yetib bormadi.\n" . h($e['title']) . "\n📍 Manzil: uyda (namuna)";
        $kb = [[['text' => '✅ Qabul qildim', 'callback_data' => "ack:{$e['id']}"], ['text' => '🚓 Yo‘ldaman', 'callback_data' => "way:{$e['id']}"]],
               [['text' => '🚪 Yetib keldim', 'callback_data' => "here:{$e['id']}"], ['text' => '📝 Dalolatnoma · yopish', 'callback_data' => "close:{$e['id']}"]]];
        $n = 0; foreach (links_of($e['device_id'], ['inspektor']) as $l) { $r = send((int)$l['chat_id'], $txt, $kb); if (!empty($r['ok'])) $n++; }
        add_step((int)$e['id'], 'HAMROH AI', "Eskalatsiya: profilaktika inspektoriga faol chaqiruv ($n)");
        foreach (links_of($e['device_id'], ['farzand']) as $l) send((int)$l['chat_id'], "🛡 Profilaktika inspektori chaqirildi · " . h($d['elder'] ?? ''));
    }
}

function due_reminders(): void {
    $now = date('H:i'); $day = date('Y-m-d');
    foreach (q('SELECT * FROM reminders WHERE hhmm<=? AND (last_day IS NULL OR last_day<>?)', [$now, $day])->fetchAll() as $r) {
        q('UPDATE reminders SET last_day=? WHERE id=?', [$day, $r['id']]);
        send((int)$r['chat_id'], "⏰ <b>Eslatma · {$r['hhmm']}</b>\n" . h($r['text']));
    }
}
