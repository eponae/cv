# Alice Rimassa's CV

A bilingual (French and English) static site, with light and dark modes and no dependencies.

## Getting started

```sh
npm run dev      # opens the CV locally
npm test         # checks both languages and the command
npm run build    # writes the site to dist/
npm run pdf      # prints the CV to pdf/, in both languages
```

Node.js 20 or later is all you need: there is nothing to install.

## Editing the content

The CV lives in `content/cv.fr.json` and `content/cv.en.json`; links and the email address are in `content/site.json`.
In a summary, `**text**` highlights the passage.

## PDF

`npm run pdf` prints a one-page summary, `pdf/alice-rimassa-cv-fr.pdf` and `pdf/alice-rimassa-cv-en.pdf`, from the same content: summaries and skills only, without the sub-sections. Once `url` is set in `content/site.json`, the PDF links to the online version for the details. It needs a locally installed Chrome or Chromium (set `CHROME_PATH` if it is elsewhere). The PDFs are committed: regenerate them whenever the content or the styles change.

## Running the CV with one command

Once the repository is public:

```sh
npx github:eponae/cv          # French
npx github:eponae/cv --en     # English
npx github:eponae/cv --text   # Markdown, for an agent or a terminal
```

## Technical choices

- **Plain Node.js, no dependencies.** A one-page CV doesn't need a framework. `src/site.mjs` renders the HTML from template strings, `scripts/build.mjs` writes it to `dist/`, and `bin/cv.mjs` serves it locally. With nothing to install, `npx github:eponae/cv` starts at once and there is no dependency to keep up to date. Astro was the original plan and remains an option if the site grows a blog or project pages.
- **Content as JSON, separate from the design.** `content/cv.fr.json` and `content/cv.en.json` hold the text; editing it never touches the markup. A test checks that both languages have the same structure, so a missing translation fails CI.
- **Bilingual static pages.** French at `/`, English at `/en/`, with `hreflang` links between them. Each page also exists as Markdown (`cv.fr.md`, `cv.en.md`), and `--text` and `--json` give agents a readable version.
- **Light and dark modes in CSS.** Colours use `light-dark()` and follow the visitor's system setting. A small script (`src/assets/client.js`) adds a toggle, remembers the choice and loads before rendering to avoid a flash of the wrong theme.
- **Progressive disclosure.** Each experience shows a summary, and the details sit in native `<details>` elements: no JavaScript needed to expand them.
- **PDF from the same source.** `scripts/pdf.mjs` prints the site with a local headless Chrome, so the PDF is never out of sync with the site. The print stylesheet keeps it to one A4 page (summaries and skills only) and links to the online version for the details. Chrome was chosen over Playwright to avoid installing a dependency and a browser download.
- **Self-hosted font and strict security headers.** Literata is served from the site itself (no request to Google Fonts), and `src/_headers` sets a Content Security Policy that only allows the site's own files.

## Deployment and infrastructure

| Piece | Choice | Why |
| --- | --- | --- |
| Source | Private GitHub repository `eponae/cv` | Private until the text is final and cleared with Medium |
| CI | GitHub Actions (`.github/workflows/ci.yml`) | Runs `npm test` and `npm run build` on every push and pull request |
| Hosting | Cloudflare Workers, static assets only (`wrangler.jsonc`) | Free, HTTPS included, requests to static files are not billed, and works with a private repository (GitHub Pages' free plan needs a public one) |
| Address | `https://cv-alice-rimassa.cv-alice-rimassa.workers.dev` | Free Cloudflare subdomain: no domain to pay for or manage |

To deploy by hand, after `npx wrangler login`:

```sh
npm run build
npx wrangler deploy
```

The `dist/` folder also works with any other static file host. Deployment is manual for now; it can move to GitHub Actions with a Cloudflare API token stored as a repository secret.

Before going public, in `content/site.json`:

- set `url` to the final address (it drives the canonical links and the link in the PDF), then run `npm run pdf`
- set `draft` to `false`, otherwise search engines ignore the site

## Font

Literata, under the SIL Open Font License 1.1 (`src/assets/OFL.txt`).
