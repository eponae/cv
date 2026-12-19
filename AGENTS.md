# CV d'Alice Rimassa / Alice Rimassa's CV

Ce dépôt contient un CV en français et en anglais. Il n'a aucune dépendance et demande Node.js 20 ou plus récent.
This repository holds a CV in French and English. It has no dependencies and needs Node.js 20 or later.

## Lire le CV / Read the CV

- `node bin/cv.mjs --text` ou `--text --en` : Markdown
- `node bin/cv.mjs --json` ou `--json --en` : données structurées / structured data
- Sources : `content/cv.fr.json`, `content/cv.en.json`

## Afficher le CV / View the CV

`node bin/cv.mjs` (ou `--en`) ouvre le site sur `127.0.0.1`. Avec `--no-open`, la commande affiche seulement l'adresse.

## Modifier le CV / Edit the CV

- Changer le texte dans `content/`, toujours dans les deux langues.
- `**texte**` surligne un passage dans un résumé (`summary`).
- Ne pas inventer de faits, de chiffres ou de dates.
- Lancer `npm test` puis `npm run build`.
