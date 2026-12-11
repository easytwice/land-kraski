import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPage } from '../page.mjs';
import { renderPrivacyPage } from '../privacy.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out = path.join(root, 'dist');
const whatsappNumber = (process.env.WHATSAPP_NUMBER || '79311112967').replace(/\D/g, '');
const telegramCandidate = process.env.TELEGRAM_URL || 'https://t.me/SlavaTehnoprint';
const telegramUrl = /^https:\/\/t\.me\/[A-Za-z0-9_/?=&%-]+$/.test(telegramCandidate) ? telegramCandidate : '';
const privacyMarkdown = await fs.readFile(path.join(root, 'private-policy.md'), 'utf8');
if (!privacyMarkdown.trim()) throw new Error('private-policy.md пустой: страница /privacy/ не может быть собрана без текста политики.');

await fs.rm(out, { recursive: true, force: true });
await fs.mkdir(out, { recursive: true });
await fs.cp(path.join(root, 'public'), out, { recursive: true });
await fs.mkdir(path.join(out, 'api'), { recursive: true });
await fs.copyFile(path.join(root, 'php', 'leads.php'), path.join(out, 'api', 'leads.php'));
await fs.writeFile(path.join(out, 'index.html'), renderPage({ whatsappNumber, telegramUrl, privacyUrl: '/privacy/' }));
await fs.mkdir(path.join(out, 'privacy'), { recursive: true });
await fs.writeFile(path.join(out, 'privacy', 'index.html'), renderPrivacyPage(privacyMarkdown));
console.log(`Готово: ${out}`);
