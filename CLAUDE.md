# CLAUDE.md — GeoCoach

Tu construis **GeoCoach**, l'app d'entraînement GeoGuessr de Nicolas. Lis `SPEC.md` en entier avant d'écrire du code : c'est la référence. Ce fichier donne les règles de travail.

## Utilisateur
- Nicolas, francophone, pas développeur. Interface 100 % en français. Explique ce que tu fais en phrases courtes, sans jargon.
- Il veut apprendre vite : chaque écran doit mener à une action d'entraînement en un clic.

## Stack imposée
- Vite + React + TypeScript (strict). Pas de framework UI lourd : CSS simple (variables CSS, thème clair/sombre).
- Dexie (IndexedDB) pour tout le stockage. Export/import JSON complet.
- Google Maps JavaScript API chargée dynamiquement avec la clé lue dans les Réglages (IndexedDB). Jamais de clé dans le code, dans `.env` commité, ni dans le dépôt.
- Leaflet + tuiles OpenStreetMap/CARTO pour la carte de réponse.
- Turf (modules ciblés) pour point-dans-polygone et points aléatoires. Natural Earth via `world-atlas` (TopoJSON) + `topojson-client`.
- Tests : Vitest pour la logique (score, SM-2, décodage panoId, import GeoGuessr, tirage pondéré).
- Déploiement : GitHub Pages via GitHub Actions (`base` Vite réglé sur le nom du dépôt).

## Règles de contenu
- Tout fait géographique affiché vient de `data/*.json` ou des notes de Nicolas. N'invente aucun indice. S'il manque une info, affiche « À compléter » et ajoute-la à la liste « À vérifier ».
- Plonk It : liens externes uniquement (`https://www.plonkit.net/<pays>`), jamais d'image ou de texte copié.
- Street View : mode No Move strict (pas de déplacement : `clickToGo: false`, `linksControl: false`, `addressControl: false`, `showRoadLabels: false`, pas de plein écran Google, pas de lien vers Google Maps pendant la question). Rotation et zoom autorisés.
- Couverture officielle uniquement : garder un panorama seulement si son `copyright` contient « Google ».
- Une seule instance `StreetViewPanorama` réutilisée avec `setPano()` ; compteur des chargements visible dans Réglages.

## Ergonomie des exercices
- Raccourcis clavier partout : 1–8 pour les continents, chiffres/lettres pour les QCM, Entrée pour valider, Espace pour passer à la suite.
- Grandes cibles (44 px min), lisible à 360 px de large (téléphone plus tard).
- Correction toujours en 3 lignes max en haut : juste/faux par étage, indice décisif, « ce que tu aurais dû vérifier ». Détails repliables en dessous.
- Minuteur visible sur les exercices chronométrés.

## Façon de travailler
- Avance version par version (V0, V1, V2… dans SPEC.md §8). À la fin de chaque version : lance les tests, lance l'app, vérifie le critère « terminé », puis résume à Nicolas en 5 lignes max ce qu'il peut tester et comment.
- Commits petits et clairs, en français.
- Avant toute dépendance nouvelle non listée ici, explique pourquoi en une phrase.
- Ne touche jamais aux fichiers `data/*.json` sans le dire : ce sont les fiches de cours relues par le coach.

## Données de référence de Nicolas (pour vérifier l'import)
Baseline du 30/11/2026, A Community World, No Move, 120 s : parties 10 756, 18 205, 12 347 (moyenne 13 769). Jetons : `yYEFpL8yRttu31hd`, `veXcPK2jEpveEzIS`, `fB6wKzZO2fDBDsQh`.
