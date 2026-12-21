<?php
/* HAMROH AI — Telegram bot (webhook). Telegram shu manzilga POST yuboradi. */
declare(strict_types=1);
require __DIR__ . '/lib.php';

$c = cfg();
if (empty($c['token']) || !hash_equals((string)($c['secret'] ?? ''), (string)($_SERVER['HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN'] ?? ''))) {
    http_response_code(403); exit('forbidden');
}
$u = json_decode((string)file_get_contents('php://input'), true) ?: [];
http_response_code(200); header('Content-Type: application/json');
// Telegram'ga darhol javob beramiz, ishni keyin bajaramiz (qayta yuborishlar bo'lmasin)
echo '{}'; ignore_user_abort(true);
if (function_exists('litespeed_finish_request')) litespeed_finish_request();
elseif (function_exists('fastcgi_finish_request')) fastcgi_finish_request();
else { header('Content-Length: 2'); header('Connection: close'); @ob_end_flush(); flush(); }

try {
    escalate_due(); due_reminders();
    if (isset($u['callback_query'])) on_callback($u['callback_query']);
    elseif (isset($u['message'])) on_message($u['message']);
} catch (Throwable $e) { error_log('hamroh bot: ' . $e->getMessage()); }

/* ------------------------------------------------------------------ */
function main_kb(): array {
    return [[['text' => '🧪 Demo: SOS signalini sinash', 'callback_data' => 'demo']],
            [['text' => '❤️ Holat', 'callback_data' => 'holat'], ['text' => '🔗 Ulanish', 'callback_data' => 'howlink']],
            [['text' => '📱 Ilova', 'url' => APP_URL], ['text' => '🌐 Sayt', 'url' => SITE_URL]]];
}
function role_kb(string $code): array {
    $rows = []; foreach (ROLES as $k => $v) $rows[] = [['text' => $v, 'callback_data' => "role:$k:$code"]];
    return $rows;
}
function my_links(int $chat): array {
    return q('SELECT l.*, d.elder, d.code FROM links l JOIN devices d ON d.id=l.device_id WHERE l.chat_id=? ORDER BY l.id DESC', [$chat])->fetchAll();
}
function welcome(int $chat, string $name): void {
    send($chat, "Assalomu alaykum, <b>" . h($name) . "</b>! 👋\n\n<b>HAMROH AI</b> — yolg‘iz keksalar uchun aqlli braslet va yordam zanjiri.\n\n"
      . "• Yaqiningizning brasleti xavf sezsa (yiqilish, puls yo‘qolishi, SOS), shu bot orqali <b>soniyalar ichida</b> xabar olasiz.\n"
      . "• «Qabul qildim», «Yo‘ldaman», «Yetib keldim» tugmalari ilovadagi hodisa jurnaliga darhol tushadi.\n\n"
      . "🔗 <b>Ulanish:</b> ilovadagi «Telegram bot» kartasidagi 6 xonali kodni shu yerga yuboring.\n"
      . "🧪 Ilovasiz sinab ko‘rish uchun — «Demo» tugmasi.", main_kb());
}
function link_device(int $chat, string $code, string $name): void {
    $d = q('SELECT * FROM devices WHERE code=?', [$code])->fetch();
    if (!$d) { send($chat, "❌ <b>$code</b> kodi topilmadi. Ilovadagi «Telegram bot» kartasidagi kodni tekshiring."); return; }
    send($chat, "✅ Kod to‘g‘ri: <b>" . h($d['elder']) . "</b> (" . h($d['model']) . " brasleti).\n\nSiz kimsiz? Rolni tanlang — xabarlar shunga qarab keladi:", role_kb($code));
}

function on_message(array $m): void {
    $chat = (int)$m['chat']['id']; $name = trim(($m['from']['first_name'] ?? '') . ' ' . ($m['from']['last_name'] ?? '')) ?: 'Foydalanuvchi';
    $t = trim((string)($m['text'] ?? ''));
    if (limit_hit("chat:$chat", 40, 60)) return;
    q('INSERT OR IGNORE INTO chats(chat_id,name,created) VALUES(?,?,?)', [$chat, $name, time()]);

    if (preg_match('~^/start(?:\s+(\d{6}))?~', $t, $mm)) { if (!empty($mm[1])) link_device($chat, $mm[1], $name); else welcome($chat, $name); return; }
    if (preg_match('~^\d{6}$~', $t)) { link_device($chat, $t, $name); return; }
    if (preg_match('~^/(holat|status)~', $t)) { show_status($chat); return; }
    if (preg_match('~^/demo~', $t)) { run_demo($chat, $name); return; }
    if (preg_match('~^/(eslatma|reminder)\s*(.*)$~su', $t, $mm)) { add_reminder($chat, trim($mm[2])); return; }
    if (preg_match('~^/(yordam|help)~', $t)) { help($chat); return; }
    if (preg_match('~^/(chiqish|stop)~', $t)) { q('DELETE FROM links WHERE chat_id=?', [$chat]); send($chat, "Siz barcha brasletlardan uzildingiz. Qayta ulanish uchun kodni yuboring."); return; }
    // matnda vaqt bo'lsa — eslatma sifatida taklif
    if (preg_match('~(\d{1,2})[:.](\d{2})~', $t)) { add_reminder($chat, $t); return; }
    send($chat, "Tushunmadim 🙂 Quyidagilardan birini tanlang yoki /yordam yozing.", main_kb());
}

function help(int $chat): void {
    send($chat, "<b>Buyruqlar</b>\n/start — boshlash\n/holat — yaqiningiz ko‘rsatkichlari\n/demo — SOS signalini sinab ko‘rish\n/eslatma 08:00 bosim dorisi — kundalik eslatma\n/chiqish — brasletdan uzilish\n\n6 xonali kod yuborsangiz — braslet ulanadi.", main_kb());
}

function show_status(int $chat): void {
    $ls = my_links($chat);
    if (!$ls) { send($chat, "Hali hech qaysi braslet ulanmagan. Ilovadagi 6 xonali kodni yuboring yoki /demo ni bosing.", main_kb()); return; }
    foreach ($ls as $l) {
        $v = vitals($l['device_id']);
        $open = q("SELECT COUNT(*) c FROM events WHERE device_id=? AND status='open'", [$l['device_id']])->fetch()['c'];
        send($chat, "❤️ <b>" . h($l['elder']) . "</b> · " . (ROLES[$l['role']] ?? $l['role']) . "\n\nPuls: <b>{$v['pulse']}</b> zarba/daq\nSpO₂: <b>{$v['spo2']}%</b>\nHarorat: <b>{$v['temp']}°</b>\nQadam: <b>{$v['steps']}</b>\nBosim (oxirgi): {$v['bp']}\n\n"
          . ($open ? "⚠️ Ochiq hodisalar: $open" : "🟢 Hammasi joyida") . "\n<i>Namuna ko‘rsatkichlar · " . date('H:i') . "</i>",
          [[['text' => '🧪 SOS sinovi', 'callback_data' => 'demo'], ['text' => '📱 Ilova', 'url' => APP_URL]]]);
    }
}

function run_demo(int $chat, string $name): void {
    // har bir chat uchun alohida demo braslet: «Karim ota (demo)»
    $l = q("SELECT l.device_id FROM links l JOIN devices d ON d.id=l.device_id WHERE l.chat_id=? AND d.demo=1", [$chat])->fetch();
    if ($l) $dev = $l['device_id'];
    else {
        $dev = rid(8);
        q('INSERT INTO devices(id,secret,code,elder,model,created,last_seen,demo) VALUES(?,?,?,?,?,?,?,1)', [$dev, rid(16), new_code(), 'Karim ota (demo)', 'Titan', time(), time()]);
        q('INSERT OR IGNORE INTO links(device_id,chat_id,role,name,created) VALUES(?,?,?,?,?)', [$dev, $chat, 'farzand', $name, time()]);
    }
    send($chat, "🧪 <b>Demo boshlandi.</b> Braslet yiqilishni aniqladi, AI «Yaxshimisiz?» deb so‘radi, 30 soniya javob bo‘lmadi…");
    create_event($dev, 'fallNone');
}

function add_reminder(int $chat, string $txt): void {
    if (!preg_match('~(\d{1,2})[:.](\d{2})~', $txt, $m) || (int)$m[1] > 23 || (int)$m[2] > 59) {
        send($chat, "Eslatma uchun vaqt yozing, masalan:\n<code>/eslatma 08:00 bosim dorisi</code>"); return;
    }
    $hh = sprintf('%02d:%02d', (int)$m[1], (int)$m[2]);
    $text = trim(preg_replace('~^/\S+\s*~', '', str_replace($m[0], '', $txt))) ?: 'Eslatma';
    $l = my_links($chat);
    q('INSERT INTO reminders(device_id,chat_id,text,hhmm,last_day,created) VALUES(?,?,?,?,?,?)', [$l[0]['device_id'] ?? null, $chat, mb_substr($text, 0, 200), $hh, $hh <= date('H:i') ? date('Y-m-d') : null, time()]);
    send($chat, "⏰ Eslatma saqlandi: har kuni <b>$hh</b> — " . h($text) . "\nBraslet ekranida ham o‘zbekcha ovozda aytiladi.");
}

function on_callback(array $cb): void {
    $chat = (int)$cb['message']['chat']['id']; $mid = (int)$cb['message']['message_id'];
    $name = trim(($cb['from']['first_name'] ?? '') . ' ' . ($cb['from']['last_name'] ?? '')) ?: 'Foydalanuvchi';
    $d = (string)($cb['data'] ?? '');
    $ans = fn(string $t) => tg('answerCallbackQuery', ['callback_query_id' => $cb['id'], 'text' => $t]);

    if ($d === 'demo') { $ans('Demo boshlandi'); run_demo($chat, $name); return; }
    if ($d === 'holat') { $ans(''); show_status($chat); return; }
    if ($d === 'howlink') { $ans(''); send($chat, "🔗 Ilovani oching → bosh ekrandagi <b>«Telegram bot · jonli rejim»</b> kartasi → 6 xonali kodni shu yerga yuboring yoki «Telegram’da ochish» tugmasini bosing.", [[['text' => '📱 Ilovani ochish', 'url' => APP_URL]]]); return; }

    if (preg_match('~^role:(\w+):(\d{6})$~', $d, $m) && isset(ROLES[$m[1]])) {
        $dev = q('SELECT * FROM devices WHERE code=?', [$m[2]])->fetch();
        if (!$dev) { $ans('Kod eskirgan'); return; }
        q('INSERT INTO links(device_id,chat_id,role,name,created) VALUES(?,?,?,?,?) ON CONFLICT(device_id,chat_id) DO UPDATE SET role=excluded.role', [$dev['id'], $chat, $m[1], $name, time()]);
        $ans('Ulandi');
        tg('editMessageText', ['chat_id' => $chat, 'message_id' => $mid, 'parse_mode' => 'HTML',
            'text' => "✅ <b>Ulandi!</b>\n" . h($dev['elder']) . " · " . ROLES[$m[1]] . "\n\nEndi braslet xavf sezsa, shu yerga darhol xabar keladi. Ilovada ham «" . h($name) . "» ulangani ko‘rinadi."]);
        return;
    }
    if (preg_match('~^(ack|way|here|close):(\d+)$~', $d, $m)) {
        $e = q('SELECT * FROM events WHERE id=?', [(int)$m[2]])->fetch();
        $link = $e ? q('SELECT * FROM links WHERE device_id=? AND chat_id=?', [$e['device_id'], $chat])->fetch() : null;
        if (!$e || !$link) { $ans('Bu hodisa sizga tegishli emas'); return; }
        $who = h($name) . ' (' . strip_tags(ROLES[$link['role']] ?? $link['role']) . ')';
        $txt = ['ack' => "$who xabarni qabul qildi", 'way' => "$who yo‘lga chiqdi", 'here' => "$who yetib keldi", 'close' => "$who hodisani yopdi"][$m[1]];
        if ($e['status'] === 'closed' && $m[1] !== 'close') { $ans('Hodisa allaqachon yopilgan'); return; }
        add_step((int)$e['id'], 'Telegram', $txt);
        if ($m[1] === 'close') q("UPDATE events SET status='closed', closed=? WHERE id=?", [time(), $e['id']]);
        $ans('✓ Ilovaga yozildi');
        // boshqa zanjir a'zolariga xabar
        foreach (links_of($e['device_id']) as $o) if ((int)$o['chat_id'] !== $chat) send((int)$o['chat_id'], "ℹ️ " . $txt . " · " . date('H:i'));
        $steps = q('SELECT at,actor,text FROM steps WHERE event_id=? ORDER BY id', [$e['id']])->fetchAll();
        $log = implode("\n", array_map(fn($s) => date('H:i:s', (int)$s['at']) . ' · ' . h($s['text']), $steps));
        tg('editMessageReplyMarkup', ['chat_id' => $chat, 'message_id' => $mid, 'reply_markup' => ['inline_keyboard' => $m[1] === 'close' ? [] :
            [[['text' => '🚗 Yo‘ldaman', 'callback_data' => "way:{$e['id']}"], ['text' => '📍 Yetib keldim', 'callback_data' => "here:{$e['id']}"]],
             [['text' => '🔒 Hodisani yopish', 'callback_data' => "close:{$e['id']}"]]]]]);
        send($chat, "📋 <b>Hodisa jurnali</b>\n$log");
        return;
    }
    $ans('');
}
