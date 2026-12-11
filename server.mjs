import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPage } from './page.mjs';
import { renderPrivacyPage } from './privacy.mjs';
import { validProductIds, collections } from './data.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, 'public');
const port = Number(process.env.PORT || 4173);
const whatsappNumber = (process.env.WHATSAPP_NUMBER || '79311112967').replace(/\D/g, '');
const telegramCandidate = process.env.TELEGRAM_URL || 'https://t.me/SlavaTehnoprint';
const telegramUrl = /^https:\/\/t\.me\/[A-Za-z0-9_/?=&%-]+$/.test(telegramCandidate) ? telegramCandidate : '';
const page = renderPage({ whatsappNumber, telegramUrl, privacyUrl: '/privacy/' });
const rates = new Map();
const mime = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8' };

function sendJson(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM;
  const to = process.env.LEAD_TO_EMAIL;
  if (!host || !user || !pass || !from || !to) return null;
  return { host, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_SECURE === 'true', auth: { user, pass }, from, to };
}

async function handleLead(request, response) {
  if (request.headers['content-type']?.split(';')[0] !== 'application/json') return sendJson(response, 415, { message: 'Неверный формат заявки.' });
  const origin = request.headers.origin;
  const host = request.headers.host;
  try {
    if (origin && new URL(origin).host !== host) return sendJson(response, 403, { message: 'Запрос с другого сайта отклонён.' });
  } catch { return sendJson(response, 403, { message: 'Недопустимый источник запроса.' }); }
  let raw = '';
  for await (const chunk of request) {
    raw += chunk;
    if (raw.length > 4096) return sendJson(response, 413, { message: 'Заявка слишком большая.' });
  }
  let data;
  try { data = JSON.parse(raw); } catch { return sendJson(response, 400, { message: 'Не удалось прочитать заявку.' }); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return sendJson(response, 400, { message: 'Не удалось прочитать заявку.' });
  if (data.website) return sendJson(response, 200, { ok: true });
  if (typeof data.name !== 'string' || typeof data.phone !== 'string' || typeof data.product !== 'string') {
    return sendJson(response, 400, { message: 'Проверьте имя, телефон и выбранный цвет.' });
  }
  if (data.consent !== true) return sendJson(response, 400, { message: 'Подтвердите согласие на обработку персональных данных.' });
  const name = data.name.trim();
  const phone = data.phone.trim();
  const product = data.product;
  if (name.length < 2 || name.length > 80 || !/^[+\d][\d\s()+-]{8,29}$/.test(phone) || !validProductIds.has(product)
    || !Number.isInteger(data.quantity) || data.quantity < 1 || data.quantity > 99) {
    return sendJson(response, 400, { message: 'Проверьте имя, телефон и выбранный цвет.' });
  }
  const smtp = getSmtpConfig();
  if (!smtp) return sendJson(response, 503, { message: 'Форма пока недоступна. Позвоните нам: +7 (931) 111-29-67.' });
  const client = request.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const recent = (rates.get(client) || []).filter((time) => now - time < 600_000);
  if (recent.length >= 5) return sendJson(response, 429, { message: 'Слишком много заявок. Попробуйте позже или позвоните нам.' });
  rates.set(client, [...recent, now]);
  const [collectionId, colorId] = product.split(':');
  const collection = collections.find((item) => item.id === collectionId);
  const color = collection.colors.find((item) => item.id === colorId);
  try {
    const { default: nodemailer } = await import('nodemailer');
    const transporter = nodemailer.createTransport({ host: smtp.host, port: smtp.port, secure: smtp.secure, auth: smtp.auth });
    await transporter.sendMail({
      from: smtp.from,
      to: smtp.to,
      subject: `Заявка на чернила: ${collection.title}, ${color.name}`,
      text: `Новая заявка с сайта\n\nТовар: ${collection.title}, ${color.name}\nКоличество: ${data.quantity} шт.\nИмя: ${name}\nТелефон: ${phone}\nСогласие на обработку персональных данных: да\nПолитика: https://testaaa.tw1.ru/privacy/\nВремя: ${new Date().toISOString()}\n`,
    });
    return sendJson(response, 200, { ok: true });
  } catch (error) {
    console.error('Lead delivery failed:', error);
    return sendJson(response, 502, { message: 'Не удалось отправить заявку. Позвоните нам: +7 (931) 111-29-67.' });
  }
}

const server = http.createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self'; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-src https://rutube.ru; base-uri 'none'; form-action 'self'");
  const pathname = new URL(request.url, `http://${request.headers.host || 'localhost'}`).pathname;
  if (pathname === '/api/leads.php') {
    if (request.method !== 'POST') return sendJson(response, 405, { message: 'Метод не поддерживается.' });
    try { return await handleLead(request, response); } catch (error) { console.error('Lead request failed:', error); return sendJson(response, 500, { message: 'Ошибка сервера. Позвоните нам по телефону.' }); }
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') return sendJson(response, 405, { message: 'Метод не поддерживается.' });
  if (pathname === '/') {
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    return response.end(request.method === 'HEAD' ? undefined : page);
  }
  if (pathname === '/privacy' || pathname === '/privacy/') {
    const markdown = await fs.readFile(path.join(root, 'private-policy.md'), 'utf8');
    response.writeHead(markdown.trim() ? 200 : 503, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    return response.end(request.method === 'HEAD' ? undefined : renderPrivacyPage(markdown));
  }
  if (!/^\/(site\.(css|js)|favicon\.svg|assets\/[a-zA-Z0-9._-]+)$/.test(pathname)) return sendJson(response, 404, { message: 'Страница не найдена.' });
  const target = path.join(publicDir, pathname);
  try {
    const content = await fs.readFile(target);
    response.writeHead(200, { 'Content-Type': mime[path.extname(target)] || 'application/octet-stream', 'Cache-Control': pathname.startsWith('/assets/') ? 'public, max-age=86400' : 'no-cache' });
    return response.end(request.method === 'HEAD' ? undefined : content);
  } catch { return sendJson(response, 404, { message: 'Файл не найден.' }); }
});

server.listen(port, process.env.HOST || '127.0.0.1', () => console.log(`Local site: http://127.0.0.1:${port}`));
