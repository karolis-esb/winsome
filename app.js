/* ==========================================================================
   WINSOME — Interactive Relay Demo & Page Interactions
   ========================================================================== */

const SCENARIOS = {
  bracket: {
    channel: 'WhatsApp · Coach',
    meta: 'SATURDAY TOURNAMENT / 3 GAMES',
    telemetry: ['OCR extracted 3 games', 'Coach confirmed YES', 'Sheet + .ics synced'],
    messages: [
      {
        type: 'inbound',
        sender: 'Coach Karolis · +1 (917) •••-9440',
        attachment: 'IMG_4821.png · Bay Area Winter Classic Bracket',
        text: 'Add these weekend games to the 14U schedule.'
      },
      {
        type: 'agent',
        sender: 'Winsome Relay · 1.8s',
        text: 'Parsed 3 games for 14U Boys (Dec 12–13):',
        list: [
          'Sat 9:15 AM vs. West Valley · Court 02 (401 Pierce Rd)',
          'Sat 1:40 PM vs. Peninsula Elite · Court 04',
          'Sun 11:00 AM · Seeded Bracket Play'
        ],
        prompt: 'Reply YES to save to Sheet & Calendar, or EDIT'
      },
      {
        type: 'inbound',
        sender: 'Coach Karolis',
        text: 'YES — notify parents now'
      },
      {
        type: 'agent',
        sender: 'Winsome Relay',
        text: 'Saved to Google Sheet & live .ics feed. Sent schedule update to 18 opted-in families across SMS & WhatsApp.'
      }
    ]
  },
  rsvp: {
    channel: 'SMS · Parent',
    meta: 'THURSDAY · 5:30 PM / COURT 02',
    telemetry: ['RSVP logged: IN', 'Answered from Club FAQ', 'Headcount: 11 / 12'],
    messages: [
      {
        type: 'agent',
        sender: 'Winsome Relay · 24h Reminder',
        text: 'Reminder: Thursday Practice is tomorrow at 5:30 PM on Court 02 (Menlo Gym). Reply IN, OUT, or LATE for Maya.'
      },
      {
        type: 'inbound',
        sender: 'Sarah (Maya’s Mom)',
        text: 'Maya is IN! Does she need the reversible navy jersey tomorrow?'
      },
      {
        type: 'agent',
        sender: 'Winsome Relay · 1.2s',
        text: 'Got it — Maya is marked IN for Thursday 5:30 PM. Yes, bring the reversible navy/ivory practice jersey and indoor court shoes.'
      }
    ]
  },
  faq: {
    channel: 'SMS → Coach → Auto-FAQ',
    meta: 'SELF-LEARNING CLUB MEMORY',
    telemetry: ['Escalated to Coach', 'Relayed to parent', 'FAQ tab updated'],
    messages: [
      {
        type: 'inbound',
        sender: 'Jenny (Leo’s Mom)',
        text: 'Hey! Are tournament parking passes included or do we pay at the gate?'
      },
      {
        type: 'agent',
        sender: 'Relay → Coach (Private Escalation)',
        text: 'New parent question from Jenny: "Are tournament parking passes included?" Reply naturally to answer & teach the FAQ.'
      },
      {
        type: 'inbound',
        sender: 'Coach Karolis',
        text: 'Tell Jenny parking is free in Lot B behind the gym.'
      },
      {
        type: 'agent',
        sender: 'Winsome Relay',
        text: 'Relayed to Jenny over SMS and permanently saved "Tournament Parking → Free in Lot B" to your club FAQ.'
      }
    ]
  }
};

let activeScenario = 'bracket';
let renderTimers = [];

function clearTimers() {
  renderTimers.forEach((id) => clearTimeout(id));
  renderTimers = [];
}

function renderScenario(key) {
  clearTimers();
  activeScenario = key;
  const data = SCENARIOS[key];
  if (!data) return;

  const chatCanvas = document.getElementById('chat-canvas');
  const metaEl = document.getElementById('stage-meta');
  const channelEl = document.getElementById('stage-channel');
  const telemetryEl = document.getElementById('stage-telemetry');

  metaEl.textContent = data.meta;
  channelEl.textContent = data.channel;

  document.querySelectorAll('.scenario-tab').forEach((btn) => {
    const isActive = btn.dataset.scenario === key;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });

  chatCanvas.innerHTML = '';
  telemetryEl.innerHTML = '';

  data.messages.forEach((msg, index) => {
    const timer = setTimeout(() => {
      const bubble = document.createElement('div');
      bubble.className = `msg msg--${msg.type}`;

      let html = `<span class="msg-sender">${escapeHtml(msg.sender)}</span>`;
      if (msg.attachment) {
        html += `<div class="msg-attachment"><span>▣</span><span>${escapeHtml(msg.attachment)}</span></div>`;
      }
      html += `<div>${escapeHtml(msg.text)}</div>`;
      if (msg.list && msg.list.length) {
        html += `<ul class="msg-list">${msg.list.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
      }
      if (msg.prompt) {
        html += `<span class="msg-prompt-chip">${escapeHtml(msg.prompt)}</span>`;
      }

      bubble.innerHTML = html;
      chatCanvas.appendChild(bubble);
    }, index * 240);
    renderTimers.push(timer);
  });

  const telemetryTimer = setTimeout(() => {
    telemetryEl.innerHTML = data.telemetry
      .map((item) => `<span class="telemetry-pill">${escapeHtml(item)}</span>`)
      .join('');
  }, data.messages.length * 240 + 80);
  renderTimers.push(telemetryTimer);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', () => {
  // Initialize hero interactive demo
  renderScenario('bracket');

  document.querySelectorAll('.scenario-tab').forEach((btn) => {
    btn.addEventListener('click', () => renderScenario(btn.dataset.scenario));
  });

  const replayBtn = document.getElementById('replay-demo');
  if (replayBtn) {
    replayBtn.addEventListener('click', () => renderScenario(activeScenario));
  }

  // Mobile menu toggle
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(open));
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Scroll reveal observer
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in-view'));
  }

  // Active section highlight in top nav rail
  const navLinks = document.querySelectorAll('.nav-rail a[href^="#"]');
  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === id));
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => navObserver.observe(sec));

    window.addEventListener(
      'scroll',
      () => {
        if (window.scrollY < 260) {
          navLinks.forEach((a) => a.classList.remove('active'));
        }
      },
      { passive: true }
    );
  }

  // Early access form handling
  const form = document.getElementById('access-form');
  const successBox = document.getElementById('form-success');
  const mailtoFallback = document.getElementById('mailto-fallback');

  if (form && successBox) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const club = document.getElementById('club-name').value.trim();
      const email = document.getElementById('work-email').value.trim();
      const sport = document.getElementById('sport-type').value;
      const teams = document.getElementById('team-count').value;

      if (!club || !email) return;

      const subject = encodeURIComponent(`Winsome Relay Early Access — ${club}`);
      const body = encodeURIComponent(
        `Hi Winsome team,\n\nWe'd love early access to Winsome Relay.\n\nClub / Organization: ${club}\nSport: ${sport}\nNumber of teams: ${teams}\nContact email: ${email}\n`
      );
      if (mailtoFallback) {
        mailtoFallback.href = `mailto:hello@winsomeai.com?subject=${subject}&body=${body}`;
      }

      form.style.display = 'none';
      successBox.classList.add('visible');
    });
  }
});
