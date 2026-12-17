(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  $('#anno').textContent = new Date().getFullYear();

  // Header
  const header = $('#header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menu compatto
  const burger = $('.burger'), nav = $('#menu');
  const setMenu = open => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', e => { if (!header.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); }
  });
  header.addEventListener('focusout', e => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
  });

  // FAQ
  $$('.faq button').forEach(b => {
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open);
      document.getElementById(b.getAttribute('aria-controls')).classList.toggle('is-open', open);
    });
  });

  // Ingresso in scroll e voce di menu attiva
  const items = $$('[data-in]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    items.forEach(i => io.observe(i));

    const links = new Map($$('.nav li a').map(a => [a.hash.slice(1), a]));
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.removeAttribute('aria-current'));
      links.get(e.target.id || 'home')?.setAttribute('aria-current', 'true');
    }), { rootMargin: '-45% 0px -54% 0px' });
    $$('main > section').forEach(s => spy.observe(s));
  } else {
    items.forEach(i => i.classList.add('is-in'));
  }

  // Corsi ConsapevolMENTE
  const modal = $('#corsi');
  $('#apri-corsi').addEventListener('click', () => {
    modal.showModal();
    modal.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
  });
  modal.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('.modal__x')) modal.close();
  });

  // Come funziona: la linea segue lo scroll e accende i passi
  const steps = $('#passi'), stepItems = $$('li', steps);
  let ticking = false;
  const drawSteps = () => {
    ticking = false;
    const r = steps.getBoundingClientRect(), head = innerHeight * .68;
    const p = Math.min(1, Math.max(0, (head - r.top) / r.height));
    steps.style.setProperty('--p', p.toFixed(4));
    stepItems.forEach(li => {
      const b = li.getBoundingClientRect();
      li.classList.toggle('is-on', b.top + b.height * .3 < head);
    });
  };
  const askSteps = () => { if (!ticking) { ticking = true; requestAnimationFrame(drawSteps); } };
  addEventListener('scroll', askSteps, { passive: true });
  addEventListener('resize', askSteps);
  drawSteps();

  // Modulo: compone il messaggio e apre WhatsApp. Il sito non salva alcun dato.
  const form = $('#modulo'), status = $('.status', form);
  const errors = {
    nome: 'Inserisci il tuo nome e cognome.',
    email: 'Inserisci un indirizzo email valido, ad esempio nome@dominio.it.',
    motivo: 'Seleziona il motivo del contatto.',
    messaggio: 'Scrivi un breve messaggio.',
    privacy: 'Per continuare, conferma di aver preso visione dell\'informativa privacy.'
  };
  const check = name => {
    const f = form.elements[name];
    const ok = f.validity.valid && (f.type === 'checkbox' || f.value.trim() !== '');
    f.setAttribute('aria-invalid', !ok);
    document.getElementById(name + '-e').textContent = ok ? '' : errors[name];
    return ok;
  };
  form.addEventListener('input', e => {
    if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name);
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    status.textContent = '';
    const bad = Object.keys(errors).filter(n => !check(n));
    if (bad.length) { form.elements[bad[0]].focus(); return; }
    const v = n => form.elements[n].value.trim();
    const lines = ['Buongiorno Dott.ssa Gabrieli, vorrei richiedere informazioni.', '', 'Nome e cognome: ' + v('nome'), 'Email: ' + v('email')];
    if (v('telefono')) lines.push('Telefono: ' + v('telefono'));
    lines.push('Motivo del contatto: ' + v('motivo'), '', v('messaggio'));
    const a = document.createElement('a');
    a.href = 'https://wa.me/393315888081?text=' + encodeURIComponent(lines.join('\n'));
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'aprilo da qui';
    a.click();
    status.append('Il messaggio è pronto: completa l\'invio in WhatsApp. Se WhatsApp non si è aperto, ', a, '.');
  });
})();
