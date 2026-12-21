<?php
/* Kron uchun (har daqiqada): eskalatsiya va eslatmalar. Faqat buyruq qatoridan ishlaydi. */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }
require __DIR__ . '/lib.php';
escalate_due();
due_reminders();
