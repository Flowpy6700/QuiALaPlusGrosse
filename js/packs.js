/**
 * Packs de catégories : regroupement par thème dans le salon.
 * Une catégorie qui n'est dans aucun pack va dans 🎲 Divers.
 * Le pack "adulte" est décoché par défaut (voir host.js).
 */
window.QALPG_PACKS = [
  { id: "jeux-video", name: "Jeux vidéo", emoji: "🎮", cats: ["ubisoft", "rockstar", "call-of-duty", "heros-jeux-video"] },
  { id: "films-series", name: "Films & séries", emoji: "🎬", cats: ["films-marvel", "films-dc", "films-pixar", "films-disney", "films-animation", "netflix"] },
  { id: "animes", name: "Animés", emoji: "🎌", cats: ["animes", "one-piece", "naruto", "dragon-ball"] },
  { id: "personnages", name: "Personnages", emoji: "🦸", cats: ["super-heros", "mechants", "harry-potter"] },
  { id: "musique", name: "Musique", emoji: "🎵", cats: ["chanteuses-inter", "chanteurs-inter", "chanteuses-franco", "chanteurs-franco", "genres-musicaux"] },
  { id: "internet", name: "Internet & créateurs", emoji: "📱", cats: ["streamers", "streameuses"] },
  { id: "manger-boire", name: "Manger & boire", emoji: "🍔", cats: ["fruits", "viennoiseries", "fast-food", "sodas", "eaux"] },
  { id: "geographie", name: "Géographie", emoji: "🌍", cats: ["pays", "capitales", "villes-france"] },
  { id: "culture-g", name: "Culture générale", emoji: "🧠", cats: ["historiques", "animaux", "matieres", "maladies"] },
  { id: "divers", name: "Divers", emoji: "🎲", cats: ["couleurs", "voitures", "vetements", "fetes", "prenoms-masculins", "prenoms-feminins"] },
  { id: "adulte", name: "Adulte", emoji: "🔞", cats: ["alcools", "actrices-x", "insultes"] },
  { id: "mes-categories", name: "Mes catégories", emoji: "⭐", cats: [], custom: true },
];
