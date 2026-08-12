// Data loaded from js/data/glossary-data.js — global GLOSSARY_DATA

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('glossary-items');
  const searchInput = document.getElementById('glossary-search');
  const letterNav = document.getElementById('letter-nav');
  if (!container) return;
  if (!letterNav) return;

  const items = [...GLOSSARY_DATA].sort((a, b) =>
    a.term.localeCompare(b.term, 'es')
  );

  function render(filterLetter = '', filterText = '') {
    container.innerHTML = '';
    let currentLetter = '';

    const filtered = items.filter((item) => {
      const matchLetter =
        !filterLetter || item.term[0].toUpperCase() === filterLetter;
      const termMatch =
        item.term.toLowerCase().includes(filterText.toLowerCase());
      const defMatch =
        item.def.toLowerCase().includes(filterText.toLowerCase());
      return matchLetter && (termMatch || defMatch);
    });

    for (const item of filtered) {
      const letter = item.term[0].toUpperCase();
      if (letter !== currentLetter) {
        currentLetter = letter;
        const divider = document.createElement('div');
        divider.className = 'glossary-letter-divider';
        divider.textContent = letter;
        container.appendChild(divider);
      }

      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `
        <div class="term">${item.term}</div>
        <div class="def">${item.def}</div>
      `;
      container.appendChild(div);
    }

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'text-center';
      empty.style.cssText = 'color:#5d6d7e;padding:40px;';
      empty.textContent = 'No se encontraron términos.';
      container.appendChild(empty);
    }
  }

  // Build letter navigation
  const seen = {};
  const letters = [];

  for (const item of items) {
    const l = item.term[0].toUpperCase();
    if (!seen[l]) {
      seen[l] = true;
      letters.push(l);
    }
  }
  letters.sort();

  for (const letter of letters) {
    const btn = document.createElement('button');
    btn.textContent = letter;
    btn.setAttribute('aria-label', `Filtrar por letra ${letter}`);
    btn.addEventListener('click', () => {
      letterNav.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      render(letter, searchInput?.value || '');
    });
    letterNav.appendChild(btn);
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      letterNav.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      render('', searchInput.value);
    });
  }

  render();
});
