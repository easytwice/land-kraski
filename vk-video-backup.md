# Предыдущая версия видео VK

Это версия блока до замены на RuTube. Обложка сохранена в `public/assets/nutec-video-preview.png`.

Разметка внутри `.intro-inner` в `page.mjs`:

```html
<a class="intro-video" href="https://vkvideo.ru/video-232450657_456239096" target="_blank" rel="noopener noreferrer" aria-label="Смотреть видео о заводе NUtec в VK Видео"><img src="/assets/nutec-video-preview.png" alt="Технопринт в Африке — в гостях у завода NUtec" width="1024" height="576" loading="lazy"><span class="intro-video-play" aria-hidden="true">▶</span></a>
```

Стили видео в `public/site.css`:

```css
.intro-video{grid-column:1;grid-row:1/3;align-self:center;aspect-ratio:16/9;position:relative;display:block;overflow:hidden;border-radius:16px;background:#061b49}
.intro-video img{display:block;width:100%;height:100%;object-fit:cover}
.intro-video-play{position:absolute;top:50%;left:50%;display:grid;place-items:center;width:76px;height:76px;border-radius:50%;background:rgba(0,0,0,.72);color:#fff;font-size:30px;line-height:1;transform:translate(-50%,-50%);transition:background .2s ease,scale .2s ease}
.intro-video:hover .intro-video-play{background:var(--red);scale:1.08}
```

Адаптивные правила `.intro-video` в `public/site.css` сохранены и подходят для обоих вариантов видео.
