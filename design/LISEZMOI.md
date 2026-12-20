# Pistes de direction artistique

Maquettes de la nouvelle DA du salon (écran hôte), faites sur le canvas Claude :
https://claude.ai/artifact/Muevg4bBnfC2Y1V3YicL3v

- `canvas-da/project/` : les planches du canvas (`*.dc.html`) et leur disposition (`canvas.json`).
  La page la plus récente est « Comptoir : étal de bocaux » (fichiers `V10*.dc.html`).
- `canvas-da/gen*.py` : les scripts qui fabriquent les planches. Chaque version reprend la précédente :
  `gen15.py` lance `gen14.py`, qui lance `gen13.py`, qui lance `gen12.py`, etc. Pour tout régénérer :
  `python design/canvas-da/gen15.py design/canvas-da`
- `canvas-salon/project/` : les premières propositions de mise en page du salon (A à E, D retenue en v65).

Les images (aubergine, logo AFK) sont appelées en `/_blob/...` : elles ne s'affichent que dans le canvas,
pas en ouvrant le fichier en local. Les originaux sont dans `img/`.

Choix validés à ce jour :
- le marché (version minimaliste), avec le logo AFK en grand sur l'enseigne ;
- le comptoir : modes en planches clouées, phrase d'explication manuscrite, **ticket de la partie** pour les réglages ;
- catégories : l'étal de bocaux (18 packs sur 2 étagères) ; on touche un bocal pour l'ouvrir et choisir ses catégories ;
- retirés : l'aubergine derrière les modes ; flèches du ticket alignées.
