(function () {
  const $ = (s, r = document) => r.querySelector(s);
  // Mobile download bar: shown after the hero, hidden near pricing and the footer
  const bar = document.createElement('div'), btn = document.createElement('button');
  bar.className = 'mbar'; btn.type = 'button'; btn.className = 'btn-primary'; bar.append(btn); document.body.append(bar);
  btn.onclick = () => $('.download-btn').click();
  const label = () => btn.textContent = { ar: 'جرّبه مجانًا', fr: 'Essayer gratuitement' }[document.documentElement.lang] || 'Try it free';
  label(); new MutationObserver(label).observe(document.documentElement, { attributeFilter: ['lang'] });
  const show = () => {
    const p = $('#pricing'), r = p && p.getBoundingClientRect();
    const near = (r && r.top < innerHeight && r.bottom > 0) || scrollY + innerHeight > document.body.scrollHeight - 700;
    bar.classList.toggle('on', scrollY > 700 && !near);
  };
  addEventListener('scroll', show, { passive: true }); show();
  // Dialogs: move focus in, keep Tab inside, give focus back on close
  document.querySelectorAll('[role=dialog]').forEach(d => {
    let open = false, last;
    const items = () => [...d.querySelectorAll('a[href],button,input')].filter(e => e.offsetParent);
    new MutationObserver(() => {
      const s = getComputedStyle(d), now = s.display !== 'none' && !d.classList.contains('invisible') && !d.classList.contains('hidden');
      if (now === open) return;
      open = now;
      if (now) { last = document.activeElement; setTimeout(() => items()[0]?.focus(), 60); } else last?.focus?.();
    }).observe(d, { attributes: true, attributeFilter: ['class', 'style'] });
    d.addEventListener('keydown', e => {
      const f = items(); if (e.key !== 'Tab' || !f.length) return;
      const edge = e.shiftKey ? f[0] : f[f.length - 1];
      if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
    });
  });
})();
