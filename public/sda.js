/* Shared church controls. Navigation lives in assets/navigation.js. */
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SERMON_FALLBACK_PAGE_URL = 'https://www.facebook.com/profile.php?id=100091185906540';


/* ═══════════════════════════════════════════════
   SHARED GUARD — run after DOM is ready
═══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', init);

function init() {
  loadSharedFooter();
  initResponsive();      // §17 — fluid type + mobile spacing
  initCounters();        // §4
  initGiveButton();      // §5
  initRecentSermonModal();
  initGoldDividers();    // §9
  initToast();           // §10
  initCopyEmail();       // §11
  initBackToTop();       // §13
  initImageShimmer();    // §14
  initHeroSlideshows();    // §16b — named page hero slideshows
  initGenericSlideshows(); // §16c — [data-slideshow] content carousels

  console.log(
    '%c✦ Makeni Central SDA — sda.js v5 loaded',
    'color:#e6c364;background:#041534;padding:6px 14px;border-radius:4px;font-weight:600;'
  );
}

function loadSharedFooter() {
  if (document.querySelector('script[data-shared-footer]')) return;
  const script = document.createElement('script');
  script.src = 'footer.js';
  script.dataset.sharedFooter = 'true';
  document.body.appendChild(script);
}


/* ═══════════════════════════════════════════════
   §17. RESPONSIVE — fluid typography + mobile spacing
   Injected once into <head>; avoids a separate CSS file.
═══════════════════════════════════════════════ */
function initResponsive() {
  if (document.getElementById('sda-responsive-style')) return;

  const s = document.createElement('style');
  s.id = 'sda-responsive-style';
  s.textContent = `
    /* ── Fluid typography ─────────────────────────── */
    .font-display-lg, .text-display-lg {
      font-size: clamp(2rem, 4vw + 0.75rem, 3.5rem) !important;
      line-height: 1.1 !important;
    }
    .font-headline-lg, .text-headline-lg {
      font-size: clamp(1.625rem, 3vw + 0.5rem, 2.5rem) !important;
      line-height: 1.2 !important;
    }
    .font-headline-md, .text-headline-md {
      font-size: clamp(1.375rem, 2.5vw + 0.25rem, 2rem) !important;
      line-height: 1.3 !important;
    }

    /* ── Mobile section gap ───────────────────────── */
    @media (max-width: 767px) {
      .py-section-gap { padding-top: 60px !important; padding-bottom: 60px !important; }
      .pt-section-gap { padding-top: 60px !important; }
      .pb-section-gap { padding-bottom: 60px !important; }
      .mb-section-gap { margin-bottom: 60px !important; }
      .mt-section-gap { margin-top: 60px !important; }
    }

    /* ── Building page ────────────────────────────── */
    @media (max-width: 767px) {
      .grid.grid-rows-2.h-\\[600px\\] {
        height: auto !important;
      }
      .grid.grid-rows-2.h-\\[600px\\] > div {
        height: 220px !important;
        grid-column: auto !important;
        grid-row: auto !important;
      }
      [data-func="fund-raised"],
      [data-func="fund-goal"],
      [data-func="fund-percent"],
      [data-func="fund-donors"] {
        font-size: clamp(1.1rem, 4vw, 1.75rem) !important;
        word-break: break-word;
      }
    }

    /* ── Kids page ────────────────────────────────── */
    @media (max-width: 767px) {
      [data-func="stories"] .md\\:col-span-8 {
        flex-direction: column !important;
      }
      [data-func="stories"] .md\\:col-span-8 .md\\:w-1\\/2 {
        width: 100% !important;
        height: 200px !important;
      }
    }

    /* ── Youth page ───────────────────────────────── */
    @media (max-width: 767px) {
      #fab-new-discussion {
        width: 56px !important;
        height: 56px !important;
        padding: 0 !important;
        justify-content: center !important;
        border-radius: 50% !important;
      }
      #fab-new-discussion .fab-label { display: none !important; }

      [data-filter] {
        font-size: 12px !important;
        padding: 6px 14px !important;
      }
      .discussion-card { padding: 20px !important; }
    }

    /* ── FAB pulse ring ───────────────────────────── */
    @keyframes fabPulse {
      0%   { box-shadow: 0 0 0 0   rgba(254,217,119,0.5); }
      70%  { box-shadow: 0 0 0 12px rgba(254,217,119,0); }
      100% { box-shadow: 0 0 0 0   rgba(254,217,119,0); }
    }
    #fab-new-discussion { animation: fabPulse 2.5s ease-in-out infinite; }
    #fab-new-discussion:hover { animation: none; transform: scale(1.04); }
    #fab-new-discussion:active { transform: scale(0.96) !important; }

    /* ── Progress bar shimmer ─────────────────────── */
    @keyframes progressShimmer {
      0%   { background-position: 200% center; }
      100% { background-position: -200% center; }
    }
    [data-func="fund-bar"] {
      background: linear-gradient(90deg, #755b00 0%, #e6c364 50%, #755b00 100%) !important;
      background-size: 200% auto !important;
      animation: progressShimmer 3s linear infinite !important;
    }

    /* ── Map pin pulse ────────────────────────────── */
    @keyframes pinPulse {
      0%, 100% { box-shadow: 0 0 0 0   rgba(239,68,68,0.5); }
      50%       { box-shadow: 0 0 0 6px rgba(239,68,68,0); }
    }
    #pin-dot { animation: pinPulse 1.8s ease-in-out infinite; }

    /* ── Touch targets ────────────────────────────── */
    button, [role="button"], a { -webkit-tap-highlight-color: transparent; }
    @media (max-width: 767px) {
      .mobile-give, .hamburger-btn { min-height: 44px; min-width: 44px; }
    }

    /* ── Focus visible ────────────────────────────── */
    *:focus-visible {
      outline: 2px solid #755b00;
      outline-offset: 3px;
      border-radius: 4px;
    }

    /* ── Reduced motion overrides ─────────────────── */
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
    }
  `;
  document.head.appendChild(s);

  const fabLabel = document.querySelector('#fab-new-discussion span:last-child');
  if (fabLabel && !fabLabel.classList.contains('material-symbols-outlined')) {
    fabLabel.classList.add('fab-label');
  }
}


/* ═══════════════════════════════════════════════
   §1. NAVBAR — scroll shrink / hide-on-scroll
       Hamburger / drawer wiring also lives here.
═══════════════════════════════════════════════ */
function initCounters() {
  function animateCount(el) {
    const raw    = el.textContent.replace(/[^0-9.]/g, '');
    const target = parseFloat(raw);
    if (isNaN(target) || target === 0) return;

    const prefix  = el.textContent.match(/^[^0-9]*/)?.[0]  || '';
    const suffix  = el.textContent.match(/[^0-9.]*$/)?.[0] || '';
    const isFloat = el.textContent.includes('.');
    const start   = performance.now();
    const dur     = REDUCED_MOTION ? 0 : 1800;

    function step(now) {
      const t   = Math.min((now - start) / (dur || 1), 1);
      const val = target * (1 - Math.pow(1 - t, 3));
      el.textContent = prefix + (isFloat ? val.toFixed(1) : Math.floor(val)) + suffix;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = prefix + (isFloat ? target.toFixed(1) : target) + suffix;
    }
    requestAnimationFrame(step);
  }

  const heroSection = document.querySelector('section:first-of-type');
  const statPattern = /^\s*[\$ZMW%K,]?[\d,]+(\.\d+)?[KMB%]?\s*$/;

  document.querySelectorAll('.font-display-lg, .font-headline-lg, [class*="text-5xl"], [class*="text-6xl"]').forEach(el => {
    if (!statPattern.test(el.textContent))                       return;
    if (el.closest('header') || el.closest('footer'))            return;
    if (heroSection && heroSection.contains(el))                  return;
    if (el.dataset.func && el.dataset.func.startsWith('fund-'))  return; // func.js owns these
    if (el.dataset.counterWired)                                  return;
    el.dataset.counterWired = '1';
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { animateCount(el); obs.disconnect(); }
    }, { threshold: 0.5 });
    obs.observe(el);
  });
}

/* ═══════════════════════════════════════════════
   §5. GIVE BUTTON + MODAL
═══════════════════════════════════════════════ */
function initGiveButton() {
  const rippleStyle = document.createElement('style');
  rippleStyle.textContent = `
    .btn-ripple { position: relative; overflow: hidden; }
    .ripple-wave {
      position: absolute; border-radius: 50%;
      background: rgba(255,255,255,0.3);
      transform: scale(0);
      animation: rippleAnim 0.6s linear;
      pointer-events: none;
    }
    @keyframes rippleAnim { to { transform: scale(4); opacity: 0; } }

    #give-modal {
      position: fixed; inset: 0; z-index: 9999;
      background: rgba(4,21,52,0.72); backdrop-filter: blur(8px);
      display: flex; align-items: center; justify-content: center;
      padding: 20px;
      opacity: 0; pointer-events: none;
      transition: opacity 0.3s ease;
    }
    #give-modal.active { opacity: 1; pointer-events: all; }
    #give-modal-box {
      background: #fff; border-radius: 20px; padding: 40px;
      max-width: 380px; width: 100%; position: relative;
      transform: translateY(30px) scale(0.96);
      transition: transform 0.35s cubic-bezier(.4,0,.2,1);
      box-shadow: 0 32px 80px rgba(4,21,52,0.25);
    }
    #give-modal.active #give-modal-box { transform: translateY(0) scale(1); }
    .modal-close-give {
      position: absolute; top: 16px; right: 16px;
      width: 36px; height: 36px; border-radius: 50%;
      border: none; background: #f3f3f4; cursor: pointer;
      font-size: 20px; display: flex; align-items: center; justify-content: center;
      transition: background 0.2s;
    }
    .modal-close-give:hover { background: #e2e2e2; }
    @media (max-width: 480px) {
      #give-modal-box { padding: 28px 20px; border-radius: 16px; }
    }
  `;
  document.head.appendChild(rippleStyle);

  if (!REDUCED_MOTION) {
    document.querySelectorAll('button, a[class*="bg-primary"], a[class*="bg-secondary"]').forEach(btn => {
      if (btn.dataset.rippleWired) return;
      btn.dataset.rippleWired = '1';
      btn.classList.add('btn-ripple');
      btn.addEventListener('click', e => {
        const rect   = btn.getBoundingClientRect();
        const size   = Math.max(rect.width, rect.height) * 2;
        const ripple = document.createElement('span');
        ripple.className = 'ripple-wave';
        ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - rect.left - size/2}px;top:${e.clientY - rect.top - size/2}px;`;
        btn.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
      });
    });
  }

  const modal = document.createElement('div');
  modal.id = 'give-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Giving coming soon');
  modal.innerHTML = `
    <div id="give-modal-box">
      <button class="modal-close-give" aria-label="Close">✕</button>
      <h2 style="font-family:'Newsreader',serif;font-size:26px;font-weight:700;color:#041534;margin-bottom:6px;">
        Coming Soon
      </h2>
    </div>`;
  document.body.appendChild(modal);

  function openGiveModal() {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    modal.querySelector('.modal-close-give').focus();
  }
  function closeGiveModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  modal.querySelector('.modal-close-give').addEventListener('click', closeGiveModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeGiveModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeGiveModal();
  });

  window.openGiveModal  = openGiveModal;
  window.closeGiveModal = closeGiveModal;

  function isGiveButton(btn) {
    if (btn.closest('#give-modal')) return false;
    if (btn.hasAttribute('data-recent-sermon')) return false;
    if (btn.classList.contains('desktop-give'))    return true;
    if (btn.classList.contains('mobile-give'))     return true;
    if (btn.classList.contains('mobile-give-btn')) return true;
    const text = (btn.innerText || btn.textContent || '').trim().toLowerCase().replace(/\s+/g, ' ');
    return text === 'give' || text.startsWith('give ') || text.endsWith(' give');
  }

  document.querySelectorAll('button, a').forEach(btn => {
    if (btn.dataset.giveWired) return;
    if (!isGiveButton(btn)) return;
    btn.dataset.giveWired = '1';
    btn.addEventListener('click', e => { e.preventDefault(); openGiveModal(); });
  });
}

function initRecentSermonModal() {
  const triggers = document.querySelectorAll('[data-recent-sermon]');
  if (!triggers.length) return;

  const style = document.createElement('style');
  style.textContent = `
    #recent-sermon-modal {
      position: fixed; inset: 0; z-index: 10000;
      display: flex; align-items: center; justify-content: center;
      padding: 20px; background: rgba(4,21,52,0.82); backdrop-filter: blur(6px);
      opacity: 0; visibility: hidden; pointer-events: none;
      transition: opacity 0.2s ease, visibility 0.2s ease;
    }
    #recent-sermon-modal.active { opacity: 1; visibility: visible; pointer-events: auto; }
    #recent-sermon-modal .sermon-modal-box {
      position: relative; box-sizing: border-box; min-width: 0;
      width: min(960px, 100%); max-height: calc(100vh - 40px);
      overflow: auto; padding: 48px 24px 24px; border-radius: 16px;
      background: #fff; box-shadow: 0 24px 80px rgba(0,0,0,0.35);
      transform: translateY(16px); transition: transform 0.2s ease;
    }
    #recent-sermon-modal.active .sermon-modal-box { transform: translateY(0); }
    #recent-sermon-modal .sermon-modal-title {
      margin: 0 48px 18px 0; color: #041534;
      font: 700 24px/1.2 'Newsreader', serif;
    }
    #recent-sermon-modal .sermon-video-title {
      margin: -6px 0 16px; color: #334155; font: inherit;
      font-size: 15px; font-weight: 500; line-height: 1.45;
      overflow-wrap: anywhere;
    }
    #recent-sermon-modal .sermon-video-frame {
      width: 100%; max-width: 100%; min-width: 0;
      aspect-ratio: 16 / 9; overflow: hidden; background: #000;
    }
    #recent-sermon-modal .sermon-video-frame iframe {
      display: block; box-sizing: border-box; width: 100%; max-width: 100%;
      height: 100%; border: 0;
    }
    #recent-sermon-modal .sermon-video-actions {
      margin-top: 12px; text-align: center;
    }
    #recent-sermon-modal .sermon-video-library {
      margin-top: 20px;
    }
    #recent-sermon-modal .sermon-video-library h3 {
      margin: 0 0 8px; color: #041534; font-size: 16px;
    }
    #recent-sermon-modal .sermon-video-list {
      display: grid; gap: 8px; max-height: 220px; overflow-y: auto;
    }
    #recent-sermon-modal .sermon-video-list button {
      display: grid; gap: 3px; width: 100%; padding: 10px 12px;
      border: 1px solid #dce4ef; border-radius: 8px; color: #041534;
      background: #fff; text-align: left; cursor: pointer;
    }
    #recent-sermon-modal .sermon-video-list button:hover,
    #recent-sermon-modal .sermon-video-list button[aria-pressed="true"] {
      border-color: #755b00; background: #fff9e6;
    }
    #recent-sermon-modal .sermon-video-list button:focus-visible {
      outline: 3px solid #755b00; outline-offset: 2px;
    }
    #recent-sermon-modal .sermon-video-date {
      color: #64748b; font-size: 13px;
    }
    #recent-sermon-modal .sermon-watch-link {
      color: #174ea6; font-weight: 600; text-decoration: underline;
      text-underline-offset: 3px;
    }
    #recent-sermon-modal .sermon-placeholder {
      margin: 0; padding: 24px; color: #334155; line-height: 1.5;
      background: #f1f5f9; border-radius: 8px;
    }
    #recent-sermon-modal .sermon-modal-close {
      position: absolute; top: 12px; right: 12px; width: 40px; height: 40px;
      display: grid; place-items: center; border: 0; border-radius: 50%;
      color: #041534; background: #eef2f7; font-size: 24px; cursor: pointer;
    }
    #recent-sermon-modal .sermon-modal-close:hover { background: #dce4ef; }
    #recent-sermon-modal .sermon-modal-close:focus-visible {
      outline: 3px solid #755b00; outline-offset: 2px;
    }
    @media (max-width: 600px) {
      #recent-sermon-modal { padding: 12px; }
      #recent-sermon-modal .sermon-modal-box {
        max-height: calc(100vh - 24px); padding: 48px 12px 12px; border-radius: 12px;
      }
      #recent-sermon-modal .sermon-modal-title { margin-bottom: 12px; font-size: 20px; }
    }
    @media (prefers-reduced-motion: reduce) {
      #recent-sermon-modal, #recent-sermon-modal .sermon-modal-box { transition: none; }
    }
  `;
  document.head.appendChild(style);

  const modal = document.createElement('div');
  modal.id = 'recent-sermon-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Sermons');
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = `
    <div class="sermon-modal-box">
      <button type="button" class="sermon-modal-close" aria-label="Close">×</button>
      <h2 class="sermon-modal-title">Sermons</h2>
      <p class="sermon-video-title" hidden></p>
      <div class="sermon-video-frame"></div>
      <div class="sermon-video-actions" hidden></div>
      <section class="sermon-video-library" aria-label="Recent sermons" hidden>
        <h3>Recent sermons</h3>
        <div class="sermon-video-list"></div>
      </section>
    </div>`;
  document.body.appendChild(modal);

  const closeButton = modal.querySelector('.sermon-modal-close');
  const videoFrame = modal.querySelector('.sermon-video-frame');
  const videoTitle = modal.querySelector('.sermon-video-title');
  const videoActions = modal.querySelector('.sermon-video-actions');
  const videoLibrary = modal.querySelector('.sermon-video-library');
  const videoList = modal.querySelector('.sermon-video-list');
  let previousOverflow = '';
  let lastTrigger = null;
  let requestId = 0;
  let controller = null;
  let playerLoadTimeout = null;
  let currentSermons = [];

  function getFacebookUrl(value, allowWatch = false) {
    try {
      const url = new URL(value);
      const host = url.hostname.toLowerCase();
      const allowedHosts = allowWatch
        ? ['facebook.com', 'www.facebook.com', 'web.facebook.com', 'm.facebook.com', 'fb.watch']
        : ['facebook.com', 'www.facebook.com', 'web.facebook.com', 'm.facebook.com'];
      if (url.protocol !== 'https:' || !allowedHosts.includes(host)) {
        return null;
      }
      return url.href;
    } catch {
      return null;
    }
  }

  function normalizeFacebookVideoUrl(value) {
    return getFacebookUrl(value, true);
  }

  function setWatchLink(url) {
    videoActions.replaceChildren();
    const link = document.createElement('a');
    link.className = 'sermon-watch-link';
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Watch on Facebook';
    videoActions.appendChild(link);
    videoActions.hidden = false;
  }

  function clearPlayerLoadTimeout() {
    if (playerLoadTimeout !== null) {
      window.clearTimeout(playerLoadTimeout);
      playerLoadTimeout = null;
    }
  }

  function showMessage(message) {
    const placeholder = document.createElement('p');
    placeholder.className = 'sermon-placeholder';
    placeholder.setAttribute('role', 'status');
    placeholder.textContent = message;
    videoFrame.replaceChildren(placeholder);
    videoActions.replaceChildren();
    videoActions.hidden = true;
  }

  function showFacebookFallback(message, videoUrl = SERMON_FALLBACK_PAGE_URL) {
    clearPlayerLoadTimeout();
    showMessage(message);
    const safeUrl = getFacebookUrl(videoUrl, true);
    if (safeUrl) setWatchLink(safeUrl);
  }

  function showVideoPlayer(videoUrl, currentRequestId) {
    clearPlayerLoadTimeout();
    const iframe = document.createElement('iframe');
    const pluginUrl = new URL('https://www.facebook.com/plugins/video.php');
    pluginUrl.searchParams.set('href', videoUrl);
    pluginUrl.searchParams.set('show_text', 'false');
    pluginUrl.searchParams.set('autoplay', 'true');
    pluginUrl.searchParams.set('width', '1280');
    pluginUrl.searchParams.set('height', '720');
    iframe.src = pluginUrl.href;
    iframe.title = videoTitle.textContent
      ? `${videoTitle.textContent} — Makeni Central SDA Church`
      : 'Sermon video from Makeni Central SDA Church';
    iframe.allow = 'autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    iframe.addEventListener('load', () => {
      if (videoFrame.contains(iframe)) clearPlayerLoadTimeout();
    }, { once: true });
    iframe.addEventListener('error', () => {
      if (currentRequestId === requestId && videoFrame.contains(iframe)) {
        showFacebookFallback('This sermon video could not be played here. You can watch it on Facebook.', videoUrl);
      }
    }, { once: true });

    videoFrame.replaceChildren(iframe);
    setWatchLink(videoUrl);
    playerLoadTimeout = window.setTimeout(() => {
      if (currentRequestId === requestId && videoFrame.contains(iframe)) {
        showFacebookFallback('This sermon video is taking too long to load. You can watch it on Facebook.', videoUrl);
      }
    }, 12000);
  }

  function playSermon(index, currentRequestId) {
    const sermon = currentSermons[index];
    if (!sermon || currentRequestId !== requestId) return;
    videoTitle.textContent = sermon.title;
    videoTitle.hidden = false;
    videoList.querySelectorAll('button[data-sermon-index]').forEach((button, buttonIndex) => {
      button.setAttribute('aria-pressed', String(buttonIndex === index));
    });
    showVideoPlayer(sermon.url, currentRequestId);
  }

  function renderSermonList(sermons, currentRequestId) {
    currentSermons = sermons;
    videoList.replaceChildren();
    sermons.forEach((sermon, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.sermonIndex = String(index);
      button.setAttribute('aria-pressed', 'false');

      const title = document.createElement('span');
      title.textContent = sermon.title;
      button.appendChild(title);

      if (sermon.createdAt) {
        const date = new Date(sermon.createdAt);
        if (!Number.isNaN(date.getTime())) {
          const time = document.createElement('time');
          time.className = 'sermon-video-date';
          time.dateTime = date.toISOString();
          time.textContent = new Intl.DateTimeFormat(undefined, {
            dateStyle: 'medium'
          }).format(date);
          button.appendChild(time);
        }
      }

      videoList.appendChild(button);
    });
    videoLibrary.hidden = !sermons.length;
    playSermon(0, currentRequestId);
  }

  async function loadSermon(currentRequestId, currentController) {
    try {
      const response = await fetch('/api/sermons', {
        headers: { Accept: 'application/json' },
        signal: currentController.signal,
      });
      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }
      console.log('[sermons] HTTP status:', response.status);
      if (!response.ok) {
        const error = new Error(data?.error || `Request failed (${response.status})`);
        error.code = data?.code;
        throw error;
      }
      if (!data || !Array.isArray(data.sermons)) throw new Error('Invalid response from sermons endpoint');

      if (currentRequestId !== requestId || !modal.classList.contains('active')) return;
      const sermons = data.sermons.map(sermon => {
        if (!sermon || typeof sermon !== 'object') return null;
        const url = normalizeFacebookVideoUrl(sermon.url);
        if (!url) return null;
        return {
          url,
          title: typeof sermon.title === 'string' && sermon.title.trim()
            ? sermon.title.trim()
            : 'Recent Sermon',
          createdAt: typeof sermon.createdAt === 'string' ? sermon.createdAt : null
        };
      }).filter(Boolean);
      if (!sermons.length) throw new Error('No playable sermon videos were returned');
      renderSermonList(sermons, currentRequestId);
    } catch (error) {
      if (error.name === 'AbortError' || currentRequestId !== requestId ||
          !modal.classList.contains('active')) return;
      console.warn('[sermons] Could not load sermon videos:', error.message);
      currentSermons = [];
      videoLibrary.hidden = true;
      videoList.replaceChildren();
      videoTitle.hidden = true;
      videoTitle.textContent = '';
      let message = 'Sermon videos could not be loaded right now. Please try again later.';
      if (error.code === 'FACEBOOK_AUTH') {
        message = 'The Facebook connection has expired. Please ask the site administrator to reconnect it.';
      } else if (error.code === 'PREVIEW') {
        message = 'Live sermon videos are unavailable in the read-only preview. Start the full server to load them.';
      }
      showFacebookFallback(message);
    }
  }

  function openModal(trigger) {
    if (!modal.classList.contains('active')) {
      previousOverflow = document.body.style.overflow;
    }
    if (controller) controller.abort();
    controller = new AbortController();
    const currentRequestId = ++requestId;
    lastTrigger = trigger;
    document.body.style.overflow = 'hidden';
    clearPlayerLoadTimeout();
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    videoTitle.hidden = true;
    videoTitle.textContent = '';
    currentSermons = [];
    videoLibrary.hidden = true;
    videoList.replaceChildren();
    videoActions.replaceChildren();
    videoActions.hidden = true;
    showMessage('Loading sermons…');
    closeButton.focus();
    loadSermon(currentRequestId, controller);
  }

  function closeModal() {
    if (!modal.classList.contains('active')) return;
    requestId++;
    if (controller) controller.abort();
    controller = null;
    clearPlayerLoadTimeout();
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    videoFrame.replaceChildren();
    videoTitle.hidden = true;
    videoTitle.textContent = '';
    currentSermons = [];
    videoLibrary.hidden = true;
    videoList.replaceChildren();
    videoActions.replaceChildren();
    videoActions.hidden = true;
    document.body.style.overflow = previousOverflow;
    if (lastTrigger && lastTrigger.isConnected) lastTrigger.focus();
  }

  triggers.forEach(trigger => {
    trigger.addEventListener('click', () => openModal(trigger));
  });
  videoList.addEventListener('click', event => {
    const button = event.target.closest('button[data-sermon-index]');
    if (!button || !videoList.contains(button)) return;
    playSermon(Number(button.dataset.sermonIndex), requestId);
  });
  closeButton.addEventListener('click', closeModal);
  modal.addEventListener('click', event => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener('keydown', event => {
    if (!modal.classList.contains('active')) return;
    if (event.key === 'Escape') {
      closeModal();
      return;
    }
    if (event.key === 'Tab') {
      const focusable = modal.querySelectorAll('button:not([disabled]), iframe, [href], [tabindex]:not([tabindex="-1"])');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        event.preventDefault();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

/* ═══════════════════════════════════════════════
   §8. SMOOTH PAGE TRANSITIONS
═══════════════════════════════════════════════ */
function initGoldDividers() {
  document.querySelectorAll('.gold-divider').forEach(el => {
    if (REDUCED_MOTION) { el.style.width = '60px'; return; }
    el.style.width      = '0px';
    el.style.transition = 'width 0.8s cubic-bezier(.4,0,.2,1)';
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { el.style.width = '60px'; obs.disconnect(); }
    }, { threshold: 0.5 });
    obs.observe(el);
  });
}


/* ═══════════════════════════════════════════════
   §10. TOAST — yields to func.js's richer version
═══════════════════════════════════════════════ */
function initToast() {
  if (typeof window.SDAToast === 'function') return;

  const wrap = document.createElement('div');
  wrap.style.cssText = `
    position:fixed;bottom:24px;left:50%;transform:translateX(-50%);
    z-index:99990;display:flex;flex-direction:column;gap:10px;
    align-items:center;pointer-events:none;
  `;
  document.body.appendChild(wrap);

  const s = document.createElement('style');
  s.textContent = `
    .sda-toast {
      background:#041534;color:#fff;padding:12px 24px;
      border-radius:100px;font-size:14px;font-weight:600;
      border-left:4px solid #e6c364;
      box-shadow:0 8px 24px rgba(4,21,52,0.3);
      opacity:0;transform:translateY(20px);
      transition:all 0.35s cubic-bezier(.4,0,.2,1);
      pointer-events:all;white-space:nowrap;max-width:88vw;
    }
    .sda-toast.show{opacity:1;transform:translateY(0);}
    .sda-toast.t-success{border-color:#4caf50;}
    .sda-toast.t-error{border-color:#ba1a1a;background:#2d0a0a;}
  `;
  document.head.appendChild(s);

  window.SDAToast = function(message, type = 'info', duration = 3000) {
    const t = document.createElement('div');
    t.className = `sda-toast t-${type}`;
    t.textContent = message;
    wrap.appendChild(t);
    requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('show')));
    setTimeout(() => {
      t.classList.remove('show');
      t.addEventListener('transitionend', () => t.remove(), { once: true });
    }, duration);
  };
}


/* ═══════════════════════════════════════════════
   §11. COPY EMAIL — click-to-copy
═══════════════════════════════════════════════ */
function initCopyEmail() {
  document.querySelectorAll('p, a').forEach(el => {
    if (!el.textContent.includes('@makenicentralsda.org')) return;
    el.style.cursor = 'pointer';
    el.title = 'Click to copy email';
    el.addEventListener('click', () => {
      navigator.clipboard?.writeText('info@makenicentralsda.org').then(() => {
        window.SDAToast?.('✉ Email copied!', 'success');
      }).catch(() => {
        window.SDAToast?.('Could not copy — please copy manually.', 'error');
      });
    });
  });
}


/* ═══════════════════════════════════════════════
   §13. BACK-TO-TOP
   Sits above the Youth Board FAB on youth.html.
═══════════════════════════════════════════════ */
function initBackToTop() {
  const isYouth = document.body.dataset.page === 'youth';

  const btn = document.createElement('button');
  btn.innerHTML = `<span class="material-symbols-outlined">arrow_upward</span>`;
  btn.setAttribute('aria-label', 'Back to top'); btn.tabIndex = -1;
  btn.style.cssText = `
    position:fixed;
    bottom:${isYouth ? '100px' : '90px'};
    right:28px;
    z-index:100;
    width:44px;height:44px;border-radius:50%;
    background:#041534;color:#fff;
    border:2px solid #e6c364;
    display:flex;align-items:center;justify-content:center;
    box-shadow:0 4px 16px rgba(4,21,52,0.2);
    cursor:pointer;opacity:0;pointer-events:none;
    transition:opacity 0.3s ease,transform 0.2s ease;
  `;
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    const visible           = window.scrollY > 400;
    btn.tabIndex = visible ? 0 : -1;
    btn.style.opacity       = visible ? '1' : '0';
    btn.style.pointerEvents = visible ? 'auto' : 'none';
  }, { passive: true });

  btn.addEventListener('click',      () => window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' }));
  btn.addEventListener('mouseenter', () => { if (!REDUCED_MOTION) btn.style.transform = 'scale(1.1)'; });
  btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
}


/* ═══════════════════════════════════════════════
   §14. IMAGE SHIMMER — loading placeholder
═══════════════════════════════════════════════ */
function initImageShimmer() {
  if (REDUCED_MOTION) return;

  const s = document.createElement('style');
  s.textContent = `
    img.img-loading {
      background: linear-gradient(90deg,#e2e2e2 25%,#f3f3f4 50%,#e2e2e2 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
    }
    @keyframes shimmer {
      0%   { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    img.img-loaded { animation: none; background: none; }
  `;
  document.head.appendChild(s);

  document.querySelectorAll('img').forEach(img => {
    img.classList.add('img-loading');
    if (img.complete) {
      img.classList.replace('img-loading', 'img-loaded');
    } else {
      img.addEventListener('load',  () => img.classList.replace('img-loading', 'img-loaded'), { once: true });
      img.addEventListener('error', () => img.classList.replace('img-loading', 'img-loaded'), { once: true });
    }
  });
}


/* ═══════════════════════════════════════════════
   §15. ACTIVE NAV LINK HIGHLIGHTER
═══════════════════════════════════════════════ */
function initNamedHeroSlideshow(rootId, dotsId) {
  const root = document.getElementById(rootId);
  if (!root) return;
  const slides = root.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll(`#${dotsId} .hero-dot`);
  if (slides.length < 2) return;

  let current = 0;
  const intervalMs = 6000;
  let timer = null;

  function goTo(index) {
    slides[current].classList.remove('active');
    if (dots[current]) dots[current].classList.remove('active');
    current = index;
    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');
  }
  function next() { goTo((current + 1) % slides.length); }
  function start() { stop(); if (!REDUCED_MOTION) timer = setInterval(next, intervalMs); }
  function stop() { if (timer) clearInterval(timer); }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.getAttribute('data-index'), 10);
      if (!isNaN(idx) && idx !== current) { goTo(idx); start(); }
    });
  });

  goTo(0);
  start();
}

function initHeroSlideshows() {
  initNamedHeroSlideshow('pathfinders-hero-slideshow', 'pathfinders-hero-dots');
  // Add matching lines here as AY / Adventurers get their own hero slideshows:
  // initNamedHeroSlideshow('ay-hero-slideshow', 'ay-hero-dots');
  // initNamedHeroSlideshow('adventurers-hero-slideshow', 'adventurers-hero-dots');
}


/* ═══════════════════════════════════════════════
   §16c. GENERIC IN-PAGE SLIDESHOWS — [data-slideshow]
   Crossfade image carousels inside content sections
   (e.g. the Honors section on pathfinders.html).
═══════════════════════════════════════════════ */
function initGenericSlideshows() {
  document.querySelectorAll('[data-slideshow]').forEach(wrap => {
    if (wrap.dataset.slideshowWired) return;
    wrap.dataset.slideshowWired = '1';

    const slides = wrap.querySelectorAll('.slide');
    const dots = wrap.querySelectorAll('.slide-dot');
    if (slides.length < 2) return;

    let current = 0;
    const INTERVAL = 4500;
    let timer;

    function goTo(index) {
      slides[current].classList.remove('opacity-100');
      slides[current].classList.add('opacity-0');
      if (dots[current]) { dots[current].classList.remove('bg-white', 'w-5'); dots[current].classList.add('bg-white/50', 'w-2'); }

      current = index;

      slides[current].classList.remove('opacity-0');
      slides[current].classList.add('opacity-100');
      if (dots[current]) { dots[current].classList.remove('bg-white/50', 'w-2'); dots[current].classList.add('bg-white', 'w-5'); }
    }
    function next() { goTo((current + 1) % slides.length); }
    function restart() { clearInterval(timer); if (!REDUCED_MOTION) timer = setInterval(next, INTERVAL); }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => { goTo(i); restart(); });
    });

    goTo(0);
    restart();
  });
}

/* ── Contact Us: collapsed dropdown toggle ── */
function initContactToggle() {
  const btn  = document.getElementById('contact-toggle-btn');
  const list = document.getElementById('contact-call-list');
  if (!btn || !list) return;

  btn.addEventListener('click', function () {
    const isOpen = list.classList.toggle('open');
    btn.classList.toggle('open', isOpen);
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
}

document.addEventListener('DOMContentLoaded', initContactToggle);