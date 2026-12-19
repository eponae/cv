# Alice Rimassa's CV

A bilingual (French and English) static site, with light and dark modes and no dependencies.

**Live: [cv-alice-rimassa.cv-alice-rimassa.workers.dev](https://cv-alice-rimassa.cv-alice-rimassa.workers.dev)** ([English](https://cv-alice-rimassa.cv-alice-rimassa.workers.dev/en/)) · PDF: [français](pdf/alice-rimassa-cv-fr.pdf), [English](pdf/alice-rimassa-cv-en.pdf)

## Getting started

```sh
npm run dev      # opens the CV locally
npm test         # checks both languages and the command
npm run build    # writes the site to dist/
npm run pdf      # prints the CV to pdf/, in both languages
npm run deploy   # builds and publishes the site to Cloudflare Workers
```

Node.js 20 or later is all you need: there is nothing to install. The PDF also needs Chrome, and the deployment a Cloudflare login.

## Editing the content

The CV lives in `content/cv.fr.json` and `content/cv.en.json`; links and the email address are in `content/site.json`.
In a summary, `**text**` highlights the passage. An experience can have a `url`: its domain shows as a small link under the dates and the role.

## PDF

`npm run pdf` prints a one-page summary, `pdf/alice-rimassa-cv-fr.pdf` and `pdf/alice-rimassa-cv-en.pdf`, from the same content: summaries and skills only, without the sub-sections. Once `url` is set in `content/site.json`, the PDF links to the online version for the details. It needs a locally installed Chrome or Chromium (set `CHROME_PATH` if it is elsewhere). The PDFs are committed: regenerate them whenever the content or the styles change.

## Maintaining the CV

### One-time setup on a new machine

- Node.js 20 or later, Git, and Google Chrome (or Chromium) for the PDF
- [GitHub CLI](https://cli.github.com) signed in: `gh auth login`
- Cloudflare signed in: `npx wrangler login`

```sh
gh repo clone eponae/cv
cd cv
npm test
```

### Updating the CV

```sh
git pull                       # start from the latest version
# edit content/cv.fr.json and content/cv.en.json, always both
npm test                       # both languages must have the same structure
npm run dev                    # check the French page in the browser
node bin/cv.mjs --en           # check the English page
npm run pdf                    # regenerate both PDFs
git add -A
git commit -m "Update the CV"  # in English
git push                       # CI runs the tests and the build
npm run deploy                 # build and publish the site
```

Open `pdf/alice-rimassa-cv-fr.pdf` and `pdf/alice-rimassa-cv-en.pdf` before committing: the PDF must stay on one page. If a longer text pushes it to two, shorten the summaries or the skills.

### Managing the deployment

```sh
npx wrangler deployments list  # past deployments of the site
npx wrangler rollback          # go back to the previous deployment
npx wrangler whoami            # which Cloudflare account is signed in
```

### Search engines

The site is open to search engines. To hide it again, set `draft` to `true` in `content/site.json`: every page then gets a `noindex` tag. Run `npm run pdf`, commit, push and `npm run deploy`.

## Running the CV with one command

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
| Source | Public GitHub repository [`eponae/cv`](https://github.com/eponae/cv) | Open, so anyone can read the code or run the CV with `npx github:eponae/cv` |
| CI | GitHub Actions (`.github/workflows/ci.yml`) | Runs `npm test` and `npm run build` on every push and pull request |
| Hosting | Cloudflare Workers, static assets only (`wrangler.jsonc`) | Free, HTTPS included, requests to static files are not billed, and no build step on the host: the site is built locally |
| Address | `https://cv-alice-rimassa.cv-alice-rimassa.workers.dev` | Free Cloudflare subdomain: no domain to pay for or manage |

To deploy by hand, after `npx wrangler login` (`npm run deploy` does both steps):

```sh
npm run build
npx wrangler deploy
```

The `dist/` folder also works with any other static file host. Deployment is manual for now; it can move to GitHub Actions with a Cloudflare API token stored as a repository secret.

`url` in `content/site.json` drives the canonical links and the link in the PDF: if the address changes, update it and run `npm run pdf`.

## Font

Literata, under the SIL Open Font License 1.1 (`src/assets/OFL.txt`).

## Made with Claude Code

This project was made with [Claude Code](https://claude.com/claude-code), Anthropic's AI coding agent. The design mockups, the code, the tests, the PDF and the deployment were produced in conversation with Claude, from Alice's own content and choices. `AGENTS.md` holds the instructions for agents working on the repository.
