# Alice Rimassa's CV

A bilingual (French and English) static site, with light and dark modes and no dependencies.

## Getting started

```sh
npm run dev      # opens the CV locally
npm test         # checks both languages and the command
npm run build    # writes the site to dist/
```

Node.js 20 or later is all you need: there is nothing to install.

## Editing the content

The CV lives in `content/cv.fr.json` and `content/cv.en.json`; links and the email address are in `content/site.json`.
In a summary, `**text**` highlights the passage.

## Running the CV with one command

Once the repository is public:

```sh
npx github:eponae/cv          # French
npx github:eponae/cv --en     # English
npx github:eponae/cv --text   # Markdown, for an agent or a terminal
```

## Deploying

The `dist/` folder works with any static file host. `wrangler.jsonc` is ready for Cloudflare Workers: build command `npm run build`, deploy command `npx wrangler deploy`.

Before going public, in `content/site.json`:

- set `url` to the site's address
- set `draft` to `false`, otherwise search engines ignore the site

## Font

Literata, under the SIL Open Font License 1.1 (`src/assets/OFL.txt`).
