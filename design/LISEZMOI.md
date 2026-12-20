# Pistes de direction artistique

Maquettes de la nouvelle DA du salon (écran hôte), faites sur le canvas Claude :
https://claude.ai/artifact/Muevg4bBnfC2Y1V3YicL3v

- `canvas-da/project/` : les planches du canvas (`*.dc.html`) et leur disposition (`canvas.json`).
  La page la plus récente est « Comptoir : étal de bocaux » (fichiers `V11*.dc.html`).
- `canvas-da/gen*.py` : les scripts qui fabriquent les planches. Chaque version reprend la précédente :
  `gen16.py` lance `gen15.py`, qui lance `gen14.py`, puis `gen13.py`, qui lance `gen12.py`, etc. Pour tout régénérer :
  `python design/canvas-da/gen16.py design/canvas-da`
- `canvas-salon/project/` : les premières propositions de mise en page du salon (A à E, D retenue en v65).

Les images (aubergine, logo AFK) sont appelées en `/_blob/...` : elles ne s'affichent que dans le canvas,
pas en ouvrant le fichier en local. Les originaux sont dans `img/`.

Choix validés à ce jour :
- le marché (version minimaliste), avec le logo AFK en grand sur l'enseigne ;
- le comptoir : modes en planches clouées, phrase d'explication manuscrite, **ticket de la partie** pour les réglages ;
- catégories : des bocaux ; on touche un bocal pour l'ouvrir et cocher ses catégories, le niveau descend quand on en retire (vue validée, avec l'animation) ;
- à choisir : l'étal calme (18 bocaux de la même couleur) ou une étagère de 9 grands bocaux à la fois ;
- « Tester le micro » ouvre la même fenêtre, avec l'aubergine qui parle et les mots qui sortent de sa bouche ;
- retirés : l'aubergine derrière les modes ; flèches du ticket alignées.
