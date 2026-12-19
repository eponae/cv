import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path, encoding) => readFileSync(new URL(path, root), encoding);
const json = (path) => JSON.parse(read(path, 'utf8'));

export const LANGS = ['fr', 'en'];

export const escape = (text) =>
  String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// **text** becomes a highlighted passage.
// medium.com rather than https://medium.com/.
const host = (url) => new URL(url).hostname.replace(/^www\./, '');

const rich = (text) => escape(text).replace(/\*\*(.+?)\*\*/g, '<mark>$1</mark>');

export function load() {
  return {
    site: json('content/site.json'),
    cv: Object.fromEntries(LANGS.map((lang) => [lang, json(`content/cv.${lang}.json`)])),
  };
}

const topic = (t) => `
          <details${t.open ? ' open' : ''}>
            <summary>
              <span><h3>${escape(t.title)}</h3><span class="gist">${escape(t.summary)}</span></span>
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path d="M12 3v18M3 12h18"/></svg>
            </summary>
            <ul>${t.points.map((p) => `<li>${escape(p)}</li>`).join('')}</ul>
          </details>`;

const job = (j) => `
      <section class="job">
        <p class="meta">${[j.dates, j.role, j.place].filter(Boolean).map(escape).join('<br>')}${j.url ? `<br><a href="${escape(j.url)}">${escape(host(j.url))}</a>` : ''}</p>
        <div>
          <h2>${escape(j.name)}</h2>
          <p class="summary">${rich(j.summary)}</p>${j.topics.map(topic).join('')}
        </div>
      </section>`;

export function html(cv, site) {
  const base = cv.lang === 'fr' ? './' : '../';
  const other = cv.lang === 'fr' ? 'en' : 'fr';
  const otherHref = cv.lang === 'fr' ? 'en/' : '../';
  const { ui } = cv;
  const url = site.url.replace(/\/$/, '');
  const head = [
    site.draft && '<meta name="robots" content="noindex">',
    url && `<link rel="canonical" href="${escape(url)}/${cv.lang === 'en' ? 'en/' : ''}">`,
    url && `<link rel="alternate" hreflang="fr" href="${escape(url)}/">`,
    url && `<link rel="alternate" hreflang="en" href="${escape(url)}/en/">`,
  ].filter(Boolean).join('\n  ');

  return `<!doctype html>
<html lang="${cv.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(cv.title)}</title>
  <meta name="description" content="${escape(cv.headline)}">
  ${head}
  <link rel="alternate" type="text/markdown" href="${base}cv.${cv.lang}.md">
  <link rel="icon" href="${base}assets/icon.svg" type="image/svg+xml">
  <link rel="preload" href="${base}assets/literata.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${base}assets/styles.css">
  <script src="${base}assets/client.js"></script>
</head>
<body>
  <div class="page">
    <nav aria-label="${escape(ui.nav)}">
      <a href="#experience">${escape(ui.experience)}</a>
      <a href="#skills">${escape(ui.skills)}</a>
      <a href="#contact">${escape(ui.contact)}</a>
      <a class="pill" href="${otherHref}" hreflang="${other}" lang="${other}">${escape(ui.otherLanguage)}</a>
      <button class="pill" type="button" data-theme-toggle data-dark="${escape(ui.dark)}" data-light="${escape(ui.light)}" hidden></button>
    </nav>
    <header>
      <h1>${escape(cv.name)}</h1>
      <p class="headline">${escape(cv.headline)}</p>
      <p class="about">${escape(cv.about)}</p>
    </header>
    <main>
      <div id="experience" class="jobs">${cv.experience.map(job).join('')}
      </div>
      <section id="skills" class="skills">
        <h2>${escape(ui.skills)}</h2>
        <dl>${cv.skills.map((s) => `
          <div><dt>${escape(s.label)}</dt><dd>${escape(s.value)}</dd></div>`).join('')}
        </dl>
      </section>
    </main>
    <footer id="contact">
      <a class="email" href="mailto:${escape(site.email)}">${escape(site.email)}</a>
      <p>${site.links.map((l) => `<a href="${escape(l.url)}">${escape(l.label)}</a>`).join('')}</p>
    </footer>${url ? `
    <p class="online">${escape(ui.online)} <a href="${escape(url)}/${cv.lang === 'en' ? 'en/' : ''}">${escape(url.replace(/^https?:\/\//, ''))}</a></p>` : ''}
  </div>
</body>
</html>
`;
}

export function markdown(cv, site) {
  const jobs = cv.experience.map((j) => [
    `### ${j.name}`,
    [j.role, j.dates, j.place, j.url && host(j.url)].filter(Boolean).join(', '),
    j.summary,
    ...j.topics.map((t) => `**${t.title}** (${t.summary})\n\n${t.points.map((p) => `- ${p}`).join('\n')}`),
  ].join('\n\n'));
  return `${[
    `# ${cv.name}`,
    cv.headline,
    cv.about,
    `## ${cv.ui.experience}`,
    ...jobs,
    `## ${cv.ui.skills}`,
    cv.skills.map((s) => `- **${s.label}**: ${s.value}`).join('\n'),
    `## ${cv.ui.contact}`,
    [`- ${site.email}`, ...site.links.map((l) => `- [${l.label}](${l.url})`)].join('\n'),
  ].join('\n\n')}\n`;
}

// Every page and file of the site, by path.
export function files() {
  const { site, cv } = load();
  const asset = (name) => read(`src/assets/${name}`);
  return new Map([
    ['index.html', html(cv.fr, site)],
    ['en/index.html', html(cv.en, site)],
    ...LANGS.map((lang) => [`cv.${lang}.md`, markdown(cv[lang], site)]),
    ...['styles.css', 'client.js', 'icon.svg', 'literata.woff2', 'OFL.txt'].map((n) => [`assets/${n}`, asset(n)]),
    ['_headers', read('src/_headers', 'utf8')],
  ]);
}
