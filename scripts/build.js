const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TEMPLATES = path.join(ROOT, 'templates');
const PAGES_TEMPLATES = path.join(TEMPLATES, 'pages');

// Load config
const pages = JSON.parse(fs.readFileSync(path.join(__dirname, 'pages.json'), 'utf-8'));

// Load partials
const partials = {};
for (const name of ['head', 'sidebar', 'topbar', 'overlay', 'unit-nav']) {
  partials[name] = fs.readFileSync(path.join(TEMPLATES, `${name}.html`), 'utf-8');
}

/**
 * Simple template engine supporting:
 *   {{KEY}}          — value replacement
 *   {{#KEY}}...{{/KEY}} — conditional block (includes content if KEY is truthy)
 */
function render(template, vars) {
  // Process conditional blocks first: {{#KEY}}...{{/KEY}}
  let result = template.replace(/\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (match, key, content) => {
    return vars[key] ? content : '';
  });

  // Replace simple values: {{KEY}}
  result = result.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    return vars[key] !== undefined ? vars[key] : match;
  });

  return result;
}

for (const page of pages) {
  console.log(`Building: ${page.out}...`);

  // Build variables for template rendering
  // Add both original and UPPERCASE versions for template compatibility
  const vars = {};
  for (const [key, value] of Object.entries(page)) {
    vars[key] = value;
    vars[key.toUpperCase()] = value;
  }

  // Additional UPPER_SNAKE_CASE aliases for camelCase keys that don't auto-convert cleanly
  vars.UNIT_TAG_CLASS = vars.unitTagClass || '';
  vars.UNIT_TAG_TEXT = vars.unitTagText || '';
  vars.PAGE_TITLE = vars.pageTitle || '';
  vars.PREV_LABEL = vars.prevLabel || '';
  vars.PREV_TITLE = vars.prevTitle || '';
  vars.PREV_URL = vars.prevUrl || '';
  vars.NEXT_LABEL = vars.nextLabel || '';
  vars.NEXT_TITLE = vars.nextTitle || '';
  vars.NEXT_URL = vars.nextUrl || '';
  vars.META_DESC = vars.metaDesc || '';

  // Sidebar: map active and openUnit to boolean flags
  const active = page.active;
  vars.ACTIVE_INDEX = active === 'index' ? true : false;
  vars.ACTIVE_QUIZZES = active === 'quizzes' ? true : false;
  vars.ACTIVE_GLOSSARY = active === 'glossary' ? true : false;
  vars.ACTIVE_1 = active === '1' ? true : false;
  vars.ACTIVE_2 = active === '2' ? true : false;
  vars.ACTIVE_3 = active === '3' ? true : false;
  vars.ACTIVE_4 = active === '4' ? true : false;
  vars.OPEN_1 = page.openUnit === 1 ? true : false;
  vars.OPEN_2 = page.openUnit === 2 ? true : false;
  vars.OPEN_3 = page.openUnit === 3 ? true : false;
  vars.OPEN_4 = page.openUnit === 4 ? true : false;

  // Render partials
  const headHtml = render(partials.head, vars);
  const sidebarHtml = render(partials.sidebar, vars);
  const topbarHtml = render(partials.topbar, vars);
  const overlayHtml = partials.overlay;  // no vars needed

  // Load page-specific content
  let contentHtml;
  if (page.template === 'unit') {
    // Unit template: read unit.html wrapper and replace {{CONTENT}}
    let unitTemplate = fs.readFileSync(path.join(PAGES_TEMPLATES, 'unit.html'), 'utf-8');

    // Load content from contentFile
    const unitContent = fs.readFileSync(path.join(PAGES_TEMPLATES, page.contentFile), 'utf-8');

    // Generate unit-nav
    const unitNav = render(partials['unit-nav'], vars);

    // Replace {{CONTENT}} and {{UNIT_NAV}}
    unitTemplate = unitTemplate.replace('{{CONTENT}}', unitContent);
    unitTemplate = unitTemplate.replace('{{UNIT_NAV}}', unitNav);

    contentHtml = render(unitTemplate, vars);
  } else {
    // Simple page: content is directly in templates/pages/<template>.html
    contentHtml = fs.readFileSync(path.join(PAGES_TEMPLATES, `${page.template}.html`), 'utf-8');
  }

  // Generate script tags
  const scriptTags = (page.scripts || []).map(s => `  <script src="${s}"></script>`).join('\n');

  // Assemble full HTML
  const bodyAttr = vars.UNIT_TAG_CLASS ? ` data-unit="${vars.UNIT_TAG_CLASS}"` : '';
  const fullHtml = `<!DOCTYPE html>
<html lang="es">
<head>
${headHtml}
</head>
<body${bodyAttr}>
<div class="reading-progress" id="readingProgress" aria-hidden="true"></div>

${sidebarHtml}

${overlayHtml}

<a href="#main-content" class="skip-link">Saltar al contenido principal</a>

<main id="main-content">
${topbarHtml}

  <div class="content">
${contentHtml}
  </div>
</main>

<button class="back-to-top" id="backToTop" aria-label="Volver arriba" type="button">↑</button>

${scriptTags}
</body>
</html>
`;

  // Write output
  const outPath = path.join(ROOT, page.out);
  const outDir = path.dirname(outPath);
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  fs.writeFileSync(outPath, fullHtml, 'utf-8');
  console.log(`  -> ${page.out} written (${Buffer.byteLength(fullHtml, 'utf-8')} bytes)`);
}

console.log('\nBuild complete!');
