# Changelog

## 0.1.1
- Icône du plugin (`.claude-plugin/icon.png`, générée par `tests/make-icon.mjs`) ; la validation stricte ne signale plus aucun avertissement.

## 0.1.0
- Runtime sans dépendance : contexte WebGL partagé, 7 shaders, verre réfractif, scroll, pointeur, texte.
- Générateur à graine : 12 thèmes OKLCH validés, 12 structures, ~28 sections, mode `--single`.
- Banc d'audit dans la page (`tests/audit.js`) et tests sans navigateur (`tests/run.mjs`).
- Plugin Claude Code : skill `web-studio` + 7 skills de design migrés.
- Photos et polices fournies par l'utilisateur (`brief.images`, `brief.fonts`), inlinées en `--single`.
- Contenus du brief échappés ; un brief court est complété par les textes d'exemple au lieu de planter.
- Verre et blobs 3D anti-crénelés ; canvas de région libérés hors écran.
- CI (tests sans navigateur, Linux et Windows, Node 20 et 22) et exemples en ligne (GitHub Pages).
- Vérifié : audit navigateur des 142 combinaisons à 375 px et 1000 px (Chromium) ; `claude plugin validate --strict` passait avant les derniers changements.
- Non vérifié : Firefox, Safari, téléphone réel, `file://` réel, une seule graine par combinaison.
