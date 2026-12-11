const phonePattern = /^[+\d][\d\s()+-]{8,29}$/;

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !motionPreference.matches) {
  const targets = document.querySelectorAll('.scroll-animate');
  const isRtl = document.documentElement.dir === 'rtl' || document.body.dir === 'rtl';
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const target = entry.target;
      const animation = target.dataset.animate === 'bottleSlideIn' && isRtl
        ? 'bottleSlideInLeft'
        : target.dataset.animate;
      target.style.animationDelay = `${Math.min(500, Math.max(0, Number(target.dataset.delay) || 0))}ms`;
      target.classList.add('animate__animated', `animate__${animation}`);
      observer.unobserve(target);
    }
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
  document.documentElement.classList.add('has-scroll-motion');
  targets.forEach((target) => observer.observe(target));
  motionPreference.addEventListener('change', (event) => {
    if (event.matches) {
      observer.disconnect();
      document.documentElement.classList.remove('has-scroll-motion');
    }
  });
}

const backToTop = document.querySelector('.footer-top');
const firstCollection = document.querySelector('#nutec');
const backToTopSlot = document.querySelector('.footer-top-slot');
if (backToTop && firstCollection && backToTopSlot) {
  let frame = 0;
  const updateBackToTop = () => {
    frame = 0;
    const reachedCollection = firstCollection.getBoundingClientRect().top <= document.querySelector('.site-header').offsetHeight;
    const reachedFooterArrow = backToTopSlot.getBoundingClientRect().top <= window.innerHeight - 56;
    backToTop.classList.toggle('is-floating', reachedCollection && !reachedFooterArrow);
  };
  window.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(updateBackToTop);
  }, { passive: true });
  window.addEventListener('resize', updateBackToTop);
  updateBackToTop();
}

function setQuantity(card, quantity) {
  const value = Math.max(1, Math.min(99, quantity));
  card.querySelector('.quantity-value').textContent = String(value);
  card.querySelector('input[name="quantity"]').value = String(value);
  card.querySelector('.quantity-minus').disabled = value === 1;
  card.querySelector('.quantity-plus').disabled = value === 99;
}

for (const card of document.querySelectorAll('.product-card')) {
  card.querySelector('.quantity-minus').addEventListener('click', () => setQuantity(card, Number(card.querySelector('input[name="quantity"]').value) - 1));
  card.querySelector('.quantity-plus').addEventListener('click', () => setQuantity(card, Number(card.querySelector('input[name="quantity"]').value) + 1));
  setQuantity(card, 1);
}

for (const carousel of document.querySelectorAll('.product-carousel')) {
  const track = carousel.querySelector('.product-grid');
  const cards = [...track.querySelectorAll('.product-card')];
  const previous = carousel.querySelector('.product-carousel-prev');
  const next = carousel.querySelector('.product-carousel-next');
  const status = carousel.querySelector('.product-carousel-status');
  let currentIndex = 0;
  let scrollFrame = 0;
  let pendingTarget = null;
  let settleTimer;

  const visibleCount = () => carousel.closest('#jetora') && window.innerWidth > 760
    ? (window.innerWidth > 1100 ? 3 : 2)
    : 1;
  const maxIndex = () => Math.max(0, cards.length - visibleCount());
  const step = () => cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
  const indexFromScroll = () => Math.max(0, Math.min(maxIndex(), Math.round(track.scrollLeft / step())));
  const update = (index) => {
    currentIndex = index;
    previous.disabled = index === 0;
    next.disabled = index === maxIndex();
    status.textContent = visibleCount() > 1
      ? `${index + 1}–${Math.min(index + visibleCount(), cards.length)} из ${cards.length}`
      : `${index + 1} из ${cards.length}: ${cards[index].querySelector('.product-heading h3').textContent}`;
  };
  const goTo = (index) => {
    const target = Math.max(0, Math.min(maxIndex(), index));
    pendingTarget = target;
    update(target);
    track.scrollTo({
      left: cards[target].offsetLeft - cards[0].offsetLeft,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => { pendingTarget = null; }, 700);
  };

  previous.addEventListener('click', () => goTo(currentIndex - 1));
  next.addEventListener('click', () => goTo(currentIndex + 1));
  track.addEventListener('scroll', () => {
    if (pendingTarget !== null) return;
    cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(() => update(indexFromScroll()));
  }, { passive: true });
  track.addEventListener('scrollend', () => {
    const settledIndex = indexFromScroll();
    if (pendingTarget !== null && settledIndex !== pendingTarget) return;
    pendingTarget = null;
    update(settledIndex);
  });
  window.addEventListener('resize', () => requestAnimationFrame(() => {
    pendingTarget = null;
    update(indexFromScroll());
  }));
  update(0);
}

const heroPanel = document.querySelector('.hero-art-panel');
if (heroPanel) {
  const slides = [...heroPanel.querySelectorAll('.hero-slide')];
  const buttons = [...heroPanel.querySelectorAll('.hero-slide-button')];
  let currentIndex = 0;
  let timer;
  const showSlide = (index) => {
    currentIndex = index;
    slides.forEach((slide, slideIndex) => { slide.hidden = slideIndex !== index; });
    buttons.forEach((button, buttonIndex) => {
      const active = buttonIndex === index;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    heroPanel.dataset.brand = slides[index].dataset.brand;
  };
  const stopRotation = () => clearInterval(timer);
  const startRotation = () => {
    stopRotation();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden && !heroPanel.contains(document.activeElement)) {
      timer = setInterval(() => showSlide((currentIndex + 1) % slides.length), 1000);
    }
  };
  buttons.forEach((button, index) => button.addEventListener('click', () => { showSlide(index); startRotation(); }));
  heroPanel.addEventListener('focusin', stopRotation);
  heroPanel.addEventListener('focusout', (event) => { if (!heroPanel.contains(event.relatedTarget)) startRotation(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRotation(); else startRotation(); });
  startRotation();
}

for (const form of document.querySelectorAll('.lead-form')) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const nameInput = form.elements.namedItem('name');
    const phoneInput = form.elements.namedItem('phone');
    const consentInput = form.elements.namedItem('consent');
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('.form-status');
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    nameInput.setAttribute('aria-invalid', String(name.length < 2));
    phoneInput.setAttribute('aria-invalid', String(!phonePattern.test(phone)));
    consentInput.setAttribute('aria-invalid', String(!consentInput.checked));
    status.classList.remove('success');
    if (name.length < 2) {
      status.textContent = 'Укажите имя — минимум 2 символа.';
      nameInput.focus();
      return;
    }
    if (!phonePattern.test(phone)) {
      status.textContent = 'Проверьте номер телефона и попробуйте ещё раз.';
      phoneInput.focus();
      return;
    }
    if (!consentInput.checked) {
      status.textContent = 'Подтвердите согласие на обработку персональных данных.';
      consentInput.focus();
      return;
    }
    button.disabled = true;
    button.firstChild.textContent = 'Отправляем… ';
    status.textContent = '';
    try {
      const response = await fetch('/api/leads.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, product: form.dataset.product, quantity: Number(form.elements.namedItem('quantity').value), consent: consentInput.checked, website: form.elements.namedItem('website').value }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Не удалось отправить заявку.');
      form.reset();
      setQuantity(form.closest('.product-card'), 1);
      nameInput.removeAttribute('aria-invalid');
      phoneInput.removeAttribute('aria-invalid');
      consentInput.removeAttribute('aria-invalid');
      status.classList.add('success');
      status.textContent = 'Заявка отправлена. Мы свяжемся с вами.';
    } catch (error) {
      status.textContent = error.message || 'Нет связи с сервером. Позвоните нам по указанному номеру.';
    } finally {
      button.disabled = false;
      button.firstChild.textContent = 'Оставить заявку ';
    }
  });
}
