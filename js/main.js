// === Toggle helper ===
function toggle(el, className = 'open') {
  if (el) el.classList.toggle(className);
}

// === Dark Mode Toggle ===
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;

function setTheme(dark) {
  if (dark) {
    html.classList.add('dark-mode');
    localStorage.setItem('theme', 'dark');
  } else {
    html.classList.remove('dark-mode');
    localStorage.setItem('theme', 'light');
  }
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    setTheme(!html.classList.contains('dark-mode'));
  });
}

// === Sidebar Toggle (Mobile) ===
document.addEventListener('DOMContentLoaded', () => {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  const menuToggle = document.getElementById('menuToggle');

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      toggle(sidebar);
      toggle(overlay, 'show');
    });
  }

  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar?.classList.remove('open');
      overlay.classList.remove('show');
    });
  }

  // === Unit Toggle in Sidebar ===
  document.querySelectorAll('.toggle-unit').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const unit = btn.getAttribute('data-unit');
      const sub = document.getElementById('sub-' + unit);
      const chevron = btn.querySelector('.chevron');
      if (sub) {
        toggle(sub);
        toggle(chevron);
      }
    });
  });

  // === Topic Toggle (on unit pages) ===
  document.querySelectorAll('.topic-header').forEach((header) => {
    header.setAttribute('role', 'button');
    header.setAttribute('tabindex', '0');
    const toggleTopic = () => {
      const body = header.nextElementSibling;
      const toggler = header.querySelector('.toggle');
      if (body) toggle(body);
      if (toggler) toggle(toggler);
    };
    header.addEventListener('click', toggleTopic);
    header.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleTopic();
      }
    });
  });

  // === Reading Progress Bar ===
  const readingBar = document.getElementById('readingProgress');
  if (readingBar) {
    const updateProgress = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total <= 0) return;
      readingBar.style.width = (doc.scrollTop / total) * 100 + '%';
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
  }

  // === Back to Top ===
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    const toggleBackToTop = () => backToTop.classList.toggle('show', window.scrollY > 600);
    toggleBackToTop();
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // === Page TOC + Scroll-spy (unit pages) ===
  const pageToc = document.getElementById('pageToc');
  if (pageToc) {
    const sections = [...document.querySelectorAll('.topic-section')];
    if (sections.length) {
      const links = [];
      const list = document.createElement('ul');
      sections.forEach((section) => {
        const header = section.querySelector('.topic-header');
        const title = header?.querySelector('h2');
        if (!section.id || !title) return;
        const num = header.querySelector('.topic-num');
        const a = document.createElement('a');
        a.href = '#' + section.id;
        a.textContent = (num ? num.textContent + ' ' : '') + title.textContent;
        const li = document.createElement('li');
        li.appendChild(a);
        list.appendChild(li);
        links.push({ id: section.id, link: a });
      });
      if (links.length) {
        pageToc.appendChild(list);

        const setActive = (id) => {
          links.forEach(({ link }) => link.classList.toggle('active', link.getAttribute('href') === '#' + id));
          document.querySelectorAll('.subtopics a').forEach((a) => {
            a.classList.toggle('active', a.getAttribute('href')?.endsWith('#' + id));
          });
        };

        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) setActive(entry.target.id);
            });
          },
          { rootMargin: '-15% 0px -75% 0px' }
        );
        sections.forEach((s) => observer.observe(s));
        setActive(sections[0].id);
      }
    }
  }

  // === Unit Progress (localStorage) ===
  const PROGRESS_KEY = 'bio-progress';
  const getProgress = () => {
    try {
      return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {};
    } catch {
      return {};
    }
  };
  const saveProgress = (data) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
    } catch {}
  };

  const currentUnit = document.body.dataset.unit;
  const markCompleteBtn = document.getElementById('markComplete');
  if (markCompleteBtn && currentUnit) {
    const syncBtn = () => {
      const done = !!getProgress()[currentUnit];
      markCompleteBtn.classList.toggle('done', done);
      markCompleteBtn.textContent = done ? '✓ Unidad completada' : 'Marcar unidad como completada';
    };
    syncBtn();
    markCompleteBtn.addEventListener('click', () => {
      const p = getProgress();
      p[currentUnit] = !p[currentUnit];
      saveProgress(p);
      syncBtn();
    });
  }

  const progressSummary = document.getElementById('progressSummary');
  if (progressSummary) {
    const p = getProgress();
    const units = ['u1', 'u2', 'u3', 'u4'];
    const done = units.filter((u) => p[u]).length;
    const label = progressSummary.querySelector('.progress-label');
    const fill = progressSummary.querySelector('.progress-fill');
    if (label) label.textContent = `${done} de ${units.length} unidades completadas`;
    if (fill) fill.style.width = (done / units.length) * 100 + '%';
    document.querySelectorAll('.unit-card[data-unit]').forEach((card) => {
      card.classList.toggle('completed', !!p[card.dataset.unit]);
    });
  }
});
