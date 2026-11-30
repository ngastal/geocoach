# Mise en place (à faire une fois, environ 30 minutes)

## 1. Dossier du projet
1. Crée un dossier, par exemple `Documents/geocoach`.
2. Dézippe dedans le pack fourni par ton coach (SPEC.md, CLAUDE.md, SETUP.md, PROMPT.md, dossier `data/`).

## 2. Claude Code
1. Ouvre l'app Claude sur ton PC, onglet **Code**.
2. Choisis le dossier `geocoach` comme projet.
3. Colle le contenu de `PROMPT.md` comme premier message.
Claude Code installera lui-même ce qu'il faut (Node.js si absent, il te le dira).

## 3. GitHub (pour avoir l'app en ligne, gratuit)
1. Crée un compte sur github.com si tu n'en as pas.
2. Claude Code créera le dépôt et la publication GitHub Pages avec toi (il te demandera de te connecter).

## 4. Clé Google Maps (pour les exercices Street View) — coût visé : 0 €
Google demande une carte bancaire pour activer l'API, mais l'usage gratuit couvre largement 1 à 2 h par jour. On ajoute en plus deux sécurités.

1. Va sur console.cloud.google.com, crée un projet « geocoach ».
2. Menu **Facturation** : associe un compte de facturation (carte bancaire).
3. **API et services → Bibliothèque** : active **Maps JavaScript API**.
4. **API et services → Identifiants → Créer des identifiants → Clé API**.
5. Clique sur la clé → **Restrictions** :
   - Restrictions d'application : *Sites web* → ajoute `http://localhost:5173/*` et `https://TON-PSEUDO-GITHUB.github.io/*`
   - Restrictions d'API : *Maps JavaScript API* uniquement.
6. **Sécurité 1 — budget** : Facturation → *Budgets et alertes* → budget de 1 € avec alertes à 50 % et 100 %.
7. **Sécurité 2 — plafond** : API et services → Maps JavaScript API → *Quotas* → baisse les limites journalières (par exemple 150 par jour). Au-delà, les exercices Street View s'arrêtent pour la journée au lieu de facturer.
8. Copie la clé dans GeoCoach → Réglages. Ne l'envoie à personne, ne la colle pas dans le chat.

## 5. Récupérer tes parties GeoGuessr
Dans ton Chrome habituel (connecté à GeoGuessr), ouvre `https://www.geoguessr.com/api/v3/games/<code-de-la-partie>`, copie tout le texte, colle-le dans GeoCoach → Import.
