# Qui a la plus grosse ? — notes pour Claude

## Liens à retrouver
- **Canvas des maquettes de DA (salon)** : https://claude.ai/artifact/Muevg4bBnfC2Y1V3YicL3v
  La page la plus récente est « Comptoir : étal de bocaux ». Les fichiers et scripts sont aussi dans `design/` (voir `design/LISEZMOI.md`).
- Jeu en ligne : https://flowpy6700.github.io/QuiALaPlusGrosse/
- Page playtest : https://flowpy6700.github.io/QuiALaPlusGrosse/playtest.html

## Façon de travailler
- **Pousser directement chaque modification** sur `main`, sans demander l'accord. Changer quelque chose dans Supabase (SQL) demande toujours un oui dans le chat.
- À chaque mise en ligne :
  - augmenter `APP_VERSION` dans `js/common.js` et `?v=N` dans tous les fichiers `.html` ;
  - ajouter une ligne à « Historique des versions » du README ;
  - lancer `node --check` sur les fichiers `js/` ;
  - committer et pousser, puis vérifier que la page en ligne a changé.
- Mettre à jour le README (section « À faire » et historique) quand quelque chose est décidé.
- Chaque jeu AFK Games affiche le logo AFK.

## Où en est la DA du salon
Le README, section « À faire », dit ce qui est validé et ce qui reste à choisir.
