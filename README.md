# Prepzy · tableau de bord du lancement

Petit site statique pour savoir où en est le lancement de Prepzy et quoi faire ensuite.
Aucune installation, aucune étape de build : trois fichiers HTML/CSS/JS, publiés tels quels sur GitHub Pages.

## Ce qu'il fait

- **Vue d'ensemble** : avancement total, tâches faites, tâches cochées cette semaine, courbe d'avancement sur 7 ou 30 jours, prochaines actions et avancement par rubrique.
- **Rubriques** (Administratif & Apple, Technique, Légal, Marketing, Lancement) : cocher, ajouter, renommer (clic sur le titre), supprimer (avec « Annuler »), changer le statut (à faire → en cours → en attente), filtrer.
- **Prochaines actions** : les tâches marquées d'un drapeau, ce qui attend un tiers, puis la première tâche ouverte de chaque rubrique.
- **Revenus** : emplacement des chiffres RevenueCat, marqué « À connecter », et courbe des ventes avec des données d'exemple signalées comme telles.
- **Sauvegarde** : export et import JSON, retour à la liste de départ.
- **Recherche** de tâches et **thème** clair ou sombre.

### Raccourcis

| Touche | Action |
| --- | --- |
| `D` | Thème clair / sombre |
| `/` ou `Ctrl+K` | Rechercher une tâche |
| `Échap` | Fermer la recherche, le menu ou la barre latérale |

## Design

Le design reprend le bloc **dashboard-1** et le cadre **app-shell-1** d'Efferd (composants shadcn/ui, trouvés sur 21st.dev) : cadre centré de 64rem bordé à gauche et à droite, ligne pleine largeur sous l'en-tête, barre latérale de 16rem, cellules séparées par des lignes de 1px, palette neutre en oklch, police Geist, graphique en aires empilées avec halo au survol, tableaux aux lignes de 56px. Il est réécrit en HTML/CSS/JS sans React ni build ; les valeurs (couleurs, rayons, tailles, espacements) sont celles du design d'origine. L'orange Prepzy sert au logo, aux cases cochées et au drapeau.

La courbe d'avancement est calculée à partir des dates de création et de fin des tâches : elle se remplit au fil des jours.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure de la page et icônes |
| `styles.css` | Style (reprise du design Efferd dashboard-1, orange Prepzy `#F97316` en accent) |
| `app.js` | Logique : état, rendu, sauvegarde |
| `data.js` | **Liste de départ** des tâches (modifiable) |
| `config.js` | Adresse des statistiques RevenueCat (vide pour l'instant) |
| `playstore.js`, `playstore.css`, `playstore/` | Page **Sortie Play Store** : point d'étape, fiche à copier et visuels, dans la DA de Prepzy (texte modifiable en haut de `playstore.js`) |
| `.github/workflows/pages.yml` | Publication automatique sur GitHub Pages à chaque push sur `main` |

## Lancer en local

Ouvre simplement `index.html` dans le navigateur (double-clic).

Ou, pour un vrai petit serveur local (Python est déjà installé) :

```powershell
python -m http.server 5173 --directory "F:\Taff\projet perso\prepzy-dashboard"
```

puis ouvre http://localhost:5173.

> L'état enregistré dépend de l'adresse : ce que tu coches en ouvrant le fichier directement n'apparaît pas sur http://localhost:5173, ni sur le site en ligne. Pour passer de l'un à l'autre : **Sauvegarde → Exporter**, puis **Importer** de l'autre côté.

## Où sont mes données ?

- Dans le `localStorage` du navigateur, clé `prepzy-dashboard:v1`. Rien n'est envoyé à un serveur.
- Elles disparaissent si tu vides les données du site ou changes de navigateur : **exporte régulièrement** (bouton « Exporter » en haut à droite). La page Sauvegarde te prévient si le dernier export date de plus d'une semaine.
- Les fichiers `*.json` sont ignorés par git (`.gitignore`) pour qu'une sauvegarde ne finisse pas en ligne par erreur.

**Important :** un site GitHub Pages est public, même si le dépôt est privé (sur un compte gratuit, il faut d'ailleurs un dépôt public pour utiliser Pages). Tout le monde peut donc lire `data.js` (la liste de départ). Tes cases cochées et tes ajouts, eux, restent dans ton navigateur. Ne mets rien de confidentiel dans `data.js` ni dans `config.js`. La page porte une balise `noindex` pour ne pas apparaître dans les moteurs de recherche, mais ce n'est pas une protection.

## Modifier la liste de départ

`data.js` sert à la fois de liste de départ et de source de mises à jour :

1. Modifie les tâches dans `data.js` (chaque tâche garde son `id`, ne le change pas).
2. **Augmente `version` de 1.**
3. Pousse sur `main`. À la visite suivante, chaque navigateur applique les changements : nouvelles rubriques et tâches, nouveaux statuts, drapeaux et notes. Un petit message indique le nombre de changements.

Règles de la synchronisation :
- une tâche cochée dans le navigateur n'est jamais décochée ;
- les tâches ajoutées à la main dans le navigateur ne sont pas touchées ;
- une tâche de la liste supprimée dans le navigateur ne revient pas ;
- pour renommer une tâche, change son titre et ajoute l'ancien dans `was: ["ancien titre"]`.

« Rétablir la liste de départ » (page Sauvegarde) repart de zéro avec `data.js`.

## Mise en ligne sur GitHub Pages

1. Créer un dépôt séparé, par exemple `prepzy-dashboard` (pas le dépôt de l'app).
2. Pousser ce dossier sur la branche `main`.
3. Dans le dépôt : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
4. Le workflow « Publier sur GitHub Pages » se lance à chaque push. L'adresse sera `https://<ton-compte>.github.io/prepzy-dashboard/`.

## Brancher RevenueCat (plus tard, sans risque)

La clé secrète RevenueCat (`sk_…`) donne accès à toutes les données d'abonnement : **elle ne doit jamais se trouver dans ce site**, ni dans `config.js`, ni dans un commit. Tout ce qui est sur GitHub Pages est public.

Le principe : une Cloud Function du projet Firebase `appdemo-repas` garde la clé, interroge RevenueCat et ne renvoie que des chiffres agrégés.

1. **Ranger la clé dans Secret Manager** (depuis le dossier de l'app Prepzy) :
   ```powershell
   firebase functions:secrets:set REVENUECAT_SECRET_KEY
   firebase functions:secrets:set DASHBOARD_TOKEN
   ```
   `DASHBOARD_TOKEN` est un long mot de passe aléatoire que tu inventes, qui sert seulement à ouvrir les statistiques (révocable à tout moment, sans toucher à RevenueCat).

2. **Ajouter une fonction HTTP** dans `functions/` de l'app, par exemple `dashboardStats` :
   - elle lit les deux secrets (`defineSecret`) ;
   - elle refuse toute requête dont l'en-tête `Authorization` n'est pas `Bearer <DASHBOARD_TOKEN>` ;
   - elle n'autorise (CORS) que l'origine `https://<ton-compte>.github.io` ;
   - elle appelle l'API RevenueCat (endpoint « overview metrics » du projet) avec la clé secrète ;
   - elle renvoie uniquement :
     ```json
     { "activeSubscribers": 12, "activeTrials": 4, "mrr": 63.92, "revenue28d": 71.9,
       "currency": "EUR", "updatedAt": "2026-12-03T10:00:00Z" }
     ```
   - option : mettre le résultat en cache quelques minutes (Firestore ou mémoire) pour limiter les appels.

   Comme l'app a déjà des Cloud Functions (webhook RevenueCat), on peut aussi calculer ces chiffres à partir des événements du webhook stockés dans Firestore, sans même appeler l'API RevenueCat.

3. **Dans ce site**, mettre l'adresse de la fonction dans `config.js` :
   ```js
   window.PREPZY_CONFIG = { revenueCatStatsUrl: "https://europe-west1-appdemo-repas.cloudfunctions.net/dashboardStats" };
   ```
   Cette adresse peut être publique : sans le jeton, la fonction ne répond rien.

4. **Sur la page Revenus**, saisir le jeton `DASHBOARD_TOKEN`. Il reste dans le `localStorage` de ton navigateur, jamais dans le code.

Les cartes passent alors de « À connecter » aux vrais chiffres.

## Alternative : Obsidian

Si un jour le site ne convient plus, la même organisation tient dans un coffre Obsidian : une note par rubrique avec des cases `- [ ]`, et le plugin communautaire Dataview (ou Tasks) pour une note « Prochaines actions » qui regroupe les tâches marquées `#maintenant`. Moins joli, mais synchronisé avec tes notes.
