const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

function inlineMarkdown(value) {
  return escapeHtml(value)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function renderMarkdown(source) {
  const output = [];
  let paragraph = [];
  let list = '';
  const flushParagraph = () => {
    if (paragraph.length) output.push(`<p>${inlineMarkdown(paragraph.join(' '))}</p>`);
    paragraph = [];
  };
  const closeList = () => {
    if (list) output.push(`</${list}>`);
    list = '';
  };
  for (const rawLine of source.replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim();
    if (!line) { flushParagraph(); closeList(); continue; }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    const section = line.match(/^(\d+)\.\s+([А-ЯЁA-Z][^\n]+)$/);
    const clause = line.match(/^(\d+(?:\.\d+)+\.)\s+(.+)$/);
    const indented = rawLine.match(/^ {4,}(.+)$/);
    const bullet = line.match(/^[-*+]\s+(.+)$/);
    const numbered = line.match(/^\d+[.)]\s+(.+)$/);
    if (heading) {
      flushParagraph(); closeList();
      const level = Math.min(heading[1].length + 1, 6);
      output.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
    } else if (section) {
      flushParagraph(); closeList();
      output.push(`<h2>${inlineMarkdown(`${section[1]}. ${section[2]}`)}</h2>`);
    } else if (clause) {
      flushParagraph(); closeList();
      output.push(`<p class="privacy-clause"><strong>${escapeHtml(clause[1])}</strong> ${inlineMarkdown(clause[2])}</p>`);
    } else if (indented || bullet || numbered) {
      flushParagraph();
      const nextList = numbered ? 'ol' : 'ul';
      if (list !== nextList) { closeList(); output.push(`<${nextList}>`); list = nextList; }
      output.push(`<li>${inlineMarkdown((indented || bullet || numbered)[1])}</li>`);
    } else if (line.endsWith(':') && line.length < 100) {
      flushParagraph(); closeList();
      output.push(`<h3>${inlineMarkdown(line)}</h3>`);
    } else {
      closeList(); paragraph.push(line);
    }
  }
  flushParagraph(); closeList();
  return output.join('\n');
}

export function renderPrivacyPage(markdown) {
  const content = markdown.trim() ? renderMarkdown(markdown) : '<p>Текст политики пока не добавлен.</p>';
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#ffffff"><title>Политика обработки персональных данных</title><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="stylesheet" href="/site.css?v=52"></head><body><a class="skip-link" href="#main">К содержанию</a><header class="privacy-header"><div class="section-shell"><a class="wordmark brand-logo" href="/" aria-label="inkhub — на главную"><img src="/assets/inkhub-logo.png" alt="inkhub" width="2172" height="724"></a><a class="privacy-back" href="/">Вернуться на главную</a></div></header><main id="main" class="privacy-main section-shell"><h1>Политика обработки персональных данных</h1><div class="privacy-content">${content}</div></main><footer class="privacy-footer"><div class="section-shell"><a href="/">На главную</a></div></footer></body></html>`;
}
