# CV d'Alice Rimassa

Site statique bilingue, en clair et en sombre, sans aucune dépendance.

## Démarrer

```sh
npm run dev      # ouvre le CV en local
npm test         # vérifie les deux langues et la commande
npm run build    # écrit le site dans dist/
```

Node.js 20 ou plus récent suffit, il n'y a rien à installer.

## Modifier le texte

Le contenu est dans `content/cv.fr.json` et `content/cv.en.json`, les liens et l'e-mail dans `content/site.json`.
Dans un résumé, `**texte**` surligne le passage.

## Lancer le CV en une commande

Une fois le dépôt public :

```sh
npx github:eponae/cv          # français
npx github:eponae/cv --en     # anglais
npx github:eponae/cv --text   # Markdown, pour un agent ou un terminal
```

## Mettre en ligne

Le dossier `dist/` convient à n'importe quel hébergeur de fichiers statiques. `wrangler.jsonc` est prêt pour Cloudflare Workers : commande de build `npm run build`, commande de déploiement `npx wrangler deploy`.

Avant la mise en ligne publique, dans `content/site.json` :

- renseigner `url` avec l'adresse du site
- passer `draft` à `false`, sinon les moteurs de recherche ignorent le site

## Police

Literata, sous licence SIL Open Font License 1.1 (`src/assets/OFL.txt`).
