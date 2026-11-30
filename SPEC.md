# GeoCoach — spécification

Une seule application web pour apprendre GeoGuessr, pensée comme un entonnoir : **bon continent → bon pays → bonne région**.
Utilisateur unique : Nicolas (pseudo GeoGuessr « Cannakiwi »). Interface et contenu en **anglais** (décision du 30/11/2026 : Nicolas fait ses recherches en anglais).
Objectif : passer de 13 769 de moyenne sur A Community World (No Move, baseline du 30/11/2026) au rang Master en Duels classés.

---

## 1. Principes d'apprentissage (non négociables, chaque module doit en appliquer au moins deux)

1. **Rappel actif** : l'utilisateur répond AVANT de voir la réponse. Jamais de lecture passive seule.
2. **Répétition espacée** : chaque fait appris devient une carte planifiée (algorithme SM-2 simplifié, section 6).
3. **Discrimination** : on entraîne les pays qui se ressemblent ENSEMBLE (paires et groupes de confusion), pas isolément.
4. **Entrelacement** : une séance mélange les sujets ; pas 30 minutes du même thème.
5. **Feedback immédiat et précis** : après chaque réponse, montrer l'indice décisif et ce qui aurait dû être vérifié.
6. **Mesure par étage** : chaque réponse est notée séparément au niveau continent, pays et région.

## 2. Architecture

- **Une seule app**, statique, sans serveur : Vite + React + TypeScript.
- **Stockage** : IndexedDB (via Dexie). Export/import complet en JSON (sauvegarde + envoi au coach).
- **Street View** : Google Maps JavaScript API (`StreetViewPanorama` + `StreetViewService`). La clé API est saisie dans l'écran Réglages et stockée localement, jamais dans le code ni le dépôt.
- **Carte pour placer ses réponses** : Leaflet + tuiles OpenStreetMap/CARTO (gratuit, pas de quota Google consommé).
- **Frontières** : Natural Earth admin-0 (domaine public) via le paquet npm `world-atlas` ou `geojson` local ; régions admin-1 pour les grands pays au niveau 3.
- **Géométrie** : `@turf/boolean-point-in-polygon`, `@turf/random` (points aléatoires dans un polygone), distance haversine.
- **Déploiement** : GitHub Pages (gratuit), pour l'utiliser aussi sur téléphone plus tard. La clé Google est restreinte au domaine GitHub Pages + localhost.
- **Sans clé Google** : l'app fonctionne entièrement sauf les modules Street View, qui affichent un message « Ajoute ta clé dans Réglages ».

## 3. Données fournies (dossier `data/`)

| Fichier | Contenu |
|---|---|
| `countries.json` | 119 pays/territoires couverts : région, tier (Core/Regular/Rare), conduite (L/R), écriture/langue, indices clés, lignes, plaques, confusions |
| `level1.json` | Tout le contenu du niveau 1 : côtés de conduite, familles d'écriture avec échantillons, zones de lignes, mots du panneau stop, règle du soleil, biomes, bases caméra |
| `clusters.json` | Les 12 groupes de confusion du niveau 2, avec les discriminants entre pays |

Ces fichiers sont la source de vérité du contenu. L'app ne doit pas inventer de faits : tout indice affiché vient de ces fichiers ou des notes de l'utilisateur. Un bouton « Signaler une erreur » sur chaque fiche ajoute une note dans une liste à revoir.

Ajouter à `countries.json` à l'import : un champ `iso2` (à dériver du nom) et `continent` normalisé parmi : Europe, Asia, Middle East, Africa, North America, Central America & Caribbean, South America, Oceania. (Le champ `region` actuel regroupe Asie+Moyen-Orient et toutes les Amériques : à découper.)

## 4. Le programme (curriculum)

### Niveau 1 — Bon continent
Porte de sortie : **moins de 5 % d'erreurs de continent sur les 100 derniers rounds** (exercices + parties importées) ET 25 cartes du niveau maîtrisées (intervalle ≥ 7 jours).

| Module | Contenu (source : level1.json) | Exercices |
|---|---|---|
| 1.1 Côté de conduite | Liste des pays à gauche | Cartes ; Routine Street View (question conduite) |
| 1.2 Écritures | Familles + échantillons | Sprint écritures |
| 1.3 Lignes | Zones de couleur de lignes | Cartes ; Routine Street View (question lignes) |
| 1.4 Mot du stop | STOP / ALTO / PARE / ARRÊT / DUR / … | Cartes ; Élimination |
| 1.5 Soleil & biomes | Règle hors tropiques ; biomes par continent | Cartes ; Entonnoir (étage continent) |
| 1.6 Caméra & voiture | Gen 2/3/4, voiture bleue Gen 4, caméra basse, smallcam | Cartes |

### Niveau 2 — Bon pays
Porte : **85 % de pays justes sur 100 rounds** ET maîtrise ≥ 80 % sur chacun des 12 groupes.
- 2.1 Pays « un seul regard » (indice unique, gain maximal) — liste dans `level1.json > oneLook`.
- 2.2 Gros pays fréquents (tier Core).
- 2.3 Groupes de confusion (`clusters.json`), un par semaine, dans l'ordre du fichier.

### Niveau 3 — Bonne région
Porte : moyenne ≥ 4 000 pts/round sur les pays Core dans l'Entonnoir.
- 3.1 Règle du centre (pin au barycentre de la couverture quand aucune info).
- 3.2 Grandes régions (3 à 5 par pays) pour : USA, Brésil, Russie, Canada, Australie, Argentine, Indonésie, Mexique, Japon, France, Espagne, Turquie.
- 3.3 Détails (préfixes de plaques, indicatifs, numéros de routes) — contenu à produire plus tard avec le coach.

Le niveau courant est débloqué/ verrouillé par les portes ; les modules d'un niveau supérieur restent accessibles en « aperçu » mais ne sont pas proposés par le Coach du jour.

## 5. Modules de l'app

### 5.1 Coach du jour (écran d'accueil)
- Affiche : niveau actuel, porte à franchir (jauge), série de jours, temps fait aujourd'hui / objectif.
- Génère la **séance du jour** selon la durée choisie (60 ou 120 min) — voir section 7.
- Bouton « Commencer » qui enchaîne les blocs avec un minuteur.
- Fin de séance : mini-bilan (3 chiffres + 3 priorités pour demain) et bouton « Copier le bilan pour le coach ».

### 5.2 Cartes (répétition espacée)
- Cartes générées depuis `level1.json`, `countries.json` et `clusters.json` (types : fait → pays, pays → fait, discriminant A vs B).
- Cartes générées automatiquement depuis les erreurs (parties importées et exercices).
- Réponse : l'utilisateur tape ou choisit, puis note Raté / Difficile / Bon / Facile.
- Chaque carte a un lien « Voir sur Plonk It » vers `https://www.plonkit.net/<slug-pays>` (lien externe uniquement, aucune image copiée).

### 5.3 Sprint écritures
- 20 échantillons de texte (level1.json > scripts[].samples), 6 s chacun, QCM de 4 langues/pays proches (ex. russe / ukrainien / bulgare / serbe).
- Score, temps moyen, confusions enregistrées.

### 5.4 Élimination
- Énoncé de 2 à 4 indices tirés des fiches pays (« conduite à gauche + bords jaunes + ‹STOP› + hémisphère sud ») → choisir le pays parmi 4, chrono 15 s.
- Les distracteurs viennent du même groupe de confusion.

### 5.5 Routine Street View (perception)
- Un panorama (No Move : rotation et zoom autorisés, déplacement interdit, adresse et noms de routes masqués).
- Questions rapides : conduite (G/D) ; hémisphère (N/S/tropiques) ; famille d'écriture ; couleur de la ligne centrale/bords.
- Correction automatique avec la fiche du pays réel.
- But : automatiser la routine **conduite → soleil → écriture/stop → lignes** avant toute réflexion.

### 5.6 Entonnoir (exercice principal)
- Panorama No Move, chronomètre 120 s total.
- Étape 1 : choisir le continent (8 boutons). Étape 2 : choisir le pays (pays couverts du continent choisi, ou tous si mauvais continent — l'erreur est enregistrée). Étape 3 : cliquer la position sur la carte.
- Score : continent (0/1), pays (0/1), points région = `round(5000 * exp(-10 * d / D))` avec `d` distance en km et `D` = 18 500 km (calibré sur la carte A Community World).
- Correction : position réelle, distance, fiche pays, « Ce que tu aurais dû vérifier » (conduite, écriture, lignes, plaques de la fiche), lien Plonk It, bouton « Ajouter une carte ».
- Variantes : « Paquet groupe » (panoramas d'un seul groupe de confusion), « Sprint continent » (20 panoramas, étape 1 seulement, 8 s chacun).

### 5.7 Carte muette
- Cliquer un pays (niveau 2) ou une région admin-1 (niveau 3) sur une carte sans noms.

### 5.8 Import GeoGuessr
- Zone de collage : JSON de `https://www.geoguessr.com/api/v3/games/<token>` (l'utilisateur l'ouvre lui-même, connecté, et colle le texte).
- Pour chaque round : pays réel et pays deviné (point dans polygone), continent juste/faux, distance, score, temps.
- Le `panoId` du JSON est encodé en hexadécimal ASCII : le décoder (ex. `6D3858...` → `m8XwH_...`) pour rouvrir ce panorama exact dans l'Entonnoir (« Revoir mes rounds ratés »).
- Champ facultatif par round : « Ce que j'ai vu / pourquoi » (texte libre ou dictée).
- Plus tard : Duels (format différent, à ajouter quand on aura un exemple de JSON).

### 5.9 Stats
- Précision par étage (continent / pays / région) sur 7 jours, 30 jours, total.
- Matrice de confusion (pays réel × pays répondu) ; top 10 des confusions.
- Maîtrise par pays (précision glissante sur les 20 derniers rounds) et par groupe.
- Courbe des scores A Community World importés.

### 5.10 Réglages
- Clé Google Maps ; durée de séance par défaut ; export / import JSON ; réinitialisation.

## 6. Algorithmes

- **Répétition espacée (SM-2 simplifié)** : facilité initiale 2,5 ; Raté → intervalle 1 jour (10 min si dans la séance), facilité −0,2 ; Difficile ×1,2 ; Bon × facilité ; Facile × facilité × 1,3. Maîtrisée = intervalle ≥ 7 jours.
- **Réservoir de panoramas** : pour chaque pays, tirer un point aléatoire dans son polygone → `StreetViewService.getPanorama({location, radius: 50000, source: 'outdoor', preference: 'nearest'})` → garder si `copyright` contient « Google » (couverture officielle) ET si la position du panorama est dans le bon pays. Stocker `{panoId, lat, lng, iso2}` dans IndexedDB ; viser 40 panoramas par pays, remplis en tâche de fond. Pondération du tirage : Core ×3, Regular ×2, Rare ×1, puis ×2 pour les pays faibles de l'utilisateur.
- **Coût Street View** : réutiliser UNE seule instance `StreetViewPanorama` et changer de panorama avec `setPano()`. Compteur local des chargements dans Réglages. Le quota gratuit Google est de 5 000 chargements Street View dynamiques par mois ; l'utilisateur pose en plus un plafond quotidien dans Google Cloud (voir SETUP.md).

## 7. Séance du jour (générée)

| Bloc | 60 min | 120 min |
|---|---|---|
| Cartes dues (répétition espacée) | 10 | 15 |
| Nouveau contenu du module en cours (lecture courte + cartes créées) | 10 | 15 |
| Routine Street View ou Sprint écritures | 10 | 15 |
| Entonnoir (pondéré sur les faiblesses) | 20 | 35 |
| Partie GeoGuessr (country streak ou carte imposée) + import | 10 | 35 |
| Bilan | — | 5 |

Le Coach choisit la carte GeoGuessr imposée selon le module : niveau 1 = country streak sur A Community World ; niveau 2 = carte LearnableMeta du groupe en cours ; niveau 3 = cartes régionales.

## 8. Phases de construction (avec Claude Code)

| Version | Contenu | Critère « terminé » |
|---|---|---|
| V0 — socle | Projet Vite+React+TS, Dexie, chargement des 3 fichiers data, Réglages, export/import, déploiement GitHub Pages | L'app s'ouvre en local et en ligne ; l'export JSON contient les données |
| V1 — sans Street View | Coach du jour (sans blocs Street View), Cartes, Sprint écritures, Élimination, Import GeoGuessr, Stats de base | Nicolas fait une séance de 60 min complète ; l'import de ses 3 parties de référence donne 13 769 de moyenne |
| V2 — Street View | Réservoir de panoramas, Routine Street View, Entonnoir, Revoir mes rounds ratés | 20 rounds d'Entonnoir jouables d'affilée sans erreur, adresse et routes invisibles |
| V3 — finitions | Paquets groupe, Sprint continent, Carte muette, portes de niveau, bilan pour le coach, mise en page téléphone | Les portes du niveau 1 se calculent toutes seules |
| V4 — niveau 3 | Régions admin-1, contenu régions des 12 grands pays | Entonnoir notant la région |

## 9. Hors périmètre

- Aucun script, extension ou triche dans GeoGuessr pendant les parties classées.
- Aucune copie d'images ou de textes de Plonk It : liens uniquement.
- Pas de compte utilisateur ni de serveur.
