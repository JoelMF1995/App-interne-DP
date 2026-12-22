# App-interne-DP — Premier Shift

App interne de formation des nouveaux employés (magasins de Chris).
En ligne : https://dp-interne.netlify.app/

## Contenu du dépôt

- `index.html` : toute l'app (HTML, CSS et JS dans un seul fichier, sans build).
- `logo.png` : le logo, affiché en haut de l'app.
- `fond.png` : le motif du fond (dessins et logo ton sur ton, gris très clair), façon WhatsApp.
- `videos/` : les vidéos de formation, en vertical (.mp4).
- `photos/` : les photos des étapes (affichées dans les écrans « À retenir » et dans « Revoir »).
- `atelier-videos/` : les sources des vidéos en motion design et le script de rendu (voir son README).
- `tests/test_parcours.py` : test du parcours sur un écran de téléphone, à lancer avant chaque mise en ligne.

## Ajouter ou changer une vidéo

1. Déposer le fichier `.mp4` dans `videos/`.
2. Dans `index.html`, bloc `CONTENU`, renseigner `video.url` avec le chemin, par exemple `videos/ma-video.mp4`. Pour un module en plusieurs parties, utiliser `parties:[...]` : chaque partie a sa vidéo et son écran « À retenir ».
3. Pousser sur `main` : Netlify remet le site en ligne tout seul.

## Modèle de module (à suivre pour tous les modules)

Parcours en formation : **ouverture → (vidéo → « À retenir ») × parties → Et si… → questions → fin**.

- `objectif` : une phrase, affichée sur l'écran d'ouverture.
- `parties` : 2 à 4 parties. Chaque partie a une vidéo de 45 s maximum (`video` avec `poster`, l'image d'aperçu), 3 à 5 `points`, et si possible une vraie `photo` du magasin.
- Chaque point : `{t, ic, a, crit}`
  - `t` : une seule action, qui commence par un verbe, 60 caractères maximum ;
  - `ic` : le pictogramme (liste `I` dans `index.html`) ;
  - `a` : `[début, fin]` en secondes, le passage rejoué quand on touche le point ;
  - `crit: true` : le point important de la partie (un seul), affiché en rouge et repris sur l'écran de fin.
- Les miniatures vont dans `videos/posters/`, les photos dans `photos/`.

## Version test livreur

- `livreur.html` : une version test avec seulement le poste Livreur et le module « Avant de partir » (puis « J'ai compris » et l'écran de fin qui renvoie vers « Revoir »).
- Lien à envoyer aux livreurs : https://dp-interne.netlify.app/livreur.html
- La progression y est séparée de l'app complète. Le QR code « Départ livreurs » imprimé depuis cette version ouvre la version test.
- Ce fichier est généré à partir de `index.html` : après une modification de l'app, il faut le refaire.

## Hors ligne

`sw.js` garde l'app, les photos et les vidéos sur le téléphone après la première ouverture. La page est toujours rechargée depuis Internet quand il y a du réseau, donc les mises à jour arrivent tout de suite. Si tu remplaces une vidéo ou une photo **sans changer son nom**, augmente le numéro `CACHE` en haut de `sw.js`.

## Vidéos en ligne

| Module | Fichier | Durée |
|---|---|---|
| Livreur › Avant de partir (1/3) — La borne de départ | `videos/livreur-depart-1-borne.mp4` | 29 s |
| Livreur › Avant de partir (2/3) — Vérifier la commande | `videos/livreur-depart-2-commande.mp4` | 46 s |
| Livreur › Avant de partir (3/3) — Le sac et le départ | `videos/livreur-depart-3-sac.mp4` | 36 s |
| Comptoir › Commande pick-up (1/3) — Prendre l'appel | `videos/comptoir-pickup-1-appel.mp4` | 24 s |
| Comptoir › Commande pick-up (2/3) — Encoder la pizza | `videos/comptoir-pickup-2-pizza.mp4` | 32 s |
| Comptoir › Commande pick-up (3/3) — Vérifier et terminer | `videos/comptoir-pickup-3-terminer.mp4` | 31 s |

## À ne pas faire

- Ne pas changer l'adresse du site : les QR codes imprimés sur les postes pointent vers elle.
- Ne pas renommer un fichier vidéo sans changer son chemin dans `index.html`.
