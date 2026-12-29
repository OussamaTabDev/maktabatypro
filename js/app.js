document.addEventListener('DOMContentLoaded', async () => {

  // ======================== I18N ENGINE ========================

  function detectLanguage() {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    if (urlLang && ['en', 'fr', 'ar'].includes(urlLang)) {
      window.__shouldPromptLanguage = false;
      return urlLang;
    }
    const stored = localStorage.getItem('maktabaty_lang');
    if (stored && ['en', 'fr', 'ar'].includes(stored)) {
      window.__shouldPromptLanguage = false;
      return stored;
    }
    // No popup on arrival: follow the browser, fall back to Arabic.
    window.__shouldPromptLanguage = false;
    const preferred = (navigator.languages || [navigator.language || ''])
      .map((l) => l.slice(0, 2).toLowerCase())
      .find((l) => ['ar', 'fr', 'en'].includes(l));
    return preferred || 'ar';
  }

  function applyTranslations(translations) {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (translations[key]) {
        if (el.tagName === 'TITLE') {
          document.title = translations[key];
        } else {
          el.innerHTML = translations[key];
        }
      }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (translations[key]) el.placeholder = translations[key];
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(el => {
      const key = el.getAttribute('data-i18n-alt');
      if (translations[key]) el.alt = translations[key];
    });
    document.querySelectorAll('[data-i18n-value]').forEach(el => {
      const key = el.getAttribute('data-i18n-value');
      if (translations[key]) el.value = translations[key];
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      if (translations[key]) el.title = translations[key];
    });
  }

  function setLanguageDirection(lang) {
    if (lang === 'ar') {
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
    } else {
      document.documentElement.dir = 'ltr';
      document.documentElement.lang = lang;
    }
  }

  function updateActiveLangButton(lang) {
    document.querySelectorAll('[data-lang]').forEach(el => {
      el.classList.toggle('text-white', el.getAttribute('data-lang') === lang);
      el.classList.toggle('text-dim', el.getAttribute('data-lang') !== lang);
    });
  }

  async function loadTranslations(lang) {
    try {
      const res = await fetch(`lang/${lang}.json?v=20261229`);
      if (res.ok) return res.json();
    } catch (e) {}
    if (window.__langPack && window.__langPack[lang]) {
      return window.__langPack[lang];
    }
    throw new Error(`Failed to load translations for ${lang}`);
  }

  function updateHeroImage(lang) {
    const img = document.getElementById('heroImage');
    if (!img) return;
    const l = ['ar', 'fr', 'en'].includes(lang) ? lang : 'ar';
    const src = `assets/main_image_${l}.webp`;
    if (img.getAttribute('src') === src) return;
    if (l === 'ar') {
      img.src = src;
      return;
    }
    // _fr / _en may not exist yet — probe first, fall back to _ar
    const probe = new Image();
    probe.onload = () => { img.src = src; };
    probe.onerror = () => { img.src = 'assets/main_image_ar.webp'; };
    probe.src = src;
  }

  window.switchLanguage = async function switchLanguage(lang) {
    localStorage.setItem('maktabaty_lang', lang);
    try {
      currentTranslations = await loadTranslations(lang);
      applyTranslations(currentTranslations);
      setLanguageDirection(lang);
      updateActiveLangButton(lang);
      updateHeroImage(lang);
      if (typeof lucide !== 'undefined' && lucide.createIcons) {
        lucide.createIcons();
      }
      // Refresh the live-demo template selector labels + active panel (labels are baked into the panel HTML)
      if (typeof window.refreshDemoLang === 'function') {
        try { window.refreshDemoLang(); } catch (e) {}
      }
      if (typeof window.refreshFlowLang === 'function') {
        try { window.refreshFlowLang(); } catch (e) {}
      }
      if (typeof window.refreshFxLang === 'function') {
        try { window.refreshFxLang(); } catch (e) {}
      }
    } catch (err) {
      console.error('Language switch failed:', err);
    }
  };

  let currentTranslations = {};

  async function initI18n() {
    const lang = detectLanguage();
    localStorage.setItem('maktabaty_lang', lang);
    try {
      currentTranslations = await loadTranslations(lang);
      applyTranslations(currentTranslations);
      setLanguageDirection(lang);
      updateActiveLangButton(lang);
      updateHeroImage(lang);
    } catch (err) {
      console.error('Initial i18n load failed:', err);
    }

    document.querySelectorAll('[data-lang]').forEach(el => {
      el.addEventListener('click', () => {
        switchLanguage(el.getAttribute('data-lang'));
      });
    });
  }

  // ======================== LANGUAGE PROMPT ========================
  const languagePrompt = document.getElementById('languagePrompt');
  const languagePromptOverlay = document.getElementById('languagePromptOverlay');
  const languagePromptClose = document.getElementById('languagePromptClose');
  const languagePromptKeep = document.getElementById('languagePromptKeep');

  function closeLanguagePrompt() {
    if (!languagePrompt) return;
    languagePrompt.classList.add('invisible', 'opacity-0');
    document.body.style.overflow = '';
  }

  function openLanguagePrompt(force) {
    if (!languagePrompt) return;
    if (!force && !window.__shouldPromptLanguage) return;
    languagePrompt.classList.remove('invisible', 'opacity-0');
    document.body.style.overflow = 'hidden';
  }

  if (languagePromptOverlay) languagePromptOverlay.addEventListener('click', closeLanguagePrompt);
  if (languagePromptClose) languagePromptClose.addEventListener('click', closeLanguagePrompt);
  const navLanguageToggle = document.getElementById('navLanguageToggle');
  if (navLanguageToggle) navLanguageToggle.addEventListener('click', () => {
    if (typeof closeMobileNav === 'function') closeMobileNav();
    openLanguagePrompt(true);
  });
  if (languagePromptKeep) languagePromptKeep.addEventListener('click', () => {
    localStorage.setItem('maktabaty_lang', 'ar');
    closeLanguagePrompt();
  });
  document.querySelectorAll('[data-language-choice]').forEach((button) => {
    button.addEventListener('click', async () => {
      const lang = button.getAttribute('data-language-choice');
      if (!lang) return;
      closeLanguagePrompt();
      await window.switchLanguage(lang);
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLanguagePrompt();
  });

  // ======================== INIT I18N ========================
  await initI18n();
  if (typeof window.refreshFlowLang === 'function') { try { window.refreshFlowLang(); } catch (e) {} }
  if (typeof window.refreshFxLang === 'function') { try { window.refreshFxLang(); } catch (e) {} }
  if (window.__shouldPromptLanguage) window.setTimeout(openLanguagePrompt, 450);

  // ======================== LUCIDE ICONS ========================
  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    lucide.createIcons();
  }

  // ======================== DOWNLOAD CHOOSER ========================
  const downloadChooserModal = document.getElementById('downloadChooserModal');
  const downloadChooserOverlay = document.getElementById('downloadChooserOverlay');
  const closeDownloadChooserBtn = document.getElementById('closeDownloadChooser');
  const versionWrap = document.getElementById('downloadChooserVersionWrap');
  const versionEl = document.getElementById('downloadChooserVersion');

  let latestVersion = null;
  let currentDownloadExt = null;

  async function refreshLatestVersion() {
    if (!versionWrap || !versionEl) return;
    if (latestVersion) {
      versionEl.textContent = 'Latest version: v' + latestVersion;
      versionWrap.style.display = 'inline-flex';
      return;
    }
    try {
      const res = await fetch('https://api.github.com/repos/OussamaTabDev/maktabatypro/releases/latest');
      if (!res.ok) return;
      const release = await res.json();
      if (release && release.tag_name) {
        latestVersion = release.tag_name.replace(/^v/i, '');
        versionEl.textContent = 'Latest version: v' + latestVersion;
        versionWrap.style.display = 'inline-flex';
      }
    } catch (e) {
      // silently keep the badge hidden
    }
  }

  function openDownloadChooser(e) {
    if (e) e.preventDefault();
    closeContactModal();
    refreshLatestVersion();
    downloadChooserModal.classList.remove('invisible', 'opacity-0');
    document.body.style.overflow = 'hidden';
  }

  function closeDownloadChooser() {
    downloadChooserModal.classList.add('invisible', 'opacity-0');
    document.body.style.overflow = '';
  }

  if (closeDownloadChooserBtn) closeDownloadChooserBtn.addEventListener('click', closeDownloadChooser);
  if (downloadChooserOverlay) downloadChooserOverlay.addEventListener('click', closeDownloadChooser);

  async function downloadAsset(ext) {
    currentDownloadExt = ext;
    const options = document.querySelectorAll('.download-option');
    options.forEach(opt => {
      opt.disabled = true;
      opt.classList.add('loading');
    });

    try {
      const res = await fetch('https://api.github.com/repos/OussamaTabDev/maktabatypro/releases/latest');
      const release = await res.json();

      let asset = null;
      if (ext === '.exe') {
        asset = release.assets.find(a => /MaktabatyPro-Setup-.*\.exe$/.test(a.name)) || release.assets.find(a => a.name.endsWith('.exe')) || release.assets.find(a => a.name.endsWith('.msi'));
      } else if (ext === '.win7exe') {
        asset = release.assets.find(a => /MaktabatyPro-Win7-Setup-.*\.exe$/.test(a.name)) || release.assets.find(a => a.name.endsWith('.exe'));
      } else if (ext === '.deb') {
        asset = release.assets.find(a => a.name.endsWith('.deb'));
      } else if (ext === '.AppImage') {
        asset = release.assets.find(a => a.name.endsWith('.AppImage'));
      } else if (ext === '.rpm') {
        asset = release.assets.find(a => a.name.endsWith('.rpm'));
      }

      if (asset) {
        window.location.href = asset.browser_download_url;
      } else {
        window.location.href = release.html_url;
      }
    } catch (err) {
      console.error('Download failed', err);
      window.location.href = 'https://github.com/OussamaTabDev/maktabatypro/releases';
    }

    options.forEach(opt => {
      opt.disabled = false;
      opt.classList.remove('loading');
    });

    closeDownloadChooser();
    openInstallGuide();
  }

  document.querySelectorAll('.download-option').forEach(opt => {
    opt.addEventListener('click', () => downloadAsset(opt.dataset.ext));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDownloadChooser();
  });

  // ======================== INSTALL GUIDE MODAL ========================
  const installGuideModal = document.getElementById('installGuideModal');
  const installGuideOverlay = document.getElementById('installGuideOverlay');
  const closeInstallGuideBtn = document.getElementById('closeInstallGuide');
  const installGuideDoneBtn = document.getElementById('installGuideDone');

  function openInstallGuide() {
    if (!installGuideModal) return;
    const isLinuxDownload = ['.deb', '.AppImage', '.rpm'].includes(currentDownloadExt);
    const windowsGuide = document.getElementById('windowsInstallGuide');
    const linuxGuide = document.getElementById('linuxInstallGuide');
    if (windowsGuide) windowsGuide.hidden = isLinuxDownload;
    if (linuxGuide) linuxGuide.hidden = !isLinuxDownload;
    installGuideModal.classList.remove('invisible', 'opacity-0');
    document.body.style.overflow = 'hidden';
  }

  function closeInstallGuide() {
    if (!installGuideModal) return;
    installGuideModal.classList.add('invisible', 'opacity-0');
    document.body.style.overflow = '';
  }

  if (closeInstallGuideBtn) closeInstallGuideBtn.addEventListener('click', closeInstallGuide);
  if (installGuideDoneBtn) installGuideDoneBtn.addEventListener('click', closeInstallGuide);
  if (installGuideOverlay) installGuideOverlay.addEventListener('click', closeInstallGuide);
  document.querySelectorAll('[data-tutorial-link]').forEach((link) => {
    link.addEventListener('click', closeInstallGuide);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeInstallGuide();
  });

  document.querySelectorAll('.download-btn').forEach(btn => {
    btn.dataset.originalText = btn.innerHTML;
    btn.addEventListener('click', openDownloadChooser);
  });

  // ======================== SCROLL REVEAL ========================
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // ======================== NAV BACKGROUND ========================
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
      nav.style.background = 'rgba(11, 19, 34, 0.9)';
    } else {
      nav.style.background = 'rgba(11, 19, 34, 0.7)';
    }
  });

  // ======================== CONTACT MODAL ========================
  const contactModal = document.getElementById('contactModal');
  const modalOverlay = document.getElementById('modalOverlay');
  const closeModalBtn = document.getElementById('closeModal');

  function openContactModal(e) {
    e.preventDefault();
    contactModal.classList.remove('invisible', 'opacity-0');
    document.body.style.overflow = 'hidden';
  }

  function closeContactModal() {
    contactModal.classList.add('invisible', 'opacity-0');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.get-started-btn').forEach(btn => {
    btn.addEventListener('click', openContactModal);
  });
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeContactModal);
  if (modalOverlay) modalOverlay.addEventListener('click', closeContactModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeContactModal();
  });

  // ======================== SMOOTH SCROLL ========================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') {
        e.preventDefault();
        if (this.classList.contains('download-btn') || this.classList.contains('get-started-btn')) return;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
});
