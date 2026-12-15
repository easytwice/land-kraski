import { collections } from './data.mjs';

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const arrow = '<svg class="link-arrow" aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="M3 13 13 3M5 3h8v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const maxUrl = 'https://max.ru/u/f9LHodD0cOK6NEMaZFm-iepZmNm27bXQfqKjGOcjbm7vY6HiM7a_wQLzUbs';
const heroSlides = [
  { id: 'nutec', title: 'Чернила NUtec Topaz T10-GF', caption: 'CMYK + Light Cyan + Light Magenta', image: '/assets/nutec-cutout.png', alt: 'Шесть цветов чернил NUtec Topaz T10-GF', width: 2172, height: 724 },
  { id: 'triangle', title: 'Чернила Triangle MSR', caption: 'Шесть цветов · 1 л', image: '/assets/triangle-msr-cutout.png', alt: 'Шесть упаковок чернил Triangle MSR', width: 2172, height: 724 },
  { id: 'jetora', title: 'Чернила ECO Star ECO Alpha', caption: 'Четыре цвета · 1 л', image: '/assets/jetora-cutout.png', alt: 'Четыре флакона чернил ECO Star ECO Alpha', width: 1774, height: 887 },
];
const collectionBottles = {
  nutec: { image: '/assets/nutec-cutout.png', width: 2172, height: 724 },
  triangle: { image: '/assets/triangle-msr-cutout.png', width: 2172, height: 724 },
  jetora: { image: '/assets/jetora-cutout.png', width: 1774, height: 887 },
};
const advantageIcons = {
  'Яркое изображение': 'image-sparkles',
  'Стабильность партий': 'package',
  'Цветопередача': 'image',
  'Скорость печати': 'clock-3',
  'Стойкий отпечаток': 'shield-check',
  'Длительные задания': 'timer',
  'Обслуживание принтера': 'wrench',
  'Стойкость к влаге': 'droplet',
  'Стойкость к выцветанию': 'sun',
  'Комфортная работа': 'hard-hat',
  'Стабильность печати': 'refresh-cw',
  'Состав': 'droplet',
  'Стойкость к повреждениям': 'shield-check',
};

function heroGallery() {
  return `<div class="hero-art"><div class="hero-art-panel" data-brand="nutec" aria-label="Линейки чернил">
    ${heroSlides.map((slide, index) => `<div class="hero-slide" data-brand="${slide.id}"${index ? ' hidden' : ''}><span class="hero-art-label">${slide.title}</span><img class="hero-bottles" src="${slide.image}" alt="${slide.alt}" width="${slide.width}" height="${slide.height}"${index ? ' loading="lazy"' : ' fetchpriority="high"'}><span class="hero-art-caption">${slide.caption}</span></div>`).join('')}
    <div class="hero-slide-controls" role="group" aria-label="Выбрать линейку чернил">${heroSlides.map((slide, index) => `<button type="button" class="hero-slide-button${index === 0 ? ' is-active' : ''}" data-slide="${slide.id}" aria-label="Показать ${slide.title}" aria-pressed="${index === 0}"><span class="sr-only">${slide.title}</span></button>`).join('')}</div>
  </div></div>`;
}

function headerSocials(config) {
  return `<div class="header-socials" aria-label="Мессенджеры">
    ${config.telegramUrl ? `<a class="header-telegram" href="${escapeHtml(config.telegramUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Написать в Telegram" title="Telegram"><img src="/assets/telegram5.png" alt="" width="256" height="256"></a>` : ''}
    <a class="header-max" href="${maxUrl}" target="_blank" rel="noopener noreferrer" aria-label="Написать в MAX" title="MAX"><img src="/assets/max-logo.webp" alt="" width="1280" height="1280"></a>
  </div>`;
}

function messengerLinks(config, productLabel = '', useMax = false) {
  const message = `Здравствуйте! Интересуют чернила ${productLabel || 'для широкоформатной печати'}.`;
  const whatsapp = !useMax && config.whatsappNumber ? `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}` : '';
  const telegram = config.telegramUrl || '';
  return `<div class="messengers" aria-label="Связаться в мессенджере">
    ${useMax ? `<a class="messenger-max" href="${maxUrl}" target="_blank" rel="noopener noreferrer" aria-label="Написать в MAX о ${escapeHtml(productLabel || 'чернилах')}"><img src="/assets/max-logo.webp" alt="" width="18" height="18">MAX ${arrow}</a>` : whatsapp ? `<a href="${escapeHtml(whatsapp)}" target="_blank" rel="noopener noreferrer" aria-label="Написать в WhatsApp о ${escapeHtml(productLabel || 'чернилах')}">WhatsApp ${arrow}</a>` : '<span class="messenger-unavailable">WhatsApp</span>'}
    ${telegram ? `<a${useMax ? ' class="messenger-telegram"' : ''} href="${escapeHtml(telegram)}" target="_blank" rel="noopener noreferrer" aria-label="Написать в Telegram о ${escapeHtml(productLabel || 'чернилах')}">${useMax ? '<img src="/assets/telegram5.png" alt="" width="18" height="18">' : ''}Telegram ${arrow}</a>` : '<span class="messenger-unavailable" title="Контакт Telegram уточняется">Telegram</span>'}
  </div>`;
}

function productCard(collection, color, config, index) {
  const productId = `${collection.id}:${color.id}`;
  const productLabel = `${collection.title}, ${color.name}`;
  const fieldId = `${collection.id}-${color.id}`;
  const privacyUrl = escapeHtml(config.privacyUrl || '/privacy/');
  return `<article class="product-card scroll-animate" data-animate="fadeInUp" data-delay="${(index % 3) * 100}" style="--ink-color:${color.tone}" data-product-label="${escapeHtml(productLabel)}">
    <div class="product-visual"><img src="${color.image}" alt="${collection.id === 'triangle' ? 'Упаковка' : 'Флакон'} чернил ${escapeHtml(productLabel)}" loading="lazy" decoding="async" width="400" height="400"></div>
    <div class="product-body">
      <div class="product-heading">
        <div class="quantity-picker" role="group" aria-label="Количество чернил ${escapeHtml(productLabel)}">
          <button type="button" class="quantity-minus" aria-label="Уменьшить количество чернил ${escapeHtml(productLabel)}" disabled>−</button>
          <output class="quantity-value" aria-label="Выбрано флаконов">1</output>
          <button type="button" class="quantity-plus" aria-label="Увеличить количество чернил ${escapeHtml(productLabel)}">+</button>
        </div>
        <div class="product-color"><span class="color-dot" aria-hidden="true"></span><div><h3>${escapeHtml(color.name)}</h3><p>${escapeHtml(color.ru)}${collection.id === 'triangle' ? '' : ' · 1 л'}</p></div></div>
        <strong class="product-price">${collection.price.toLocaleString('ru-RU')} ₽</strong>
      </div>
      <form class="lead-form" data-product="${productId}" novalidate>
        <input type="hidden" name="quantity" value="1">
        <label for="name-${fieldId}">Ваше имя</label><input id="name-${fieldId}" name="name" type="text" autocomplete="name" minlength="2" maxlength="80" required placeholder="Как к вам обращаться">
        <label for="phone-${fieldId}">Телефон</label><input id="phone-${fieldId}" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" required placeholder="+7 999 123-45-67">
        <input class="honeypot" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
        ${messengerLinks(config, productLabel, true)}
        <div class="consent-row"><input id="consent-${fieldId}" name="consent" type="checkbox" required><div><label for="consent-${fieldId}">Я согласен на обработку персональных данных в соответствии с</label> <a href="${privacyUrl}" target="_blank" rel="noopener noreferrer">Политика обработки персональных данных</a></div></div>
        <button class="button button-small" type="submit">Оставить заявку ${arrow}</button>
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>
    </div>
  </article>`;
}

function collectionAdvantages(collection) {
  const { id, details } = collection;
  if (!details) return '';
  return `<section class="details-panel collection-advantages scroll-animate" data-animate="fadeInUp" aria-labelledby="advantages-${id}">
      <h3 id="advantages-${id}">${escapeHtml(details.advantageTitle || 'Преимущества:')}</h3>
      ${details.advantageIntro ? `<p class="details-intro">${escapeHtml(details.advantageIntro)}</p>` : ''}
      <div class="details-grid details-grid-advantages">${details.advantages.map((advantage) => {
        const icon = advantageIcons[advantage.title];
        return `<article class="details-card"><h4${icon ? ' class="advantage-title"' : ''}>${icon ? `<img class="advantage-icon" src="/assets/advantage-${icon}.svg?v=2" alt="" aria-hidden="true" width="26" height="26">` : ''}<span>${escapeHtml(advantage.title)}:</span></h4>${advantage.items.map((item) => `<p>${escapeHtml(item)}</p>`).join('')}</article>`;
      }).join('')}</div>
    </section>`;
}

function detailFeatureCard(feature) {
  return `<article class="details-card"><h4>${escapeHtml(feature.title)}:</h4><p>${escapeHtml(feature.text)}${feature.certifications ? ` <strong>${feature.certifications.map(escapeHtml).join(' и ')}</strong>` : ''}</p></article>`;
}

function collectionDetails(collection) {
  const details = collection.details;
  if (!details) return '';
  if (collection.id === 'jetora') {
    return `<div class="collection-details">
      <section class="details-panel scroll-animate" data-animate="fadeInUp" aria-labelledby="application-jetora">
        <h3 id="application-jetora">Область применения:</h3>
        <div class="details-card jetora-application"><h4>ECO Star ECO:</h4><p>${escapeHtml(details.application)}</p></div>
      </section>
      <section class="details-panel scroll-animate" data-animate="fadeInUp" aria-labelledby="characteristics-jetora">
        <h3 id="characteristics-jetora">Характеристики:</h3>
        <dl class="jetora-characteristics">${details.characteristics.map(([label, value]) => `<div><dt>${escapeHtml(label)}:</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>
      </section>
    </div>`;
  }
  const { applicationImage } = details;
  return `<div class="collection-details">
    <section class="details-panel scroll-animate" data-animate="fadeInUp" aria-labelledby="application-${collection.id}">
      <h3 id="application-${collection.id}">Область применения и свойства:</h3>
      <p class="application-summary">${escapeHtml(details.application)}${details.colors ? ` <span class="application-summary-colors"><strong class="application-highlight">Цвета:</strong> ${escapeHtml(details.colors)}</span>` : ''}</p>
      <div class="application-layout${applicationImage.side === 'left' ? ' application-layout-image-left' : ''}">
        <div class="details-grid application-grid">
          ${details.purpose ? `<article class="details-card"><h4>Назначение:</h4><p><strong class="application-highlight">${escapeHtml(details.purpose)}</strong></p></article>` : ''}
          ${details.features.map(detailFeatureCard).join('')}
        </div>
        <img class="application-image" src="${applicationImage.src}" alt="${escapeHtml(applicationImage.alt)}" loading="lazy" decoding="async" width="${applicationImage.width}" height="${applicationImage.height}">
      </div>
    </section>
  </div>`;
}

function collectionSection(collection, config) {
  const headingTag = collection.id === 'nutec' ? 'h1' : 'h2';
  const bottles = collectionBottles[collection.id];
  const printer = collection.id === 'triangle'
    ? { image: '/assets/triangle-msr-printer-mimaki.webp', width: 1500, height: 1000 }
    : collection.id === 'jetora'
      ? { image: '/assets/jetora-eco-printer.webp', width: 1672, height: 941 }
    : { image: '/assets/printer-cutout.png', width: 1536, height: 1024 };
  const intro = collection.introEmphasis
    ? `${escapeHtml(collection.intro.split(collection.introEmphasis)[0])}<strong>${escapeHtml(collection.introEmphasis)}</strong>${escapeHtml(collection.intro.split(collection.introEmphasis)[1])}`
    : escapeHtml(collection.intro);
  return `<section class="collection section-shell" id="${collection.id}" aria-labelledby="heading-${collection.id}">
    <div class="collection-head${collection.details ? ' collection-head-details' : ''}">
      <div class="collection-copy scroll-animate" data-animate="fadeInUp"><${headingTag} id="heading-${collection.id}">${escapeHtml(collection.heading || collection.title)}</${headingTag}><p class="collection-intro">${intro}</p>${collection.introNote ? `<p class="collection-promo">${escapeHtml(collection.introNote)}</p>` : ''}${collection.introFact ? `<p class="collection-fact"><em>${escapeHtml(collection.introFact)}</em></p>` : ''}${collection.details ? '' : `<p class="compatibility">${escapeHtml(collection.compatibility)}</p>`}</div>
      ${bottles ? `<div class="collection-visual" aria-hidden="true"><img class="collection-printer" src="${printer.image}" alt="" loading="lazy" width="${printer.width}" height="${printer.height}"><div class="collection-bottles-motion scroll-animate" data-animate="bottleSlideIn"><img class="collection-bottles" src="${bottles.image}" alt="" loading="lazy" width="${bottles.width}" height="${bottles.height}"></div></div>` : `<div class="collection-aside"><strong>Для уверенной печати</strong><ul>${collection.benefits.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div>`}
    </div>
    ${collectionAdvantages(collection)}
    <div class="section-subhead scroll-animate" data-animate="fadeInUp"><h3>Выберите цвет</h3><p>${collection.colors.length} цветов · каждый цвет доступен отдельно</p></div>
    <div class="product-carousel" aria-label="Цвета ${escapeHtml(collection.title)}">
      <div class="product-grid">${collection.colors.map((color, index) => productCard(collection, color, config, index)).join('')}</div>
      <button class="product-carousel-arrow product-carousel-prev" type="button" aria-label="Предыдущий цвет" disabled><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m14.5 6-6 6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button class="product-carousel-arrow product-carousel-next" type="button" aria-label="Следующий цвет"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9.5 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <span class="sr-only product-carousel-status" role="status" aria-live="polite"></span>
    </div>
    ${collectionDetails(collection)}
  </section>`;
}

export function renderPage(config) {
  const phoneDisplay = '+7 (931) 111-29-67';
  return `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Экосольвентные чернила NUtec Topaz, Triangle MSR и ECO Star ECO для широкоформатной печати. Выберите цвет и оставьте заявку.">
<meta name="theme-color" content="#ffffff"><title>Купить экосольвентные чернила для принтеров NUtec, Triangle и ECO Star качество проверенное временем</title><link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preload" href="/assets/tiktok-sans-4.ttf" as="font" type="font/ttf" crossorigin><link rel="stylesheet" href="/site.css?v=85"><script src="/site.js?v=11" defer></script></head>
<body><a class="skip-link" href="#main">К содержанию</a>
<header class="site-header"><div class="section-shell header-inner"><a class="wordmark brand-logo" href="/" aria-label="inkhub — на главную"><img src="/assets/inkhub-logo.png" alt="inkhub" width="2172" height="724"></a><nav aria-label="Основная навигация"><a href="#nutec">Чернила NUTec</a><a href="#triangle">Чернила Triangle</a><a href="#jetora">Чернила EcoStar</a><a href="#contacts">Контакты</a></nav><div class="header-contact"><div class="header-meta"><span class="header-hours">Режим работы: 9:00–18:00</span><a class="header-phone" href="tel:+79311112967">${phoneDisplay}</a></div>${headerSocials(config)}</div></div></header>
<main id="main"><section class="hero section-shell" id="top" aria-labelledby="hero-title"><div class="hero-copy"><h1 id="hero-title">Чернила для <em>широкоформатной</em> печати</h1><p>Подберите экосольвентные чернила под ваше оборудование. NUtec Topaz, Triangle MSR и ECO Star ECO — по цветам и задачам.</p><div class="hero-actions"><a class="button" href="#collections">Выбрать чернила ${arrow}</a><a class="text-link" href="#contacts">Поможем подобрать ${arrow}</a></div><p class="hero-promo">Специальные условия: работы по переводу и настройка до трех профилей бесплатно. При заказе первых двух комплектов CMYC - второй комплект получаете в подарок!</p></div>${heroGallery()}</section>
<section class="intro-band" id="collections"><div class="section-shell intro-inner"><div class="intro-video scroll-animate" data-animate="fadeIn"><iframe src="https://rutube.ru/play/embed/ea4be91ad84c8f230cfc69ffcc861c94" width="720" height="405" title="Видео о заводе NUtec" loading="lazy" allow="clipboard-write; autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div><h2 class="scroll-animate" data-animate="fadeInUp">Три серии чернил.<br>Выберите нужную серию<br>чернил для вашей печати</h2><div class="lineup-links scroll-animate" data-animate="fadeInUp"><a href="#nutec"><span>NUtec Topaz T10-GF</span>${arrow}</a><a href="#triangle"><span>Triangle MSR</span>${arrow}</a><a href="#jetora"><span>ECO Star ECO Alpha</span>${arrow}</a></div></div></section>
${collections.map((collection) => collectionSection(collection, config)).join('')}
<section class="why-section" id="why"><div class="section-shell why-inner"><div class="scroll-animate" data-animate="fadeInUp"><h2>Подбор под ваше оборудование</h2><p>У каждой серии чернил своя совместимость. Выберите нужную серию</p><a class="button" href="#collections">Выбор серии ${arrow}</a></div><div class="why-art scroll-animate" data-animate="fadeIn"><img class="why-printer" src="/assets/footer-blue-printer-cutout.png" alt="Широкоформатный принтер и бутылки с чернилами" loading="lazy" width="1774" height="887"><span class="why-bottle why-bottle-cyan" aria-hidden="true"></span><span class="why-bottle why-bottle-magenta" aria-hidden="true"></span><span class="why-bottle why-bottle-yellow" aria-hidden="true"></span><span class="why-bottle why-bottle-black" aria-hidden="true"></span></div></div></section>
</main><footer id="contacts"><div class="section-shell footer-inner">
  <div class="footer-brand scroll-animate" data-animate="fadeInUp"><a class="wordmark brand-logo" href="/" aria-label="inkhub — на главную"><img src="/assets/inkhub-logo.png" alt="inkhub" width="2172" height="724"></a><p>Экосольвентные чернила для широкоформатной печати.</p></div>
  <div class="footer-location scroll-animate" data-animate="fadeInUp" data-delay="100"><h2>Контакты:</h2><address class="footer-address"><strong>Офис и склад:</strong> Москва, ул. Вятская, 35с4<br>ООО «Офисная Полиграфия Плюс»</address></div>
  <div class="footer-communication scroll-animate" data-animate="fadeInUp" data-delay="200"><a class="footer-phone" href="tel:+79311112967">${phoneDisplay}</a>${messengerLinks(config, '', true)}</div>
</div><div class="section-shell footer-bottom"><span class="footer-copyright">© 2027 ООО «Офисная Полиграфия Плюс». Все права защищены. Любое копирование информации — только с разрешения компании.</span><a class="footer-privacy" href="${escapeHtml(config.privacyUrl || '/privacy/')}">Политикой обработки персональных данных (ФЗ-152)</a><span class="footer-top-slot"><a class="footer-top" href="#top" aria-label="Наверх"><img src="/assets/back-to-top.svg" alt="" width="72" height="72"></a></span></div></footer>
</body></html>`;
}
