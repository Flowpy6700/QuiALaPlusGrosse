/*
 * Packs de catégories : regroupement par thème dans le salon de l'écran hôte.
 *
 * - Chaque pack liste les "id" des catégories qu'il contient (voir js/categories.js).
 * - Une catégorie qui n'est dans aucun pack est rangée automatiquement dans « Divers ».
 * - Les catégories perso (créées depuis l'écran hôte) vont dans « Mes catégories ».
 * - Un pack vide (ex. Géographie tant qu'elle n'a pas de catégorie) n'est pas affiché.
 *
 * Pour ajouter une catégorie à un pack : ajouter son id dans la liste "cats" du pack.
 */
window.QALPG_PACKS = [
  { id: "jeux-video", name: "Jeux vidéo", emoji: "🎮",
    cats: ["ubisoft", "rockstar", "call-of-duty"] },
  { id: "films-series", name: "Films & séries", emoji: "🎬",
    cats: ["films-marvel", "films-dc", "films-pixar", "films-disney", "netflix"] },
  { id: "personnages", name: "Personnages", emoji: "🦸",
    cats: ["super-heros", "harry-potter"] },
  { id: "musique", name: "Musique", emoji: "🎵",
    cats: ["chanteuses-inter", "chanteurs-inter", "chanteuses-franco", "chanteurs-franco", "genres-musicaux"] },
  { id: "internet", name: "Internet & créateurs", emoji: "📱",
    cats: ["streamers", "streameuses"] },
  { id: "manger-boire", name: "Manger & boire", emoji: "🍔",
    cats: ["viennoiseries", "fast-food", "sodas", "eaux"] },
  { id: "geographie", name: "Géographie", emoji: "🌍",
    cats: [] },
  { id: "divers", name: "Divers", emoji: "🎲",
    cats: ["couleurs", "voitures", "prenoms-masculins", "prenoms-feminins"] },
  { id: "adulte", name: "Adulte", emoji: "🔞",
    cats: ["alcools", "actrices-x", "insultes"] },
  { id: "mes-categories", name: "Mes catégories", emoji: "⭐",
    cats: [], custom: true },
];
