<?php
/* HAMROH AI — botni ulash sahifasi. Token bir marta kiritiladi; keyin faqat o'sha token bilan qayta sozlanadi. */
declare(strict_types=1);
require __DIR__ . '/lib.php';
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');

$c = cfg(); $msg = ''; $ok = false;
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $tok = trim((string)($_POST['token'] ?? ''));
    if (!preg_match('~^\d{6,12}:[A-Za-z0-9_-]{30,50}$~', $tok)) $msg = 'Token formati noto‘g‘ri.';
    elseif (!empty($c['token']) && !hash_equals($c['token'], $tok)) $msg = 'Bot allaqachon ulangan. Boshqa token uchun avval serverdagi hamroh_data/bot.json faylini o‘chiring.';
    else {
        $prev = $c; cfg_save(['token' => $tok]);
        $me = tg('getMe');
        if (empty($me['ok'])) { cfg_save($prev); $msg = 'Telegram tokenni qabul qilmadi: ' . h((string)($me['description'] ?? '')); }
        else {
            $secret = rid(24);
            $url = 'https://' . $_SERVER['HTTP_HOST'] . rtrim(dirname($_SERVER['SCRIPT_NAME']), '/') . '/bot.php';
            cfg_save(['token' => $tok, 'secret' => $secret, 'username' => $me['result']['username'], 'name' => $me['result']['first_name'], 'webhook' => $url, 'at' => time()]);
            $wh = tg('setWebhook', ['url' => $url, 'secret_token' => $secret, 'allowed_updates' => ['message', 'callback_query'], 'drop_pending_updates' => true]);
            tg('setMyCommands', ['commands' => [
                ['command' => 'start', 'description' => 'Boshlash'], ['command' => 'holat', 'description' => 'Yaqiningiz ko‘rsatkichlari'],
                ['command' => 'demo', 'description' => 'SOS signalini sinash'], ['command' => 'eslatma', 'description' => 'Kundalik eslatma: /eslatma 08:00 dori'],
                ['command' => 'yordam', 'description' => 'Yordam'], ['command' => 'chiqish', 'description' => 'Brasletdan uzilish']]]);
            tg('setMyDescription', ['description' => "HAMROH AI — yolg‘iz keksalar uchun aqlli braslet va yordam zanjiri. Yaqiningizning brasleti xavf sezsa, shu yerga soniyalar ichida xabar keladi."]);
            tg('setMyShortDescription', ['short_description' => 'Yolg‘iz keksalar uchun yordam zanjiri · HMQA Dasturchilari']);
            $ok = !empty($wh['ok']); $msg = $ok ? 'Bot ulandi va webhook o‘rnatildi.' : 'Webhook o‘rnatilmadi: ' . h((string)($wh['description'] ?? ''));
            $c = cfg();
        }
    }
}
$info = !empty($c['token']) ? tg('getWebhookInfo') : null;
$net = @fsockopen('ssl://api.telegram.org', 443, $en, $es, 5); $netok = (bool)$net; if ($net) fclose($net);
?><!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>HAMROH AI · bot sozlamasi</title>
<style>body{font-family:system-ui,Segoe UI,Arial;background:#040917;color:#eef3ff;margin:0;padding:32px}main{max-width:620px;margin:auto}
h1{font-size:26px}.card{background:#0e1a3e;border:1px solid #2a3a6a;border-radius:16px;padding:20px;margin:16px 0}
input{width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #3b63d9;background:#06102a;color:#fff;font-size:16px}
button{margin-top:12px;padding:12px 22px;border:0;border-radius:10px;background:#3b63d9;color:#fff;font-weight:700;font-size:16px;cursor:pointer}
.ok{color:#35d39a}.bad{color:#ff5a6a}td{padding:4px 10px 4px 0;vertical-align:top}small{color:#9fb0d8}</style></head><body><main>
<h1>HAMROH AI · Telegram bot</h1>
<?php if ($msg): ?><div class="card <?= $ok ? 'ok' : 'bad' ?>"><?= $msg ?></div><?php endif; ?>
<div class="card"><table>
<tr><td>PHP</td><td class="ok"><?= PHP_VERSION ?></td></tr>
<tr><td>SQLite</td><td class="<?= extension_loaded('pdo_sqlite') ? 'ok' : 'bad' ?>"><?= extension_loaded('pdo_sqlite') ? 'bor' : 'yo‘q' ?></td></tr>
<tr><td>Telegram’ga chiqish</td><td class="<?= $netok ? 'ok' : 'bad' ?>"><?= $netok ? 'bor' : 'yo‘q' ?></td></tr>
<tr><td>Ma’lumotlar papkasi</td><td class="<?= is_writable(data_dir()) ? 'ok' : 'bad' ?>"><?= is_writable(data_dir()) ? 'yoziladi' : 'yozib bo‘lmaydi' ?></td></tr>
<tr><td>Bot</td><td><?= !empty($c['username']) ? '<span class="ok">@' . h($c['username']) . '</span>' : '<span class="bad">ulanmagan</span>' ?></td></tr>
<?php if ($info): ?><tr><td>Webhook</td><td><?= h((string)($info['result']['url'] ?? '')) ?><br><small>kutayotgan: <?= (int)($info['result']['pending_update_count'] ?? 0) ?><?= !empty($info['result']['last_error_message']) ? ' · xato: ' . h($info['result']['last_error_message']) : '' ?></small></td></tr><?php endif; ?>
</table></div>
<?php if (empty($c['token'])): ?>
<form class="card" method="post" autocomplete="off"><label for="token"><b>Bot tokeni</b> <small>(@BotFather beradi)</small></label><br><br>
<input id="token" name="token" type="password" placeholder="123456789:AA..." required><button type="submit">Botni ulash</button></form>
<?php else: ?>
<div class="card">Bot tayyor: <a style="color:#6fe0ff" href="https://t.me/<?= h($c['username']) ?>">t.me/<?= h($c['username']) ?></a></div>
<?php endif; ?>
</main></body></html>
