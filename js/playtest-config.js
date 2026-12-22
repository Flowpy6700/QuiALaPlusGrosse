/*
 * Réglages du Playtest (page playtest.html).
 *
 * testers : la liste des pseudos des testeurs (toujours affichée par ordre alphabétique).
 *           Tant qu'elle est vide, chacun tape son pseudo à la main.
 * maxClaims : nombre de cases qu'une personne peut réserver en même temps, toutes phases confondues
 *             (une case compte tant que son retour n'est pas donné).
 * phases  : les 5 semaines de test (du lundi au dimanche, dates au format AAAA-MM-JJ).
 */
window.QALPG_PLAYTEST = {
  testers: ["BaSaruu", "Coco Mojoo", "Fawell", "Flowpy Cataplexie", "Gouzou", "Justhoo", "Kilico", "Marzo", "Mustaflux", "Nogyrone", "Nuage", "Rafy", "Taiyô"],
  maxClaims: 5,
  phases: [
    { n: 1, start: "2026-12-28", end: "2027-01-03" },
    { n: 2, start: "2027-01-04", end: "2027-01-10" },
    { n: 3, start: "2027-01-11", end: "2027-01-17" },
    { n: 4, start: "2027-01-18", end: "2027-01-24" },
    { n: 5, start: "2027-01-25", end: "2027-01-31" },
  ],
};
