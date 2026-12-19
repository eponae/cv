# Alice Rimassa's CV

This repository holds a CV in French and English. It has no dependencies and needs Node.js 20 or later.

## Read the CV

- `node bin/cv.mjs --text` or `--text --en`: Markdown
- `node bin/cv.mjs --json` or `--json --en`: structured data
- Sources: `content/cv.fr.json`, `content/cv.en.json`

## View the CV

`node bin/cv.mjs` (or `--en`) serves the site on `127.0.0.1` and opens it. With `--no-open`, it only prints the address.

## Edit the CV

- Change the text in `content/`, always in both languages.
- `**text**` highlights a passage in a `summary`.
- Do not invent facts, figures or dates.
- Write all documentation, code comments and commit messages in English.
- Run `npm test`, then `npm run build`.
- After changing the content or the styles, run `npm run pdf` and commit the PDFs too.
