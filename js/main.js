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
});
