# CSS voor de galerij

`styles.css` bevat het donkere ontwerp. `portfolio.css` is gegenereerd met Tailwind CSS 4.3.5; wijzig dat bestand niet handmatig. De Tailwind-klassen gebruiken `tw:` zonder globale Preflight-reset.

Na wijzigingen aan de `tw:`-klassen in `index.html`, lokaal opnieuw bouwen:

```sh
cd nas
npm ci --ignore-scripts
npm run build:css
```

Neem de bijgewerkte `portfolio.css` mee in dezelfde commit. De NAS publiceert alleen de statische bestanden en hoeft Tailwind of Node.js niet te installeren.
