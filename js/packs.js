/**
 * Packs de catégories : regroupement par thème dans le salon.
 * Une catégorie qui n'est dans aucun pack va dans 🎲 Divers.
 * Le pack "adulte" est décoché par défaut (voir host.js).
 */
window.QALPG_PACKS = [
  { id: "jeux-video", name: "Jeux vidéo", emoji: "🎮", cats: ["jeux-video-tous", "ubisoft", "rockstar", "call-of-duty", "jeux-nintendo", "pokemon", "heros-jeux-video", "lol", "valorant", "consoles"] },
  { id: "films-series", name: "Films & séries", emoji: "🎬", cats: ["films-marvel", "films-dc", "films-pixar", "films-disney", "films-animation", "series-animation", "dessins-animes-enfance", "netflix", "series-tv", "star-wars", "films-horreur", "comedies-fr", "chaines-tv", "acteurs-fr", "acteurs-hollywood", "tele-realite", "candidats-tele-realite", "james-bond", "genres-films", "attractions-disney", "humoristes"] },
  { id: "animes", name: "Animés", emoji: "🎌", cats: ["animes", "mangas", "one-piece", "naruto", "dragon-ball", "shojo"] },
  { id: "personnages", name: "Personnages", emoji: "🦸", cats: ["super-heros", "mechants", "harry-potter", "simpson", "personnages-disney", "contes", "personnages-bd-franco-belge", "super-pouvoirs", "got", "seigneur-anneaux", "kaamelott", "monstres", "personnages-marvel", "personnages-dc"] },
  { id: "musique", name: "Musique", emoji: "🎵", cats: ["chanteuses-inter", "chanteurs-inter", "chanteuses-franco", "chanteurs-franco", "genres-musicaux", "rappeurs-fr", "rappeurs-us", "groupes-duos-musique", "danses", "tubes-2000", "groupes-rock"] },
  { id: "internet", name: "Internet & créateurs", emoji: "📱", cats: ["streamers", "streameuses", "reseaux-sociaux", "memes-internet", "sites-internet"] },
  { id: "manger-boire", name: "Manger & boire", emoji: "🍔", cats: ["fruits", "viennoiseries", "fast-food", "sodas", "eaux", "legumes", "epices", "sauces", "patisseries", "specialites-fr", "fromages", "bonbons", "chocolats-biscuits", "pates-italien", "plats-monde", "frigo", "glaces", "supermarche", "cafes", "cereales", "energy-drinks"] },
  { id: "geographie", name: "Géographie", emoji: "🌍", cats: ["pays", "capitales", "villes-france", "regions", "departements", "monuments", "iles", "villes-monde", "etats-us", "metro-paris", "villes-jo"] },
  { id: "culture-g", name: "Culture générale", emoji: "🧠", cats: ["historiques", "animaux", "matieres", "maladies", "metiers", "planetes", "instruments", "chiens", "langues", "mythologie", "philosophes", "peintres", "presidents-fr", "complots", "dinosaures", "fleurs-plantes", "oiseaux", "inventions-20e", "animaux-marins", "insectes", "arbres", "elements-chimiques", "corps-humain", "rois-france", "phobies", "famille", "unites-mesure", "guerres", "monnaies", "demons"] },
  { id: "sport", name: "Sport", emoji: "⚽", cats: ["sports", "footballeurs", "clubs-foot", "marques-sport", "pilotes-f1", "nba", "tennis", "combat", "sportifs-fr", "musculation"] },
  { id: "marques", name: "Marques", emoji: "🛍️", cats: ["marques-vetements", "marques-jouets", "marques-hightech", "enseignes-magasins", "marques-chaussures", "maquillage", "parfums", "marques-luxe", "telephones"] },
  { id: "divers", name: "Divers", emoji: "🎲", cats: ["couleurs", "voitures", "vetements", "fetes", "transports", "mots-anglais", "prenoms-masculins", "prenoms-feminins", "objets-qui-vibrent", "objets-achetes-par-deux", "objets-quon-perd", "jeux-de-societe", "choses-qui-fondent", "choses-qui-collent", "choses-dans-une-trousse"] },
  { id: "adulte", name: "Adulte", emoji: "🔞", cats: ["alcools", "actrices-x", "insultes", "sites-x", "categories-x", "positions-sexuelles", "sextoys", "synonymes-caca", "synonymes-penis", "synonymes-vulve", "bieres", "cocktails", "cigarettes", "cannabis", "drogues", "vins", "fetiches", "surnoms-seins", "synonymes-sexe", "synonymes-fesses", "synonymes-testicules", "endroits-amour"] },
  { id: "mes-categories", name: "Mes catégories", emoji: "⭐", cats: [], custom: true },
];
