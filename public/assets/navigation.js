/* Shared navigation and quick search. Ordinary links still work without JS. */
(() => {
  'use strict';
  const nav = document.querySelector('#mc-nav');
  const toggle = document.querySelector('#mc-menu');
  const header = document.querySelector('.mc-header');
  function setMenu(open) {
    header.classList.toggle('is-open', open);
    document.body.classList.toggle('mc-locked', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    toggle.firstElementChild.textContent = open ? 'close' : 'menu';
    if (!open) nav.querySelectorAll('details').forEach(el => el.open = false);
  }
  toggle.onclick = () => setMenu(!header.classList.contains('is-open'));
  matchMedia('(max-width: 1000px)').addEventListener('change', () => setMenu(false));
  function paint() { header.classList.toggle('mc-raised', window.scrollY > 28); }
  paint();
  addEventListener('scroll', paint, { passive: true });
  nav.querySelectorAll('details').forEach(group => {
    group.ontoggle = () => {
      if (group.open) nav.querySelectorAll('details').forEach(other => {
        if (other !== group) other.open = false;
      });
    };
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const expanded = nav.querySelector('details[open]');
      if (expanded) {
        expanded.open = false;
        expanded.querySelector('summary').focus();
      } else if (header.classList.contains('is-open')) {
        setMenu(false); toggle.focus();
      }
    }
    if (event.key === 'Tab' && header.classList.contains('is-open')) {
      const visible = [...header.querySelectorAll('a,summary,button')].filter(el=>el.getClientRects().length);
      if (event.shiftKey && document.activeElement === visible[0]) {
        visible.at(-1).focus(); event.preventDefault();
      } else if (!event.shiftKey && document.activeElement === visible.at(-1)) {
        visible[0].focus(); event.preventDefault();
      }
    }
  });
  document.addEventListener('click', e => {
    if (!header.contains(e.target) || e.target.closest('a, [data-recent-sermon]')) setMenu(false);
  }, true);
  header.addEventListener('focusout', e => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
  });

  const dialog = document.querySelector('#mc-search');
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('#mc-results');
  let directory;
  function filter() {
    const value = input.value.trim().toLowerCase();
    const items = (directory || []).filter(([name,url]) => (name+' '+url).toLowerCase().includes(value));
    results.replaceChildren();
    for (const [name,url] of items) {
      const link = document.createElement('a');
      link.href = url;
      link.textContent = name;
      results.appendChild(link);
    }
    if (!items.length) results.textContent = 'No pages found. Try another word.';
    results.scrollTop = 0;
  }
  document.querySelector('#mc-search-btn').onclick = async () => {
    setMenu(false);
    input.value = '';
    dialog.showModal(); input.focus();
    if (!directory) {
      try {
        const res = await fetch('assets/directory.json');
        if (!res.ok) throw new Error();
        directory = await res.json();
      } catch {
        results.textContent = 'Search is unavailable. Use the navigation menu to find a page.';
        return;
      }
    }
    filter();
  };
  input.oninput = filter;
  input.onkeydown = e => { if(e.key==='Enter') results.querySelector('a')?.click(); };
  dialog.addEventListener('click', e => {
    if (e.target.closest('a,button') || e.target === dialog) dialog.close();
  });

  const filterBox = document.querySelector('#mc-filter');
  if (filterBox) {
    const groups = [...document.querySelectorAll('.dept-grid .dept-btn')];
    filterBox.oninput = () => {
      let count = 0;
      groups.forEach(el => {
        el.hidden = !el.textContent.toLowerCase().includes(filterBox.value.toLowerCase().trim());
        if (!el.hidden) count++;
      });
      document.querySelector('.mc-finder output').textContent = count+' / '+groups.length;
      document.querySelector('#mc-none').hidden = !!count;
    };
    filterBox.oninput();
  }
  if (!document.body.classList.contains('mc-home')) return;
  const date = new Date(new Intl.DateTimeFormat('en-CA', {timeZone:'Africa/Lusaka'}).format(new Date())+'T00:00Z');
  date.setUTCDate(date.getUTCDate() + 6 - date.getUTCDay());
  document.querySelector('#mc-date').textContent = date.toLocaleDateString('en-GB', {timeZone:'UTC',weekday:'long',day:'numeric',month:'short'});
  function launch(hash, service) {
    if (hash === '#visit') {
      window.openVisitModal();
      if (service) [...document.querySelectorAll('.service-option')].find(b=>b.dataset.service === service)?.click();
    } else if (hash === '#sermon') {
      document.querySelector('.mc-hero [data-recent-sermon]').click();
    }
  }
  document.addEventListener('click', e => {
    const target = e.target.closest('[data-plan],a[href="index.html#visit"],a[href="index.html#sermon"]');
    if (!target || e.ctrlKey || e.metaKey || e.shiftKey || !window.openVisitModal) return;
    e.preventDefault();
    launch(target.hash || '#visit', target.dataset.pick);
  });
  document.addEventListener('DOMContentLoaded', () => {
    if (['#visit','#sermon'].includes(location.hash)) {
      const initial=location.hash;
      history.replaceState(null,'',location.pathname+location.search);
      setTimeout(()=>launch(initial), 0);
    }
  });
  const visit = document.querySelector('#visit-modal');
  visit.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const focusable = [...visit.querySelectorAll('input,button,a')].filter(el=>!el.disabled && el.getClientRects().length);
    if(e.shiftKey && document.activeElement === focusable[0]) {e.preventDefault();focusable.at(-1).focus();}
    if(!e.shiftKey && document.activeElement === focusable.at(-1)) {e.preventDefault();focusable[0].focus();}
  });
})();
