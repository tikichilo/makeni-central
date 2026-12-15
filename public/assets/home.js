(function () {

  /* ── Footer year ── */
  var fy = document.getElementById('footer-year');
  if (fy) fy.textContent = new Date().getFullYear();

  /* ──────────────────────────────────────────────
     API DATA LOADERS
  ────────────────────────────────────────────── */

  // Helper: safe fetch → JSON or null
  async function apiFetch(url) {
    try {
      const r = await fetch(url);
      if (!r.ok) return null;
      return await r.json();
    } catch (e) {
      console.warn('[index] fetch failed:', url, e);
      return null;
    }
  }

  // Sanitise text for HTML insertion
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ── Sabbath School Lesson: day switcher, live from ssnet.org ── */
  let lessonWeekData = null;
  let selectedDayKey = null;
  let lessonExpanded = false;
  let showingPreviousLessonWeek = false;

  function getZambiaDate() {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Lusaka',
      year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(new Date());
  }

  function shiftDate(dateString, days) {
    const date = new Date(dateString + 'T00:00:00Z');
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  }

  async function loadLesson(dateString) {
    const data = await apiFetch(dateString
      ? '/api/daily-lesson?date=' + encodeURIComponent(dateString)
      : '/api/daily-lesson');
    if (!data || !data.days || !data.days.length) return; // keep static fallback in HTML

    document.querySelector('.lesson-week-nav').hidden = false;
    document.getElementById('lesson-source').hidden = true;
    lessonExpanded = false;
    lessonWeekData  = data;
    selectedDayKey  = data.todayKey;

    const prevBtn = document.getElementById('lesson-prev-week');
    const currentBtn = document.getElementById('lesson-current-week');
    if (prevBtn) {
      prevBtn.disabled = showingPreviousLessonWeek;
      prevBtn.classList.toggle('active', showingPreviousLessonWeek);
    }
    if (currentBtn) {
      currentBtn.disabled = !showingPreviousLessonWeek;
      currentBtn.classList.toggle('active', !showingPreviousLessonWeek);
    }

    const tabsEl = document.getElementById('lesson-day-tabs');
    if (tabsEl) {
      tabsEl.innerHTML = data.days.map(function (d) {
        return `
          <button
            type="button"
            class="lesson-day-tab${d.key === selectedDayKey ? ' active' : ''}${d.key === data.todayKey ? ' is-today' : ''}"
            data-day="${d.key}"
            aria-pressed="${d.key === selectedDayKey}">
            ${esc(d.label)}
          </button>
        `;
      }).join('');

      tabsEl.querySelectorAll('.lesson-day-tab').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedDayKey = btn.dataset.day;
          lessonExpanded = false;
          renderLessonDay();
          tabsEl.querySelectorAll('.lesson-day-tab').forEach(function (b) {
            b.classList.toggle('active', b.dataset.day === selectedDayKey);
            b.setAttribute('aria-pressed', b.dataset.day === selectedDayKey);
          });
        });
      });
    }

    renderLessonDay();
  }

  function initLessonWeekNavigation() {
    const prevBtn = document.getElementById('lesson-prev-week');
    const currentBtn = document.getElementById('lesson-current-week');
    if (!prevBtn || !currentBtn) return;

    prevBtn.addEventListener('click', function () {
      if (showingPreviousLessonWeek) return;
      showingPreviousLessonWeek = true;
      loadLesson(shiftDate(getZambiaDate(), -7));
    });

    currentBtn.addEventListener('click', function () {
      if (!showingPreviousLessonWeek) return;
      showingPreviousLessonWeek = false;
      loadLesson();
    });
  }

  function renderLessonDay() {
    if (!lessonWeekData) return;
    const day = lessonWeekData.days.find(function (d) { return d.key === selectedDayKey; })
             || lessonWeekData.days[0];

    const titleEl = document.querySelector('[data-lesson="title"]');
    const verseEl = document.querySelector('[data-lesson="verse"]');
    const bodyEl  = document.querySelector('[data-lesson="body"]');
    const btnEl   = document.getElementById('lesson-btn');

    if (titleEl) titleEl.textContent = day.label + ' — ' + day.title;
    if (verseEl) {
      verseEl.textContent = lessonWeekData.memoryText
        ? 'Memory Text: "' + lessonWeekData.memoryText + '"'
        : lessonWeekData.weekTitle;
    }
    if (bodyEl) {
      if (lessonExpanded && Array.isArray(day.content) && day.content.length) {
        bodyEl.innerHTML = day.content.map(function (paragraph) {
          return '<span class="block mb-4">' + esc(paragraph) + '</span>';
        }).join('');
      } else {
        bodyEl.textContent = day.excerpt || 'The full lesson for this day is not available right now.';
      }
    }
    if (btnEl) {
      btnEl.hidden = !day.content?.length;
      btnEl.setAttribute('aria-expanded',String(lessonExpanded));
      btnEl.innerHTML = '<span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">' +
        (lessonExpanded ? 'expand_less' : 'menu_book') + '</span>' +
        (lessonExpanded ? 'Show Less' : 'Read More');
      btnEl.onclick = function () {
        lessonExpanded = !lessonExpanded;
        renderLessonDay();
      };
    }
  }

  /* ── Announcements: card carousel ── */
  let announceCards = [];
  let announceIndex = 0;
  let announceTimer = null;
  const ANNOUNCE_INTERVAL = 7000; // slow — legible for all ages

  async function loadAnnouncements() {
    const data = await apiFetch('/api/announcements');
    if (!data || !data.length) {
      // Keep static fallback cards already in the HTML — just wire them up
      initAnnounceCarousel();
      return;
    }

    const track = document.getElementById('announce-track');
    if (!track) return;

    const icons = ['campaign', 'church', 'event', 'volunteer_activism', 'menu_book'];

    track.innerHTML = data.map(function (a, i) {
      return `
        <div class="announce-card${i === 0 ? ' active' : ''}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${data.length}">
          <span class="material-symbols-outlined announce-icon" aria-hidden="true">${icons[i % icons.length]}</span>
          <p class="announce-text">${esc(a.text)}</p>
        </div>
      `;
    }).join('');

    initAnnounceCarousel();
  }

  function initAnnounceCarousel() {
    const track    = document.getElementById('announce-track');
    const dotsWrap = document.getElementById('announce-dots');
    const prevBtn  = document.getElementById('announce-prev');
    const nextBtn  = document.getElementById('announce-next');
    const viewport = document.querySelector('.announce-viewport');
    if (!track) return;

    announceCards = Array.from(track.querySelectorAll('.announce-card'));
    announceIndex = announceCards.findIndex(function (c) { return c.classList.contains('active'); });
    if (announceIndex < 0) announceIndex = 0;

    // Single card — hide controls, nothing to rotate
    if (announceCards.length <= 1) {
      if (prevBtn) prevBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'none';
      if (dotsWrap) dotsWrap.style.display = 'none';
      return;
    }

    // Build dots
    if (dotsWrap) {
      dotsWrap.innerHTML = announceCards.map(function (_, i) {
        return `<button class="announce-dot${i === announceIndex ? ' active' : ''}" role="tab" aria-label="Go to announcement ${i + 1}" aria-selected="${i === announceIndex}"></button>`;
      }).join('');
      dotsWrap.querySelectorAll('.announce-dot').forEach(function (dot, i) {
        dot.addEventListener('click', function () { goToAnnounce(i); restartAnnounceTimer(); });
      });
    }

    function render() {
      announceCards.forEach(function (c, i) { c.classList.toggle('active', i === announceIndex); });
      if (dotsWrap) {
        dotsWrap.querySelectorAll('.announce-dot').forEach(function (d, i) {
          d.classList.toggle('active', i === announceIndex);
          d.setAttribute('aria-selected', i === announceIndex);
        });
      }
    }

    function goToAnnounce(i) {
      announceIndex = (i + announceCards.length) % announceCards.length;
      render();
    }

    function nextAnnounce() { goToAnnounce(announceIndex + 1); }
    function prevAnnounce() { goToAnnounce(announceIndex - 1); }

    function restartAnnounceTimer() {
      clearInterval(announceTimer);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      announceTimer = setInterval(nextAnnounce, ANNOUNCE_INTERVAL);
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { prevAnnounce(); restartAnnounceTimer(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { nextAnnounce(); restartAnnounceTimer(); });

    // Pause on hover/focus so someone reading slowly isn't rushed
    if (viewport) {
      viewport.addEventListener('mouseenter', function () { clearInterval(announceTimer); });
      viewport.addEventListener('mouseleave', restartAnnounceTimer);
      viewport.addEventListener('focusin', function () { clearInterval(announceTimer); });
      viewport.addEventListener('focusout', restartAnnounceTimer);
    }

    // Pause when tab isn't visible (saves battery, avoids desync)
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) clearInterval(announceTimer);
      else restartAnnounceTimer();
    });

    render();
    restartAnnounceTimer();
  }

  /* Run all inits once the DOM is ready.
     Each call is wrapped in its own try/catch so that if any single
     loader throws (missing element, bad API response, future typo,
     etc.) it logs a warning instead of silently aborting every loader
     that comes after it — this is exactly what let a stray loadTheme()
     call take down the Visit Planner before. */
  function runInits() {
    try { initLessonWeekNavigation(); } catch (e) { console.warn('[index] lesson week navigation failed:', e); }
    try { loadLesson(); }        catch (e) { console.warn('[index] loadLesson failed:', e); }
    try { loadAnnouncements(); } catch (e) { console.warn('[index] loadAnnouncements failed:', e); }
    try { initVisitPlanner(); }  catch (e) { console.warn('[index] initVisitPlanner failed:', e); }
  }

  // If DOMContentLoaded already fired (e.g. this script was injected or
  // moved to load after the DOM finished parsing), the event below would
  // never fire and none of the inits would ever run — so check readyState
  // and run immediately in that case instead of only listening for the event.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runInits);
  } else {
    runInits();
  }


  /* ──────────────────────────────────────────────
     VISIT PLANNER MODAL
  ────────────────────────────────────────────── */

  // Next Saturday from today (Sabbath = Saturday = day 6)
  function nextSabbath() {
    const today = getZambiaDate();
    return shiftDate(today, (6 - new Date(today + 'T00:00Z').getUTCDay() + 7) % 7); // YYYY-MM-DD
  }

  // Format YYYY-MM-DD → "Saturday, 7 June 2025"
  function formatDate(iso) {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString('en-ZM', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  /* ── Calendar event builders ──
     Church address used as location on every event.

     Use the time at the venue, including for overseas visitors. */
  const CHURCH_ADDRESS = 'Makeni Road, Lusaka, Zambia';
  const CHURCH_NAME     = 'Makeni Central SDA Church';

  // The church publishes its programme in Central Africa Time.
  function getDeviceTimeZone() { return 'Africa/Lusaka'; }
  function buildEventTimes(dateIso, startHHMM, endHHMM) {
    return {start:new Date(dateIso+'T'+startHHMM+':00+02:00'), end:new Date(dateIso+'T'+endHHMM+':00+02:00')};
  }
  // Format a Date as a UTC-stamped string for .ics / Google links: YYYYMMDDTHHMMSSZ
  function toUtcStamp(date) {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  }

  function escIcsText(str) {
    return String(str).replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n');
  }

  // Build and trigger download of an .ics file.
  // Two alarms: one ~24h before (lands Friday, same time of day as the
  // service — a "get ready for Sabbath" nudge) and one 1h before (a
  // "leaving soon" nudge). Both use absolute UTC trigger times rather than
  // relative offsets, so they land correctly even across a DST boundary —
  // a relative "-P1D" trigger can drift an hour in zones that observe DST,
  // an absolute trigger never can.
  function downloadIcsFile({ title, description, location, start, end }) {
    const uid = 'visit-' + Date.now() + '@makenicentralsda.org';
    const fridayAlarm = new Date(start.getTime() - 24 * 60 * 60 * 1000);
    const hourAlarm    = new Date(start.getTime() - 60 * 60 * 1000);

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Makeni Central SDA//Visit Planner//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + uid,
      'DTSTAMP:' + toUtcStamp(new Date()),
      'DTSTART:' + toUtcStamp(start),
      'DTEND:' + toUtcStamp(end),
      'SUMMARY:' + escIcsText(title),
      'DESCRIPTION:' + escIcsText(description),
      'LOCATION:' + escIcsText(location),
      'BEGIN:VALARM',
      'TRIGGER;VALUE=DATE-TIME:' + toUtcStamp(fridayAlarm),
      'ACTION:DISPLAY',
      'DESCRIPTION:Sabbath is coming — get ready for ' + escIcsText(title),
      'END:VALARM',
      'BEGIN:VALARM',
      'TRIGGER;VALUE=DATE-TIME:' + toUtcStamp(hourAlarm),
      'ACTION:DISPLAY',
      'DESCRIPTION:Leaving soon — ' + escIcsText(title),
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = 'makeni-central-visit.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // Build a Google Calendar "render" link (one-tap on Android / desktop).
  // `ctz` tells Google which timezone to DISPLAY the event in on the
  // visitor's calendar — without it Google would show the UTC time
  // converted into whatever zone the visitor's Google account defaults to,
  // which may not match their device. Google's own reminder picker only
  // supports ONE default offset via this link, so we default it to the
  // Friday-before nudge (the one specifically asked for); the .ics download
  // carries both reminders since it supports multiple alarms.
  function buildGoogleCalendarUrl({ title, description, location, start, end }) {
    const params = new URLSearchParams({
      action:  'TEMPLATE',
      text:    title,
      dates:   toUtcStamp(start) + '/' + toUtcStamp(end),
      details: description,
      location: location,
      ctz: getDeviceTimeZone()
    });
    return 'https://calendar.google.com/calendar/render?' + params.toString();
  }

  function initVisitPlanner() {
    const modal      = document.getElementById('visit-modal');
    const closeBtn   = document.getElementById('visit-modal-close');
    const dateInput  = document.getElementById('visit-date');
    const step1Next  = document.getElementById('step1-next');
    const step2Back  = document.getElementById('step2-back');
    const step2Next  = document.getElementById('step2-next');
    const step3Back  = document.getElementById('step3-back');
    const step3Done  = document.getElementById('step3-done');
    const calGoogleBtn = document.getElementById('cal-google-btn');
    const calIcsBtn     = document.getElementById('cal-ics-btn');

    if (!modal) return;

    // State
    let currentStep    = 1;
    let selectedService = null;
    let selectedTime    = null;
    let selectedStart   = null; // "HH:MM"
    let selectedEnd     = null; // "HH:MM"

    /* ── Open / close ── */
    let opener;
    function openModal() {
      opener = document.activeElement;
      // Reset to step 1 each time
      goToStep(1);
      // Pre-fill date to next Saturday
      dateInput.value = nextSabbath();
      delete dateInput.dataset.manual;
      // Also reset selections
      selectedService = null;
      selectedTime    = null;
      selectedStart   = null;
      selectedEnd     = null;
      document.querySelectorAll('.service-option').forEach(b => {
        b.classList.remove('selected');
        b.setAttribute('aria-pressed', 'false');
      });
      document.getElementById('visit-name').value  = '';
      document.getElementById('visit-phone').value = '';
      step1Next.disabled = true;

      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeModal() {
      modal.classList.remove('active');
      if (opener?.isConnected) opener.focus({preventScroll:true});
      document.body.style.overflow = '';
    }

    /* ── Step navigation ── */
    function goToStep(n) {
      currentStep = n;

      // Steps 1–3
      ['1','2','3'].forEach(function(id) {
        const el = document.getElementById('visit-step-' + id);
        if (el) el.classList.toggle('active', id === String(n));
      });

      // Step indicator dots
      for (let i = 1; i <= 3; i++) {
        const dot  = document.getElementById('dot-' + i);
        const line = document.getElementById('line-' + i);
        if (dot) {
          dot.classList.toggle('done',   i < n);
          dot.classList.toggle('active', i === n);
          if (i < n) dot.innerHTML = '✓';
          else        dot.textContent = String(i);
        }
        if (line && i < 3) line.classList.toggle('done', i < n - 1);
      }
    }

    /* ── Step 1: date + service selection ── */
    // Set min date to today; restrict to Saturdays via visual cue only
    // (HTML date input can't limit to specific days without JS validation)
    dateInput.min = getZambiaDate();

    function checkStep1Valid() {
      const dateOk = !!dateInput.value && dateInput.validity.valid;
      const serviceOk = !!selectedService;
      step1Next.disabled = !(dateOk && serviceOk);
    }

    dateInput.addEventListener('change', function() {
      dateInput.dataset.manual = 'true'; checkStep1Valid();
    });

    document.querySelectorAll('.service-option').forEach(function(btn) {
      btn.addEventListener('click', function() {
        document.querySelectorAll('.service-option').forEach(function(b) {
          b.classList.remove('selected');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('selected');
        btn.setAttribute('aria-pressed', 'true');
        selectedService = btn.dataset.service;
        if (!dateInput.dataset.manual) {
          const target = selectedService === 'Friday Vespers' ? 5 : 6;
          const now = getZambiaDate();
          dateInput.value = shiftDate(now,(target - new Date(now+'T00:00Z').getUTCDay()+7)%7);
        }
        selectedTime    = btn.dataset.time;
        selectedStart   = btn.dataset.start;
        selectedEnd     = btn.dataset.end;
        checkStep1Valid();
      });
    });

    step1Next.addEventListener('click', function() { goToStep(2); });

    /* ── Step 2: name + phone ── */
    step2Back.addEventListener('click', function() { goToStep(1); });

    step2Next.addEventListener('click', function() {
      // Populate review card
      const name  = document.getElementById('visit-name').value.trim();
      const phone = document.getElementById('visit-phone').value.trim();

      document.getElementById('confirm-date').textContent    = formatDate(dateInput.value);
      document.getElementById('confirm-service').textContent = selectedService + ' · ' + selectedTime;

      const nameRow  = document.getElementById('confirm-name-row');
      const phoneRow = document.getElementById('confirm-phone-row');

      if (name) {
        document.getElementById('confirm-name').textContent = name;
        nameRow.style.display = '';
      } else {
        nameRow.style.display = 'none';
      }

      if (phone) {
        document.getElementById('confirm-phone').textContent = phone;
        phoneRow.style.display = '';
      } else {
        phoneRow.style.display = 'none';
      }

      // Wire up the calendar buttons now that we know the event details
      wireCalendarButtons();

      goToStep(3);
    });

    /* ── Step 3: calendar actions ── */
    function buildCurrentEvent() {
      const { start, end } = buildEventTimes(dateInput.value, selectedStart, selectedEnd);
      const name  = document.getElementById('visit-name').value.trim();
      const phone = document.getElementById('visit-phone').value.trim();

      // FIX: these used to be "\\n" (a literal backslash + "n", not a real
      // newline). escIcsText() only converts actual newline characters into
      // the ICS "\n" escape — with the old literal-backslash string it just
      // double-escaped the stray backslash instead, so downloaded .ics files
      // showed a raw "\n" printed in the description. Real newlines here let
      // escIcsText() produce a correct ICS line break.
      let description = `Visiting Makeni Central SDA Church for ${selectedService}.`;
      if (name)  description += `\nName: ${name}`;
      if (phone) description += `\nPhone: ${phone}`;

      return {
        title:       `${selectedService} — ${CHURCH_NAME}`,
        description,
        location:    CHURCH_ADDRESS,
        start,
        end
      };
    }

    function wireCalendarButtons() {
      const event = buildCurrentEvent();

      // Google Calendar link — just set the href, browser/OS handles the rest
      calGoogleBtn.href = buildGoogleCalendarUrl(event);

      // .ics download — rebuild on each click so it always reflects latest state
      calIcsBtn.onclick = function() {
        downloadIcsFile(event);
        window.SDAToast?.('📅 Calendar file downloaded — open it to add the reminder.', 'success', 4000);
      };
    }

    // Calendar exports work even when the visitor log is offline.
    async function saveVisitToServer() {
      const name  = document.getElementById('visit-name').value.trim();
      const phone = document.getElementById('visit-phone').value.trim();

      try {
        const response = await fetch('/api/visits', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            date:    dateInput.value,
            service: selectedService,
            time:    selectedTime,
            name,
            phone
          })
        });
        if (!response.ok) throw new Error('Visit log unavailable');
        window.SDAToast?.('We look forward to seeing you!', 'success', 3500);
      } catch (e) {
        window.SDAToast?.('We could not confirm your visit with the church. You are still welcome to attend.', 'error', 6500);
        console.warn('[visit planner] could not save visit to server:', e);
      }
    }

    step3Back.addEventListener('click', function() { goToStep(2); });
    step3Done.addEventListener('click', function() {
      saveVisitToServer();
      closeModal();
    });

    /* ── Close triggers ── */
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', function(e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });

    /* ── Wire the "Plan Your Visit" button ── */
    var planBtn  = document.getElementById('plan-visit-btn');
    if (planBtn) planBtn.addEventListener('click', openModal);

    // Expose globally in case needed
    window.openVisitModal  = openModal;
    window.closeVisitModal = closeModal;
  }

})();
