/* ============================================================
   Aurora Glass — app logic
   - Renders the whole site from a content object
   - Visitor-only site; content is edited directly in content.json
   ============================================================ */

(() => {
  'use strict';

  const STORAGE_KEY = 'aurora-portfolio-content-v1';
  const THEME_KEY = 'aurora-portfolio-theme-v1';

  /* A compact built-in default used when content.json can't be fetched
     (for example when opening index.html directly instead of via localhost). */
  const FALLBACK_CONTENT = {
    schemaVersion: 2,
    meta: {
      name: 'Adhiraj Singh Rathore', role: 'Graphic Designer',
      initials: 'visualsbyadhi', location: 'Lucknow, India', available: true, availabilityText: 'Available for new projects',
      email: 'visualsbyadhi@gmail.com', resumeUrl: '#', brandMark: '✦',
      logoOnDark: '/logo-cream.png', logoOnLight: '/logo-burgundy.png', logoAssetsV1: true,
      accent: '#a3273c', accent2: '#f4e7d2', accent3: '#6d1626', paletteV2: true, portraitV2: true, leftPosterCleared: true, clickHintV1: true, photoLabelsV1: true,
      footerNote: '© 2026 Adhiraj Singh Rathore. All rights reserved.', madeWith: 'Built with ✦ and a lot of coffee'
    },
    nav: [
      { label: 'About', target: '#about' }, { label: 'Skills', target: '#skills' },
      { label: 'Work', target: '#projects' }, { label: 'Journey', target: '#experience' },
      { label: 'Contact', target: '#contact' }
    ],
    hero: {
      eyebrow: "Hey there, I'm",
      description: 'I design and build immersive web experiences where thoughtful design meets clean engineering.',
      primaryCta: 'Explore my work', secondaryCta: "Let's connect"
    },
    about: {
      eyebrow: 'A little about me', title: 'Young maker. Honest prices. Thoughtful work.',
      clickHint: 'click it',
      portrait: '/about-portrait.jpeg',
      paragraphs: [
        "I'm Adhiraj — a 16-year-old designer and developer from Lucknow, India. I build clean, responsive websites and create graphic design work like posters, logos and social creatives.",
        "I'm early in my journey, so my prices are some of the lowest in the market. It isn't about doing less — it's about keeping things simple and personal, so you get original, carefully made work without the big-agency bill.",
        "Every project gets my full attention, from the first sketch to the final pixel. If you're a small business, a creator, or someone with an idea worth putting online, I'd love to build it with you."
      ],
      badges: ['Websites', 'Graphic design', 'Posters', 'Branding'],
      stats: [
        { value: 16, suffix: '', label: 'Years old' }, { value: 100, suffix: '%', label: 'Custom work' },
        { value: 0, suffix: '', label: 'Hidden fees' }
      ]
    },
    aboutPage: {
      eyebrow: 'The person behind the work', title: "Hey, I'm Adhiraj.",
      storyTitle: 'A bit more about me', socialTitle: 'Find me online',
      intro: '',
      gallery: [],
      socials: [
        { label: 'Instagram', icon: '◎', handle: '@visualsbyadhi', url: 'https://instagram.com/visualsbyadhi' },
        { label: 'LinkedIn', icon: 'in', handle: 'linkedin.com/in/visualsbyadhi', url: 'https://linkedin.com/in/visualsbyadhi' },
        { label: 'Gmail', icon: '✉', handle: 'visualsbyadhi@gmail.com', url: 'mailto:visualsbyadhi@gmail.com' },
        { label: 'X', icon: '✕', handle: '@visualsbyadhi', url: 'https://x.com/visualsbyadhi' },
        { label: 'GitHub', icon: '⌥', handle: 'github.com/visualsbyadhi', url: 'https://github.com/visualsbyadhi' }
      ]
    },
    skills: {
      eyebrow: 'My toolkit', title: "Things I'm good at", description: 'A blend of design and technical depth.',
      topics: [
        { id: 'design', name: 'Design', icon: '◈', items: [
          { id: 'graphics', name: 'Graphics', description: '', examples: [] },
          { id: 'website-frontend', name: 'Website Frontend', description: '', examples: [] },
          { id: 'brand-identity', name: 'Brand Identity', description: '', examples: [] }
        ] },
        { id: 'website-developer', name: 'Website Developer', icon: '⌘', items: [] },
        { id: 'custom-video-editor', name: 'Custom Video Editor', icon: '✳', items: [] }
      ]
    },
    projects: {
      eyebrow: 'Selected work', title: "Things I've made",
      description: '',
      items: [
        { id: 'brand-identity', title: '', description: '', category: 'Brand Identity', images: [], link: '', visible: false },
        { id: 'web-frontend', title: '', description: '', category: 'Web Frontend', images: [], link: '', visible: false },
        { id: 'graphics', title: '', description: '', category: 'Graphics', images: [], link: '', visible: false }
      ]
    },
    experience: {
      eyebrow: 'The journey', title: "Where I've been", journeyV2: true,
      items: [
        {
          role: 'Started editing for my Instagram page', company: 'Personal project · Instagram', period: '2023',
          description: 'I began by editing my own photos and short clips for my Instagram page — experimenting with colour, crops, typography and pacing. It started with simple posts and reels, but it taught me how a strong visual identity feels, how people respond to different styles, and how to turn a rough idea into something worth stopping for.',
          tags: ['Instagram', 'Photo editing', 'Reels']
        },
        {
          role: 'Grew the page — more followers, more reach', company: 'Instagram · Creative growth', period: '2024',
          description: 'As the edits got sharper and more consistent, the page started to grow. My posts reached more people, my follower count climbed, and I learned what actually holds attention online — clean composition, clear messaging and a look people can recognise. That feedback loop pushed me to refine my style and edit with an audience in mind.',
          tags: ['Content strategy', 'Reach', 'Visual style']
        },
        {
          role: 'Started editing for clients and friends', company: 'Freelance · Low-cost work', period: '2025',
          description: 'I began taking editing work from friends and small clients at deliberately low prices. Posters, logos, social creatives and short videos — every project was a chance to practise listening, understanding a brief and delivering something personal without a big-agency budget. Those first paid projects taught me reliability just as much as design.',
          tags: ['Freelance', 'Branding', 'Social creatives']
        },
        {
          role: 'Learning AI, web development and design', company: 'Present · Building and practising', period: '2026',
          description: "This year I started exploring AI tools and web development alongside my design work. I'm practising how websites are built — structure, layout, interaction and code — while sharpening my graphic design through daily experiments. The goal is simple: to take an idea from the first sketch all the way to a working, carefully made product.",
          tags: ['AI', 'Web development', 'Graphic design']
        }
      ]
    },
    contact: {
      eyebrow: "Let's make something", title: 'Have an idea? Let’s talk.',
      description: 'My inbox is open. Tell me about your project.', cta: 'Send me an email',
      socials: [
        { label: 'GitHub', icon: '⌥', url: 'https://github.com/visualsbyadhi' },
        { label: 'LinkedIn', icon: '◈', url: 'https://linkedin.com/in/visualsbyadhi' },
        { label: 'X', icon: '✕', url: 'https://x.com/visualsbyadhi' }
      ]
    }
  };

  let DEFAULT_CONTENT = JSON.parse(JSON.stringify(FALLBACK_CONTENT));
  let content = JSON.parse(JSON.stringify(FALLBACK_CONTENT));
  let isUpdating = false;
  let saveTimer = null;
  let sharedTimer = null;
  let sharedSaveFailed = false;
  let lastLocalSave = 0;
  let observers = [];
  // Public editing state removed; content is edited directly in content.json.
  let allSectionsOpen = true;
  let theme = 'dark';
  let swapAnimation = null;
  let galleryIndex = 0;
  let galleryTouchX = null;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const deepClone = (obj) => JSON.parse(JSON.stringify(obj));
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
  /* Text escaping stops attribute breakouts, but not javascript: URLs coming
     from an imported JSON file. Only allow executable-looking data URLs when
     they are one of the image formats the uploader actually produces. */
  const safeUrl = (value, allowImageData = false) => {
    const raw = String(value ?? '').trim();
    if (!raw) return '#';
    if (/[\u0000-\u001F\u007F]/.test(raw)) return '#';
    const lower = raw.toLowerCase();
    if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.startsWith('data:')) {
      return allowImageData && /^data:image\/(png|jpe?g|gif|webp|avif);base64,/i.test(raw) ? raw : '#';
    }
    return raw;
  };
  /* Colours are written straight into CSS custom properties, so keep them to
     plain colour values instead of arbitrary CSS declarations. */
  const safeColor = (value, fallback) => {
    const raw = String(value ?? '').trim();
    return /^(#[0-9a-f]{3,8}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)|hsl\(\s*\d{1,3}\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%\s*\))$/i.test(raw) ? raw : fallback;
  };
  const slug = (value) => String(value ?? '').toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
  const imageSrc = (entry) => safeUrl(typeof entry === 'string' ? entry : (entry && entry.src), true);
  const validImageSrc = (entry) => { const src = imageSrc(entry); return src && src !== '#' ? src : ''; };
  const validHttpUrl = (value) => { const src = safeUrl(value); return /^(https?:\/\/|\/\/)/i.test(src) ? src : ''; };
  const validDocUrl = (value) => { const src = safeUrl(value); return /^(https?:\/\/|\/(?!\/))/i.test(src) ? src : ''; };

  const visibleProjects = () => {
    const list = (content.projects && content.projects.items) || [];
    return list.filter((item) => item && item.visible !== false &&
      Array.isArray(item.images) && item.images.some((image) => !!validImageSrc(image)));
  };

  const galleryPhotos = () => {
    const photos = [];
    visibleProjects().forEach((project, projectIndex) => {
      (project.images || []).forEach((image, imageIndex) => {
        const src = validImageSrc(image);
        if (!src) return;
        const caption = String((image && image.caption) || '') ||
          String(project.title || project.category || '') || `Photo 0${photos.length + 1}`;
        photos.push({
          src, caption,
          title: String(project.title || ''),
          description: String(project.description || ''),
          category: String(project.category || ''),
          link: validHttpUrl(project.link),
          projectIndex, imageIndex
        });
      });
    });
    return photos;
  };

  /* The transparent logo ships in two palette-safe versions: cream marks on the
     burgundy theme, burgundy marks on the cream theme. Both paths stay editable. */
  const logoForTheme = () => {
    const m = content.meta || {};
    const raw = theme === 'light' ? m.logoOnLight : m.logoOnDark;
    return raw ? safeUrl(raw, true) : '';
  };

  const updateLogoMarks = () => {
    const src = logoForTheme();
    $$('img[data-logo-mark]').forEach((img) => {
      if (!src) {
        img.hidden = true;
        return;
      }
      img.hidden = false;
      if (img.getAttribute('src') !== src) img.src = src;
    });
    const brand = $('.brand');
    if (brand) brand.classList.toggle('has-logo', !!src);
  };


  function validContent(obj) {
    return obj && typeof obj === 'object' && obj.meta && obj.hero && obj.projects &&
      (Array.isArray(obj.projects.items) || !!(obj.projects.media && typeof obj.projects.media === 'object'));
  }

  /* Project items are the canonical work structure. Legacy photo slots are
     migrated in memory only; nothing here writes visitor changes back. */
  function normalizeProjects(target) {
    if (!target || !target.projects) return false;
    let changed = false;
    const p = target.projects;
    const defaults = (DEFAULT_CONTENT && DEFAULT_CONTENT.projects) || {};
    if (!Array.isArray(p.items)) {
      const legacy = (p.media && Array.isArray(p.media.photos)) ? p.media.photos : [];
      p.items = legacy.map((photo, i) => ({
        id: slug((photo && photo.caption) || `project-${i + 1}`),
        title: '', description: '',
        category: String((photo && photo.caption) || ''),
        images: [{ src: String((photo && photo.src) || ''), caption: '' }],
        link: '', visible: !!validImageSrc(photo)
      }));
      changed = true;
    }
    const usedIds = new Set();
    p.items = p.items.map((item, i) => {
      if (!item || typeof item !== 'object') {
        changed = true;
        item = { id: `project-${i + 1}`, title: '', description: '', category: '', images: [], link: '', visible: false };
      }
      const next = { ...item };
      if (!next.id) { next.id = slug(next.title || next.category || `project-${i + 1}`); changed = true; }
      if (usedIds.has(next.id)) { next.id = `${next.id}-${i + 1}`; changed = true; }
      usedIds.add(next.id);
      ['title', 'description', 'category', 'link'].forEach((key) => {
        if (typeof next[key] !== 'string') { next[key] = ''; changed = true; }
      });
      if (!Array.isArray(next.images)) {
        const legacySrc = String(next.src || next.image || '');
        next.images = legacySrc ? [{ src: legacySrc, caption: '' }] : [];
        changed = true;
      } else {
        next.images = next.images.map((image) => {
          if (typeof image === 'string') { changed = true; return { src: image, caption: '' }; }
          if (!image || typeof image !== 'object') { changed = true; return { src: '', caption: '' }; }
          const clean = { ...image, src: String(image.src || ''), caption: String(image.caption || '') };
          if (JSON.stringify(clean) !== JSON.stringify(image)) changed = true;
          return clean;
        });
      }
      const wantedVisible = next.visible !== false && next.images.some((image) => !!validImageSrc(image));
      if (next.visible !== wantedVisible) { next.visible = wantedVisible; changed = true; }
      return next;
    });
    if ('media' in p) { delete p.media; changed = true; }
    if ('filters' in p) { delete p.filters; changed = true; }
    if ('videos' in p) { delete p.videos; changed = true; }
    if (/video/i.test(String(p.description || '')) && defaults.description) {
      p.description = defaults.description;
      changed = true;
    }
    return changed;
  }

  function normalizeAboutGallery(target) {
    const p = target && target.aboutPage;
    if (!p) return false;
    let changed = false;
    if (!Array.isArray(p.gallery)) {
      const legacy = Array.isArray(p.extraPhotos) ? p.extraPhotos : [];
      p.gallery = legacy.map((src, i) => ({ src: String(src || ''), caption: `Photo 0${i + 1}` }));
      changed = true;
    }
    p.gallery = p.gallery.map((entry, i) => {
      if (typeof entry === 'string') { changed = true; return { src: entry, caption: `Photo 0${i + 1}` }; }
      if (!entry || typeof entry !== 'object') { changed = true; return { src: '', caption: '' }; }
      const clean = { ...entry, src: String(entry.src || ''), caption: String(entry.caption || '') };
      if (JSON.stringify(clean) !== JSON.stringify(entry)) changed = true;
      return clean;
    });
    while (p.gallery.length < 2) { p.gallery.push({ src: '', caption: '' }); changed = true; }
    if ('extraPhotos' in p) { delete p.extraPhotos; changed = true; }
    if (typeof p.intro !== 'string') { p.intro = ''; changed = true; }
    return changed;
  }

  function normalizeSkills(target) {
    const s = target && target.skills;
    if (!s || !Array.isArray(s.topics)) return false;
    let changed = false;
    s.topics = s.topics.map((topic, i) => {
      if (!topic || typeof topic !== 'object') {
        changed = true;
        topic = { name: String(topic || ''), icon: '✦', items: [] };
      }
      const next = { ...topic };
      if (!next.id) { next.id = slug(next.name || `topic-${i + 1}`); changed = true; }
      if (typeof next.name !== 'string') { next.name = ''; changed = true; }
      if (typeof next.icon !== 'string') { next.icon = '✦'; changed = true; }
      if (!Array.isArray(next.items)) { next.items = []; changed = true; }
      next.items = next.items.map((item, j) => {
        if (typeof item === 'string') {
          changed = true;
          return { id: slug(item || `skill-${j + 1}`), name: item, description: '', examples: [] };
        }
        if (!item || typeof item !== 'object') {
          changed = true;
          return { id: `skill-${j + 1}`, name: '', description: '', examples: [] };
        }
        const clean = { ...item };
        if (!clean.id) { clean.id = slug(clean.name || `skill-${j + 1}`); changed = true; }
        if (typeof clean.name !== 'string') { clean.name = ''; changed = true; }
        if (typeof clean.description !== 'string') { clean.description = ''; changed = true; }
        if (!Array.isArray(clean.examples)) { clean.examples = []; changed = true; }
        return clean;
      });
      return next;
    });
    if ('categories' in s) { delete s.categories; changed = true; }
    return changed;
  }

  function normalizeSocials(target) {
    let changed = false;
    [target && target.contact, target && target.aboutPage].forEach((group) => {
      if (!group || !Array.isArray(group.socials)) return;
      group.socials = group.socials.map((social, i) => {
        if (!social || typeof social !== 'object') {
          changed = true;
          return { id: `social-${i + 1}`, label: String(social || ''), icon: '✦', url: '#' };
        }
        const next = { ...social };
        if (!next.id) { next.id = slug(next.label || `social-${i + 1}`); changed = true; }
        if (typeof next.label !== 'string') { next.label = ''; changed = true; }
        if (typeof next.icon !== 'string') { next.icon = '✦'; changed = true; }
        if (typeof next.url !== 'string') { next.url = '#'; changed = true; }
        return next;
      });
    });
    return changed;
  }

  function loadStored() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return validContent(parsed) ? parsed : null;
    } catch (_) { return null; }
  }

  function applyChrome() {
    const m = content.meta;
    const root = document.documentElement.style;
    const light = theme === 'light';
    /* Light mode keeps burgundy as the accent; its second/third slots become
       burgundy shades too, so nothing cream disappears against a cream page. */
    root.setProperty('--accent', safeColor(m.accent, '#a3273c'));
    root.setProperty('--accent-2', safeColor(light ? m.accent3 : m.accent2, light ? '#6d1626' : '#f4e7d2'));
    root.setProperty('--accent-3', safeColor(light ? m.accent : m.accent3, light ? '#a3273c' : '#6d1626'));

    document.title = `${m.name || 'Portfolio'} — ${m.role || 'Graphic Designer'}`;
    const themeColor = $('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute('content', theme === 'light' ? '#f4e7d2' : '#1a080e');

    $('#brandMark').textContent = m.brandMark || '✦';
    $('#brandName').textContent = m.name || 'Portfolio';
    updateLogoMarks();
    $('#nav').innerHTML = (content.nav || []).map((n) => {
      const url = safeUrl(n.target || '#');
      const external = !url.startsWith('#');
      return `<a href="${esc(url)}"${external ? ' target="_blank" rel="noopener"' : ''}>${esc(n.label || 'Link')}</a>`;
    }).join('');
    onScroll();
  }

  /* ---------------- Site rendering ---------------- */

  /* Rendered logo marks have no src here; applyChrome() fills in the theme's
     transparent asset so every placement stays in sync with the toggle. */
  const logoImg = (cls) => `<img class="brand-logo ${cls}" data-logo-mark alt="" aria-hidden="true" />`;

  function heroHTML() {
    const m = content.meta;
    return `
      <section class="section hero" id="home">
        <a class="wordmark-link" href="#about" aria-label="Go to my details">
          <span class="wordmark">${esc(m.initials || 'visualsbyadhi')}</span>
        </a>
      </section>`;
  }

  function aboutHTML() {
    const a = content.about;
    const hintParts = String(a.clickHint || 'click it').trim().split(/\s+/);
    const hintLeft = hintParts[0] || 'click';
    const hintRight = hintParts[1] || 'it';
    const title = String(a.title || '');
    const cut = title.indexOf('.');
    const titleHTML = cut > -1
      ? `<span class="about-title-accent">${esc(title.slice(0, cut + 1))}</span>${esc(title.slice(cut + 1))}`
      : esc(title);
    const imageSlot = (path, src, label, cls, openPage) => {
      const inner = src
        ? `<img src="${esc(safeUrl(src, true))}" alt="${esc(label)}" />`
        : `<span class="slot-placeholder"><span class="slot-plus">+</span><span>${esc(label)}</span></span>`;
      return openPage
        ? `<button type="button" class="image-slot ${cls}" data-open-about="1" title="Open my about page" aria-label="Open my about page">${inner}</button>`
        : `<span class="image-slot ${cls}" aria-hidden="true">${inner}</span>`;
    };
    return `
      <section class="section" id="about">
        <div class="section-head about-head reveal">
          <div class="about-tab-row">
            <p class="eyebrow about-tab"><span class="about-tab-dot"></span>${esc(a.eyebrow || 'About')}<span class="about-tab-spark">✦</span></p>
            <span class="about-tab-rule" aria-hidden="true"></span>
            ${logoImg('about-head-logo')}
          </div>
          <h2 class="about-heading">${titleHTML}</h2>
        </div>
        <div class="about-grid">
          <div class="glass about-card reveal">
            <span class="click-hint" aria-hidden="true">${esc(hintLeft + ' ' + hintRight)}</span>
            <span class="click-hint click-hint-left" aria-hidden="true">${esc(hintLeft)}</span>
            <span class="click-hint click-hint-right" aria-hidden="true">${esc(hintRight)}</span>
            ${imageSlot('about.portrait', a.portrait, 'Your photo', 'portrait-slot', true)}
          </div>
        </div>
      </section>`;
  }

  function aboutPageHTML() {
    const a = content.about, p = content.aboutPage || {}, m = content.meta;
    const gallery = Array.isArray(p.gallery) ? p.gallery : [];
    const paragraphs = (a.paragraphs || []).map((x) => `<p>${esc(x)}</p>`).join('');
    const socials = (p.socials || []).map((s) => {
      const url = String(s.url || '#');
      const external = /^https?:\/\//i.test(url);
      return `<a class="ap-social" href="${esc(safeUrl(url))}" ${external ? 'target="_blank" rel="noopener"' : ''}>
        <span class="ap-social-icon">${esc(s.icon || '✦')}</span>
        <span class="ap-social-text"><strong>${esc(s.label || '')}</strong><small>${esc(s.handle || '')}</small></span>
        <span class="ap-social-arrow">↗</span>
      </a>`;
    }).join('');
    return `
      <div class="ap-inner">
        ${logoImg('ap-brand-logo')}
        <div class="ap-hero">
          <div class="ap-portrait-stage">
            ${[0, 1].map((i) => {
              const src = validImageSrc(gallery[i]);
              const hint = `Photo 0${i + 1}`;
              return `
              <span class="image-slot ap-slide-slot ${i === 0 ? 'ap-slide-left' : 'ap-slide-right'} ${src ? 'has-photo' : ''}"
                aria-hidden="true">
                ${src ? `<img src="${esc(safeUrl(src, true))}" alt="Photo 0${i + 1}" />`
                  : `<span class="slot-placeholder"><span class="slot-plus">+</span><span>Photo 0${i + 1}</span></span>`}
              </span>`;
            }).join('')}
            <div class="ap-portrait">
              ${a.portrait ? `<img src="${esc(safeUrl(a.portrait, true))}" alt="${esc(m.name || '')}" />`
                : `<span class="ap-portrait-empty"><span>+</span><small>Your photo</small></span>`}
            </div>
          </div>
          <div class="ap-intro">
            <p class="eyebrow">${esc(p.eyebrow || 'About me')}</p>
            <h1>${esc(p.title || m.name || 'About me')}</h1>
            <p class="ap-meta-line">${esc(m.name || '')} <span>·</span> ${esc(m.role || '')} <span>·</span> ${esc(m.location || '')}</p>
            <p class="ap-lead">${esc(String(p.intro || (a.paragraphs || [])[0] || ''))}</p>
            <div class="ap-chip-row">
              ${(a.badges || []).map((b) => `<span class="chip">${esc(b)}</span>`).join('')}
            </div>
          </div>
        </div>
        <div class="ap-columns">
          <div class="ap-story">
            <h2>${esc(p.storyTitle || 'A bit more about me')}</h2>
            ${paragraphs}
          </div>
          <aside class="ap-side">
            <div class="ap-stats">
              ${(a.stats || []).map((s) => `
                <div class="ap-stat">
                  <strong>${esc(String(s.value ?? 0))}${esc(s.suffix || '')}</strong>
                  <span>${esc(s.label || '')}</span>
                </div>`).join('')}
            </div>
            <div class="ap-social-block">
              <h2>${esc(p.socialTitle || 'Find me online')}</h2>
              <div class="ap-socials">${socials}</div>
            </div>
          </aside>
        </div>
        <footer class="ap-footer">${esc(m.footerNote || '')}</footer>
      </div>`;
  }

  function skillsHTML() {
    const s = content.skills;
    return `
      <section class="section" id="skills">
        <div class="section-head reveal">
          <p class="eyebrow">${esc(s.eyebrow || 'Skills')}</p>
          <h2>${esc(s.title || '')}</h2>
          <p>${esc(s.description || '')}</p>
        </div>
        <div class="skills-grid">
          <div class="glass skill-card skills-single reveal">
            ${(s.topics || []).map((topic) => `
              <div class="skills-topic">
                <div class="skill-card-head"><span class="skill-icon">${esc(topic.icon || '✦')}</span><h3>${esc(topic.name || '')}</h3></div>
                ${(topic.items || []).length ? `
                  <div class="skills-subitems">
                    ${(topic.items || []).map((item) => {
                      const name = typeof item === 'string' ? item : (item.name || '');
                      const meta = typeof item === 'string' ? '' : [
                        item.description || '',
                        ...(Array.isArray(item.examples) ? item.examples : []).map((ex) => typeof ex === 'string' ? ex : ((ex && ex.name) || ''))
                      ].filter(Boolean).join(' — ');
                      return `<span${meta ? ` title="${esc(meta)}"` : ''}>${esc(name)}</span>`;
                    }).join('')}
                  </div>` : ''}
              </div>`).join('')}
          </div>
        </div>
      </section>`;
  }

  function sectionSpacerHTML() {
    return `\n      <div class="section-spacer" aria-hidden="true"></div>`;
  }

  function projectsHTML() {
    const p = content.projects || {};
    const projects = visibleProjects();
    const photos = galleryPhotos();
    const tiles = projects.map((project, projectIndex) => {
      const src = validImageSrc(project.images && project.images[0]);
      const label = project.title || project.category || '';
      const description = project.description || '';
      const link = validHttpUrl(project.link);
      const galleryIndex = photos.findIndex((photo) => photo.projectIndex === projectIndex && photo.imageIndex === 0);
      return `
        <div class="media-tile glass reveal photo-tile is-filled">
          <div class="media-slot-label">${esc(label)}</div>
          <div class="media-frame" data-gallery-index="${galleryIndex}" role="button" tabindex="0"
            ${description ? `title="${esc(description)}" aria-label="${esc(description)}"` : 'title="View photo"'}>
            <img src="${esc(src)}" alt="${esc(label)}" loading="lazy" />
          </div>
          <div class="media-caption">
            <span class="media-view-hint">Click to view</span>
            ${link ? `<a class="media-change" href="${esc(link)}" target="_blank" rel="noopener">Visit ↗</a>` : ''}
          </div>
        </div>`;
    }).join('');
    return `
      <section class="section" id="projects">
        <div class="section-head reveal">
          <p class="eyebrow">${esc(p.eyebrow || 'Work')}</p>
          <h2>${esc(p.title || '')}</h2>
          ${p.description ? `<p>${esc(p.description)}</p>` : ''}
        </div>
        <div class="media-group">
          <div class="media-grid">
            ${tiles}
          </div>
        </div>
      </section>`;
  }

  function experienceHTML() {
    const e = content.experience;
    return `
      <section class="section" id="experience">
        <div class="section-head reveal">
          <p class="eyebrow">${esc(e.eyebrow || 'Journey')}</p>
          <h2>${esc(e.title || '')}</h2>
        </div>
        <div class="timeline">
          ${(e.items || []).map((x) => `
            <div class="timeline-item reveal">
              <div class="timeline-dot"></div>
              <div class="glass timeline-card">
                <span class="period">${esc(x.period || '')}</span>
                <h3>${esc(x.role || '')}</h3>
                <p class="company">${esc(x.company || '')}</p>
                <p>${esc(x.description || '')}</p>
                <div class="project-tags">${(x.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>
              </div>
            </div>`).join('')}
        </div>
      </section>`;
  }

  function contactHTML() {
    const c = content.contact, m = content.meta;
    const resume = validDocUrl(m.resumeUrl);
    return `
      <section class="section contact" id="contact">
        <div class="glass contact-card reveal">
          ${logoImg('contact-logo')}
          <p class="eyebrow">${esc(c.eyebrow || 'Contact')}</p>
          <h2>${esc(c.title || '')}</h2>
          <p>${esc(c.description || '')}</p>
          <div class="contact-actions">
            <a class="btn btn-primary" href="mailto:${esc(m.email || '')}"><span>${esc(c.cta || 'Say hello')}</span><span class="btn-arrow">↗</span></a>
            <button class="btn btn-ghost copy-btn" id="copyEmail">${esc(m.email || '')} <span>Copy</span></button>
            ${resume ? `<a class="btn btn-ghost" href="${esc(resume)}" target="_blank" rel="noopener">Résumé ↗</a>` : ''}
          </div>
          <div class="contact-socials">
            ${(c.socials || []).map((s) => `<a class="social-pill" href="${esc(safeUrl(s.url || '#'))}" target="_blank" rel="noopener"><span>${esc(s.icon || '✦')}</span>${esc(s.label || '')}</a>`).join('')}
          </div>
        </div>
        <footer class="footer">
          <span>${esc(m.footerNote || '')}</span>
          ${logoImg('footer-logo')}
          <span>${esc(m.madeWith || '')}</span>
        </footer>
      </section>`;
  }

  function renderSite() {
    const savedY = window.scrollY;
    isUpdating = true;
    const app = $('#app');
    app.innerHTML = heroHTML() + aboutHTML() + skillsHTML() + sectionSpacerHTML() + projectsHTML() + experienceHTML() + contactHTML();
    if ($('#aboutPage').classList.contains('open')) renderAboutPage();
    applyChrome();
    setupSiteInteractions();
    requestAnimationFrame(() => {
      window.scrollTo({ top: savedY, behavior: 'instant' });
      setTimeout(() => { isUpdating = false; }, 60);
    });
  }

  function setupSiteInteractions() {
    observers.forEach((o) => o.disconnect());
    observers = [];

    const revealEls = $$('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('in'); revealObserver.unobserve(entry.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    revealEls.forEach((el) => { if (isUpdating) el.classList.add('in'); else revealObserver.observe(el); });
    observers.push(revealObserver);

    const fillObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('filled'); fillObserver.unobserve(entry.target); }
      });
    }, { threshold: 0.3 });
    $$('.skill-fill').forEach((el) => { if (isUpdating) el.classList.add('filled'); else fillObserver.observe(el); });
    observers.push(fillObserver);

    const statObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { animateStat(entry.target); statObserver.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    $$('[data-stat]').forEach((el) => { if (isUpdating) el.textContent = (el.dataset.target || '0') + (el.dataset.suffix || ''); else statObserver.observe(el); });
    observers.push(statObserver);

    bindImageSlots(document);
    bindMediaSlots(document);

    const copyBtn = $('#copyEmail');
    if (copyBtn) copyBtn.addEventListener('click', async () => {
      const email = content.meta.email || '';
      try {
        await navigator.clipboard.writeText(email);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = email; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (__) {}
        ta.remove();
      }
      const label = $('span', copyBtn);
      if (label) { label.textContent = 'Copied!'; setTimeout(() => { label.textContent = 'Copy'; }, 1800); }
      toast('Email copied to clipboard');
    });
  }

  function animateStat(el) {
    const target = Number(el.dataset.target) || 0;
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* Shared by the main page and the full-page About view. */
  function bindImageSlots(scope) {
    $$('.image-slot', scope).forEach((slot) => {
      if (slot.dataset.bound) return;
      slot.dataset.bound = '1';
      slot.addEventListener('click', () => {
        if (slot.dataset.openAbout) { openAboutPage(); }
        // Public site is view-only; image upload/swap editing is disabled.
      });
    });
  }

  /* ---------------- Media slots: 3 photos ---------------- */

  function bindMediaSlots(scope) {
    $$('.media-tile.is-filled .media-frame', scope).forEach((el) => {
      if (el.dataset.mediaBound) return;
      el.dataset.mediaBound = '1';
      const activate = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const index = Number(el.dataset.galleryIndex);
        if (Number.isInteger(index) && index > -1 && index < galleryPhotos().length) openGallery(index);
      };
      el.addEventListener('click', activate);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') activate(e);
      });
    });
  }
  function closeModal() {
    const root = $('#modalRoot');
    root.classList.remove('open');
    root.innerHTML = '';
    syncOverlayLock();
  }

  /* Full-screen gallery for the three photo slots. Works with mouse, keyboard
     arrows and touch swipes, and reuses the same editable photos on every screen. */
  function openGallery(index = 0) {
    const photos = galleryPhotos();
    const root = $('#galleryRoot');
    if (!root || !photos.length) return;
    galleryIndex = Math.min(Math.max(index, 0), photos.length - 1);
    root.innerHTML = `
      <div class="gallery-backdrop" data-gallery-close></div>
      <div class="gallery-card glass" role="dialog" aria-modal="true" aria-label="Photo gallery">
        <button class="gallery-close" type="button" data-gallery-close aria-label="Close gallery">✕</button>
        <div class="gallery-stage">
          <button class="gallery-nav gallery-prev" type="button" data-gallery-prev aria-label="Previous photo">‹</button>
          <img class="gallery-image" alt="" />
          <button class="gallery-nav gallery-next" type="button" data-gallery-next aria-label="Next photo">›</button>
        </div>
        <div class="gallery-meta">
          <span class="gallery-caption"></span>
          <span class="gallery-counter"></span>
        </div>
        <div class="gallery-dots" role="tablist" aria-label="Choose photo"></div>
        <p class="gallery-hint">Swipe or use the arrow keys to browse</p>
      </div>`;
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    syncOverlayLock();

    $$('[data-gallery-close]', root).forEach((el) => el.addEventListener('click', closeGallery));
    $('[data-gallery-prev]', root).addEventListener('click', () => showGalleryPhoto(galleryIndex - 1));
    $('[data-gallery-next]', root).addEventListener('click', () => showGalleryPhoto(galleryIndex + 1));
    const dots = $('.gallery-dots', root);
    photos.forEach((photo, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'gallery-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Show ${photo.caption}`);
      dot.addEventListener('click', () => showGalleryPhoto(i));
      dots.appendChild(dot);
    });

    const stage = $('.gallery-stage', root);
    stage.addEventListener('touchstart', (e) => {
      galleryTouchX = e.changedTouches[0].screenX;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (galleryTouchX === null) return;
      const dx = e.changedTouches[0].screenX - galleryTouchX;
      galleryTouchX = null;
      if (Math.abs(dx) > 35) showGalleryPhoto(galleryIndex + (dx < 0 ? 1 : -1));
    }, { passive: true });

    updateGalleryView();
  }

  function showGalleryPhoto(index) {
    const photos = galleryPhotos();
    if (!photos.length) { closeGallery(); return; }
    galleryIndex = ((index % photos.length) + photos.length) % photos.length;
    updateGalleryView();
  }

  function updateGalleryView() {
    const root = $('#galleryRoot');
    const photos = galleryPhotos();
    if (!root || !photos.length || !root.classList.contains('open')) return;
    const photo = photos[galleryIndex];
    const img = $('.gallery-image', root);
    img.classList.remove('is-swapping');
    void img.offsetWidth;
    img.src = photo.src;
    img.alt = photo.caption;
    img.classList.add('is-swapping');
    const caption = $('.gallery-caption', root);
    caption.textContent = photo.caption;
    caption.title = photo.description || '';
    $('.gallery-counter', root).textContent = `${galleryIndex + 1} / ${photos.length}`;
    $$('.gallery-dot', root).forEach((dot, i) => {
      dot.classList.toggle('active', i === galleryIndex);
      dot.setAttribute('aria-selected', String(i === galleryIndex));
    });
    const single = photos.length < 2;
    $('.gallery-prev', root).hidden = single;
    $('.gallery-next', root).hidden = single;
    $('.gallery-hint', root).hidden = single;
  }

  function closeGallery() {
    const root = $('#galleryRoot');
    if (!root) return;
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
    galleryTouchX = null;
    syncOverlayLock();
  }

  function syncOverlayLock() {
    const anyOpen = $('#modalRoot').classList.contains('open') ||
      $('#galleryRoot').classList.contains('open') || $('#aboutPage').classList.contains('open');
    document.body.style.overflow = anyOpen ? 'hidden' : '';
  }

  function renderAboutPage() {
    const root = $('#aboutPageContent');
    if (!root) return;
    const wasRevealed = !!$('#aboutPage .ap-portrait-stage.revealed');
    root.innerHTML = aboutPageHTML();
    updateLogoMarks();
    bindImageSlots(root);
    const stage = $('#aboutPage .ap-portrait-stage');
    if (stage && wasRevealed) stage.classList.add('revealed');
    if (swapAnimation !== null) {
      const side = swapAnimation;
      swapAnimation = null;
      const center = $('#aboutPage .ap-portrait');
      const slot = $(`#aboutPage .ap-slide-${side === 0 ? 'left' : 'right'}`);
      if (center) center.classList.add(side === 0 ? 'swap-from-left' : 'swap-from-right');
      if (slot) slot.classList.add('swap-out');
    }
  }

  function openAboutPage() {
    renderAboutPage();
    const root = $('#aboutPage');
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    root.scrollTop = 0;
    syncOverlayLock();
    const stage = $('#aboutPage .ap-portrait-stage');
    if (stage && !stage.classList.contains('revealed')) {
      requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('revealed')));
    }
  }

  function closeAboutPage() {
    const root = $('#aboutPage');
    root.classList.remove('open');
    const stage = $('#aboutPage .ap-portrait-stage');
    if (stage) stage.classList.remove('revealed');
    root.setAttribute('aria-hidden', 'true');
    syncOverlayLock();
  }

  // Content Studio UI and editor actions removed; owner edits are made in content.json.

  /* ---------------- Light / dark theme ---------------- */

  function applyTheme(next) {
    theme = next === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}

    const btn = $('#themeBtn');
    if (btn) {
      const label = theme === 'dark'
        ? 'Switch to light theme (ivory cream)'
        : 'Switch to dark theme (burgundy)';
      btn.textContent = theme === 'dark' ? '☀' : '☾';
      btn.title = label;
      btn.setAttribute('aria-label', label);
    }
    applyChrome();
  }

  function toggleTheme() {
    applyTheme(theme === 'dark' ? 'light' : 'dark');
    toast(theme === 'dark' ? 'Dark theme — burgundy' : 'Light theme — ivory cream');
  }

  /* ---------------- Global bits ---------------- */

  function toast(message) {
    const stack = $('#toasts');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span class="toast-icon">✦</span><span>${esc(message)}</span>`;
    stack.appendChild(el);
    setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 320);
    }, 2800);
  }

  function onScroll() {
    const scroller = document.scrollingElement || document.documentElement;
    /* The embedded mobile preview scrolls <body>, other browsers scroll the root.
       Read both so the top bar never disappears just because the scroller changed. */
    const y = window.scrollY || scroller.scrollTop || document.body.scrollTop || 0;
    const max = Math.max(scroller.scrollHeight, document.body.scrollHeight) - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
    $('#scrollProgress').style.width = pct + '%';
    const scrolled = y > 24;
    $('#topbar').classList.toggle('scrolled', scrolled);
    document.body.classList.toggle('scrolled', scrolled);

    let current = '';
    $$('section[id]').forEach((section) => {
      if (section.getBoundingClientRect().top <= 160) current = section.id;
    });
    $$('#nav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
    document.body.classList.toggle('on-about', current === 'about');
  }

  function bindGlobalEvents() {
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('resize', onScroll);

    /* If an imported logo path is broken, quietly fall back to the ✦ brand mark. */
    document.addEventListener('error', (e) => {
      if (!e.target || !e.target.matches || !e.target.matches('img[data-logo-mark]')) return;
      e.target.hidden = true;
      const brand = $('.brand');
      if (brand && !$$('img[data-logo-mark]:not([hidden])').length) brand.classList.remove('has-logo');
    }, true);

    window.addEventListener('mousemove', (e) => {
      if (e.pointerType === 'touch') return;
      const glow = $('#cursorGlow');
      glow.style.transform = `translate(${e.clientX - 160}px, ${e.clientY - 160}px)`;
      glow.classList.add('visible');
      const root = document.documentElement.style;
      root.setProperty('--cx', e.clientX + 'px');
      root.setProperty('--cy', e.clientY + 'px');
      root.setProperty('--mx', String((e.clientX / window.innerWidth - .5) * 2));
      root.setProperty('--my', String((e.clientY / window.innerHeight - .5) * 2));
      const coord = $('#hudCoord');
      if (coord) coord.textContent = `${String(e.clientX).padStart(3, '0')} · ${String(e.clientY).padStart(3, '0')}`;
    }, { passive: true });
    document.addEventListener('mouseleave', () => $('#cursorGlow').classList.remove('visible'));

    $('#themeBtn').addEventListener('click', toggleTheme);

    $('#aboutPageClose').addEventListener('click', closeAboutPage);
    $('#aboutPage').addEventListener('click', (e) => { if (e.target.id === 'aboutPage') closeAboutPage(); });

    const closeMobileNav = () => {
      $('#nav').classList.remove('open');
      $('#menuBtn').setAttribute('aria-expanded', 'false');
    };
    $('#menuBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      const open = $('#nav').classList.toggle('open');
      $('#menuBtn').setAttribute('aria-expanded', String(open));
    });
    $('#nav').addEventListener('click', (e) => {
      if (e.target.tagName === 'A') closeMobileNav();
    });
    document.addEventListener('click', (e) => {
      if (!$('#nav').classList.contains('open')) return;
      if ($('#nav').contains(e.target) || $('#menuBtn').contains(e.target)) return;
      closeMobileNav();
    });

    document.addEventListener('keydown', (e) => {
      if ($('#galleryRoot').classList.contains('open')) {
        if (e.key === 'Escape') { e.preventDefault(); closeGallery(); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); showGalleryPhoto(galleryIndex + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); showGalleryPhoto(galleryIndex - 1); }
        return;
      }
      if (e.key === 'Escape') {
        if ($('#nav').classList.contains('open')) closeMobileNav();
        else if ($('#modalRoot').classList.contains('open')) closeModal();
        else if ($('#aboutPage').classList.contains('open')) closeAboutPage();
      }
    });
  }

  /* Keeps any saved edits while replacing the old sample identity and copy. */
  const LEGACY_SWAPS = [
    ['Alex Rivera', 'Adhiraj Singh Rathore'],
    ['alexrivera', 'adhirajsingh'],
    ['Creative Developer & Designer', 'Graphic Designer'],
    ['Creative Developer', 'Graphic Designer'],
    ['San Francisco, CA', 'Lucknow, India'],
    ['hello@adhirajsingh.dev', 'visualsbyadhi@gmail.com'],
    ['hello@alexrivera.dev', 'visualsbyadhi@gmail.com'],
    ['Designing with intent. Building with curiosity.', 'Young maker. Honest prices. Thoughtful work.'],
    ["I'm a creative developer who cares about the small details — the ease of a hover, the rhythm of a transition, the feeling that a website was made for a human.", "I'm Adhiraj — a 16-year-old designer and developer from Lucknow, India. I build clean, responsive websites and create graphic design work like posters, logos and social creatives."],
    ["Over the last six years I've shipped products for startups, studios, and brands. I move comfortably between design tools and code, which means ideas don't get lost in translation.", "I'm early in my journey, so my prices are some of the lowest in the market. It isn't about doing less — it's about keeping things simple and personal, so you get original, carefully made work without the big-agency bill."],
    ["When I'm not building, you'll find me experimenting with generative art, chasing good light with a camera, or making an unreasonable number of coffee.", "Every project gets my full attention, from the first sketch to the final pixel. If you're a small business, a creator, or someone with an idea worth putting online, I'd love to build it with you."]
  ];

  function replaceOldIdentity(node) {
    if (typeof node === 'string') {
      return LEGACY_SWAPS.reduce((out, [from, to]) => out.split(from).join(to), node);
    }
    if (Array.isArray(node)) return node.map(replaceOldIdentity);
    if (node && typeof node === 'object') {
      Object.keys(node).forEach((key) => { node[key] = replaceOldIdentity(node[key]); });
    }
    return node;
  }

  async function boot() {
    try {
      const response = await fetch('content.json', { cache: 'no-store' });
      if (response.ok) {
        const parsed = await response.json();
        if (validContent(parsed)) DEFAULT_CONTENT = parsed;
      }
    } catch (_) { /* running from file:// — use the built-in fallback */ }

    /* The API is the shared source of truth when the local server is running.
       A never-customised store keeps any edits already in this browser. */
    let serverContent = null;
    if (/^https?:$/.test(location.protocol)) {
      try {
        const response = await fetch('/api/content', { cache: 'no-store' });
        if (response.ok) {
          const data = await response.json();
          if (validContent(data.content)) serverContent = data.content;
        }
      } catch (_) {}
    }
    const storedContent = loadStored();
    /* Once the shared store exists, it wins — a stale localStorage copy from
       before the backend must never overwrite it. */
    content = serverContent || storedContent || deepClone(DEFAULT_CONTENT);
    replaceOldIdentity(content);
    /* The top "Let's talk" button is gone — drop its stale editable field. */
    if (content.meta && 'topCta' in content.meta) {
      delete content.meta.topCta;
    }
    /* Dribbble is no longer one of the contact links. */
    if (content.contact && Array.isArray(content.contact.socials)) {
      content.contact.socials = content.contact.socials.filter(
        (s) => !/dribbble/i.test(String((s && (s.label || s.url)) || ''))
      );
    }
    /* Replace the old agency-style timeline with the real 2023–2026 journey. */
    if (content.experience && !content.experience.journeyV2) {
      content.experience.items = deepClone(DEFAULT_CONTENT.experience.items);
      content.experience.journeyV2 = true;
    }
    /* Make sure older saved content has the new about-image slots. */
    if (content.about) {
      const a = content.about;
      const oldBadges = ['Design systems', 'Frontend architecture', 'Motion', 'Prototyping'];
      const oldStats = [
        { value: 6, suffix: '+', label: 'Years creating' }, { value: 48, suffix: '', label: 'Projects shipped' },
        { value: 17, suffix: '', label: 'Happy clients' }, { value: 12, suffix: '', label: 'Awards & features' }
      ];
      if (JSON.stringify(a.badges) === JSON.stringify(oldBadges)) a.badges = ['Websites', 'Graphic design', 'Posters', 'Branding'];
      if (JSON.stringify(a.stats) === JSON.stringify(oldStats)) a.stats = [
        { value: 16, suffix: '', label: 'Years old' }, { value: 100, suffix: '%', label: 'Custom work' },
        { value: 0, suffix: '', label: 'Hidden fees' }
      ];
      if (typeof a.portrait !== 'string') a.portrait = '';
      /* The About section no longer has poster slots — drop any saved ones. */
      if ('posters' in a) delete a.posters;
    }
    /* Add the supplied centre portrait once; never overwrite a photo chosen later. */
    if (!content.meta || !content.meta.portraitV2) {
      if (content.about && !content.about.portrait && DEFAULT_CONTENT.about && DEFAULT_CONTENT.about.portrait) {
        content.about.portrait = DEFAULT_CONTENT.about.portrait;
      }
      content.meta.portraitV2 = true;
    }
    /* Older saved content needs the standalone about-page data. */
    if (!content.aboutPage || !Array.isArray(content.aboutPage.socials)) {
      content.aboutPage = deepClone(DEFAULT_CONTENT.aboutPage);
    }
    /* Add X and GitHub to both social lists. Existing custom URLs are kept;
       only the old generic placeholders are replaced with the real profiles. */
    if (!content.socialsV2) {
      const wanted = [
        { label: 'X', icon: '✕', handle: '@visualsbyadhi', url: 'https://x.com/visualsbyadhi',
          match: /^x(\s*\/\s*twitter)?$/i, placeholder: /^https?:\/\/(www\.)?(x\.com|twitter\.com)\/?$/i },
        { label: 'GitHub', icon: '⌥', handle: 'github.com/visualsbyadhi', url: 'https://github.com/visualsbyadhi',
          match: /^github$/i, placeholder: /^https?:\/\/(www\.)?github\.com\/?$/i }
      ];
      [content.contact, content.aboutPage].forEach((group) => {
        if (!group || !Array.isArray(group.socials)) return;
        wanted.forEach((want) => {
          const found = group.socials.find((s) => want.match.test(String((s && s.label) || '')));
          if (!found) {
            const entry = { label: want.label, icon: want.icon, url: want.url };
            if (group === content.aboutPage) entry.handle = want.handle;
            group.socials.push(entry);
          } else {
            if (want.placeholder.test(String(found.url || ''))) found.url = want.url;
            if (group === content.aboutPage && !found.handle) found.handle = want.handle;
          }
        });
      });
      content.socialsV2 = true;
    }
    /* Normalize the predictable Phase 2 structure in memory. */
    normalizeProjects(content);
    normalizeAboutGallery(content);
    normalizeSkills(content);
    normalizeSocials(content);
    content.schemaVersion = 2;
    /* One-time update for anyone who saved the old "AR" default. */
    if (content.meta && (!content.meta.initials || content.meta.initials === 'AR')) {
      content.meta.initials = 'visualsbyadhi';
    }
    /* One-time palette refresh: deep crimson burgundy + warm ivory cream only.
       Clears the old beige/maroon/sage (and any older) saved palette once, then
       leaves any colours chosen in content.json alone. */
    if (content.meta && !content.meta.paletteV2) {
      Object.assign(content.meta, {
        accent: '#a3273c',
        accent2: '#f4e7d2',
        accent3: '#6d1626',
        paletteV2: true
      });
    }
    /* Add the faint calligraphy hint behind the About picture once. */
    if (content.meta && !content.meta.clickHintV1) {
      if (content.about && !content.about.clickHint) content.about.clickHint = 'click it';
      content.meta.clickHintV1 = true;
    }
    /* Label the three photo slots once, without overwriting custom captions. */
    if (content.meta && !content.meta.photoLabelsV1) {
      const labels = ['Brand Identity', 'Web Frontend', 'Graphics'];
      const photos = content.projects && content.projects.media && content.projects.media.photos;
      if (Array.isArray(photos)) {
        photos.forEach((photo, i) => {
          if (!photo || !photo.caption || /^Photo 0?\d+$/i.test(photo.caption)) {
            if (!photo) photos[i] = photo = { src: '', caption: '' };
            photo.caption = labels[i] || `Photo 0${i + 1}`;
          }
        });
      }
      content.meta.photoLabelsV1 = true;
    }
    /* Add the two theme-aware transparent logo assets once. Existing custom
       paths are kept; only missing fields are filled from the defaults. */
    if (content.meta && !content.meta.logoAssetsV1) {
      const defaults = (DEFAULT_CONTENT && DEFAULT_CONTENT.meta) || {};
      if (!content.meta.logoOnDark) content.meta.logoOnDark = defaults.logoOnDark || '/logo-cream.png';
      if (!content.meta.logoOnLight) content.meta.logoOnLight = defaults.logoOnLight || '/logo-burgundy.png';
      content.meta.logoAssetsV1 = true;
    }
    let savedTheme = 'dark';
    try { savedTheme = localStorage.getItem(THEME_KEY) || 'dark'; } catch (_) {}
    applyTheme(savedTheme);
    bindGlobalEvents();
    renderSite();

    /* Edits made in another tab on the same site (desktop or phone preview)
       show up here immediately, with no manual refresh. */
    window.addEventListener('storage', (e) => {
      if (e.key === THEME_KEY && e.newValue) { applyTheme(e.newValue); return; }
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      let parsed = null;
      try { parsed = JSON.parse(e.newValue); } catch (_) { return; }
      if (!validContent(parsed)) return;
      normalizeProjects(parsed);
      content = parsed;
      renderSite();
    });

    /* Refresh owner content.json edits from the server; visitor actions never write. */
    if (/^https?:$/.test(location.protocol)) {
      setInterval(async () => {
        try {
          const status = await fetch('/api/maintenance', { cache: 'no-store' });
          if (status.ok) {
            const flag = await status.json();
            if (flag.enabled) { location.reload(); return; }
          }
        } catch (_) {}
        if (Date.now() - lastLocalSave < 4000) return;
        try {
          const response = await fetch('/api/content', { cache: 'no-store' });
          if (!response.ok) return;
          const data = await response.json();
          const incoming = data.content;
          if (!data.customized || !validContent(incoming)) return;
          normalizeProjects(incoming);
          if (JSON.stringify(incoming) === JSON.stringify(content)) return;
          content = incoming;
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(content)); } catch (_) {}
          renderSite();
        } catch (_) {}
      }, 12000);
    }
  }

  boot();
})();
