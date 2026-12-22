# Atelier vidéos — motion design des formations

Les sources des vidéos de formation, refaites en motion design à partir des vidéos filmées en magasin.
Chaque dossier contient une page `index.html` qui dessine la vidéo image par image (`window.render(t)`).
Pour une nouvelle vidéo : partir de la source la plus proche, la copier dans un nouveau dossier et l'adapter.

| Dossier | Vidéo produite | Durée |
|---|---|---|
| `livreur-1-borne/` | `videos/livreur-depart-1-borne.mp4` — la borne de départ (5 étapes) | 29 s |
| `livreur-2-commande/` | `videos/livreur-depart-2-commande.mp4` — vérifier la commande (5 contrôles) | 46 s |
| `livreur-3-sac/` | `videos/livreur-depart-3-sac.mp4` — le sac et le départ (4 gestes) | 36 s |
| `comptoir-pickup-1-appel/` | `videos/comptoir-pickup-1-appel.mp4` — prendre l'appel (3 étapes) | 24 s |
| `comptoir-pickup-2-pizza/` | `videos/comptoir-pickup-2-pizza.mp4` — encoder la pizza (5 étapes) | 32 s |
| `comptoir-pickup-3-terminer/` | `videos/comptoir-pickup-3-terminer.mp4` — vérifier et terminer (4 étapes) | 31 s |

`comptoir-pickup-commun/` contient les écrans de la caisse et le moteur partagés par ces 3 vidéos : chaque `index.html` ne décrit que le scénario (étapes, gestes, bulles). À réutiliser pour la commande en livraison.

## Rendu

Voir l'en-tête de `render.py`. Toujours regarder quelques images de contrôle (`--frames`) aux moments les plus chargés avant le rendu complet.
Miniature de l'app : une image tirée à 2 s (l'écran-titre), 540 px de large, dans `videos/posters/`.

## Charte (identique pour toutes les vidéos)

- Vertical 1080 × 1920, 30 images/s, MP4 H.264, sans son.
- Fond bleu nuit en dégradé (#173459 → #0A1628), accent orange #F08A24, texte blanc, police Inter.
- Intro : « FORMATION <POSTE> · ÉTAPE n » en orange, grand titre en blanc, sous-titre « n étapes/contrôles/gestes ».
- Chaque étape : pastille orange « ÉTAPE x / y » (ou CONTRÔLE, GESTE), titre court, scène au centre (carte arrondie), phrase d'explication en bas avec les mots clés en gras, barre de progression avec les libellés des étapes.
- Fin : « EN RÉSUMÉ » avec les étapes numérotées, puis « Prudence ! » (vidéos livreur).
- Gestes montrés par un rond de « tap » orange, zooms de caméra sur la zone utile, coche verte quand une action est validée.
- Données fictives (noms, adresses, téléphones) ; on garde les vrais intitulés des écrans du magasin.
- Ne pas redessiner le logo Domino's : seul le fichier officiel `logo.png` peut être utilisé.
