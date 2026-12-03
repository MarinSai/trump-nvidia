# Sources du graphique « La part de Donald Trump dans Nvidia »

## Compiler
`npm install` puis `npm run build` : compile FR, ES et IT et copie les fichiers à la racine du dépôt (`index.html`, `es.html`, `it.html`).

- Textes : `src/textes.js` (fr, es, it).
- Graphique : `src/App.svelte` (événements annotés : tableau `EVTS`).
- Données du graphique : `src/data.json` (date, borne basse et borne haute en millions de dollars, cours de clôture).
- Animation d'apparition (4,5 s, une seule fois, à l'entrée à l'écran) : `DUREE` dans `src/App.svelte`. `?t=2.5` dans l'adresse fige l'animation à 2,5 s.

## Données (`donnees/`)
- `trades_2025.tsv` : transactions Nvidia de 2025 relevées dans le rapport annuel 278e (exercice 2025, reçu par l'OGE le 30 juin 2026), avec page, ligne et compte. Les trois lignes du compte n° 3 reprennent à l'identique celles du compte n° 2 alors que ce compte déclare moins de 1 001 $ de Nvidia au 31 décembre 2025 : elles sont exclues du calcul.
- `trades_2026.tsv` : transactions Nvidia des rapports 278-T de janvier à septembre 2026 (43 lignes, toutes vérifiées sur les PDF de l'OGE).
- `prices_raw.txt` : cours de clôture NVDA (Yahoo Finance).
- `transactions_nvidia_trump.csv`, `serie_position_nvidia.csv` : versions lisibles (Datawrapper).
- `calcul_fourchette.py` : calcul de la fourchette.

## Méthode
Les déclarations ne donnent que des tranches de montant. Chaque transaction est convertie en actions au cours de clôture du jour : la borne basse retient le bas de chaque achat et le haut de chaque vente, la borne haute l'inverse (même méthode que le Financial Times). En 2025, le calcul est fait compte par compte à partir des valeurs déclarées au 31 décembre 2025, sans qu'un compte puisse passer sous zéro, et croisé avec la valeur déclarée fin 2024 (0,6 à 1,3 million de dollars). Les rapports de 2026 n'indiquent pas le compte : la fourchette est alors calculée globalement. Après le 24 septembre 2026, dernière transaction déclarée, le nombre d'actions est supposé constant.
