/**
 * Packs de catégories : regroupement par thème dans le salon.
 * Une catégorie qui n'est dans aucun pack va dans 🎲 Divers.
 * Le pack "adulte" est décoché par défaut (voir host.js).
 */
window.QALPG_PACKS = [
  { id: "jeux-video", name: "Jeux vidéo", emoji: "🎮", cats: ["jeux-video-tous", "ubisoft", "rockstar", "call-of-duty", "jeux-star-wars", "jeux-mobiles", "jeux-nintendo", "pokemon", "heros-jeux-video", "lol", "valorant", "consoles"] },
  { id: "films-series", name: "Films", emoji: "🎬", cats: ["films-marvel", "films-dc", "films-pixar", "films-disney", "films-animation", "films-horreur", "comedies-fr", "star-wars-films", "james-bond-films", "genres-films", "acteurs-fr", "acteurs-hollywood"] },
  { id: "series-tele", name: "Séries & télé", emoji: "📺", cats: ["series-tv", "series-fr", "netflix", "series-animation", "dessins-animes-enfance", "tele-realite", "candidats-tele-realite", "chaines-tv", "humoristes"] },
  { id: "animes", name: "Animés", emoji: "🎌", cats: ["animes", "mangas", "one-piece", "naruto", "dragon-ball", "shojo"] },
  { id: "personnages", name: "Personnages", emoji: "🦸", cats: ["super-heros", "personnages-marvel", "personnages-dc", "mechants", "star-wars", "james-bond", "harry-potter", "seigneur-anneaux", "got", "kaamelott", "simpson", "personnages-disney", "personnages-pixar", "contes", "personnages-bd-franco-belge", "monstres", "demons", "super-pouvoirs"] },
  { id: "univers", name: "Univers & sagas", emoji: "🪐", cats: ["star-wars-univers", "terre-du-milieu", "attractions-disney"] },
  { id: "musique", name: "Musique", emoji: "🎵", cats: ["chanteuses-inter", "chanteurs-inter", "chanteuses-franco", "chanteurs-franco", "rappeurs-fr", "rappeurs-us", "groupes-duos-musique", "groupes-rock", "tubes-2000", "genres-musicaux", "danses", "instruments"] },
  { id: "internet", name: "Internet & créateurs", emoji: "📱", cats: ["streamers", "streameuses", "reseaux-sociaux", "memes-internet", "sites-internet"] },
  { id: "manger-boire", name: "Manger & boire", emoji: "🍔", cats: ["fruits", "legumes", "epices", "sauces", "fromages", "viennoiseries", "patisseries", "bonbons", "chocolats-biscuits", "glaces", "cereales", "specialites-fr", "pates-italien", "plats-monde", "fast-food", "sodas", "eaux", "cafes", "energy-drinks", "frigo", "supermarche"] },
  { id: "geographie", name: "Géographie", emoji: "🌍", cats: ["pays", "capitales", "villes-france", "regions", "departements", "villes-monde", "etats-us", "iles", "monuments", "metro-paris", "villes-jo", "langues", "monnaies"] },
  { id: "nature", name: "Nature & animaux", emoji: "🌿", cats: ["animaux", "chiens", "oiseaux", "animaux-marins", "insectes", "dinosaures", "fleurs-plantes", "arbres"] },
  { id: "culture-g", name: "Culture générale", emoji: "🧠", cats: ["historiques", "rois-france", "presidents-fr", "guerres", "philosophes", "peintres", "mythologie", "planetes", "elements-chimiques", "inventions-20e", "corps-humain", "maladies", "phobies", "metiers", "matieres", "unites-mesure", "famille", "complots"] },
  { id: "sport", name: "Sport", emoji: "⚽", cats: ["sports", "footballeurs", "clubs-foot", "sportifs-fr", "nba", "tennis", "pilotes-f1", "combat", "musculation", "marques-sport"] },
  { id: "marques", name: "Marques", emoji: "🛍️", cats: ["marques-vetements", "marques-chaussures", "marques-luxe", "parfums", "maquillage", "marques-hightech", "telephones", "voitures", "marques-jouets", "enseignes-magasins"] },
  { id: "objets", name: "Objets & choses du quotidien", emoji: "🧸", cats: ["choses-rondes", "choses-rouges", "choses-longues", "choses-molles", "choses-piquent", "choses-cheres", "choses-qui-fondent", "choses-qui-collent", "objets-qui-vibrent", "objets-achetes-par-deux", "objets-quon-perd", "choses-dans-une-trousse", "salle-de-bain", "cuisine", "ecole", "vacances", "appareils-electroniques", "vetements"] },
  { id: "divers", name: "Divers", emoji: "🎲", cats: ["couleurs", "fetes", "transports", "types-voitures", "panneaux", "coupes-cheveux", "armes-feu", "facons-mourir", "jeux-de-societe", "jeux-recre"] },
  { id: "mots", name: "Lettres & mots", emoji: "🔤", cats: ["mots-anglais", "mots-q", "mots-k", "mots-x", "mots-y", "mots-z-w", "mots-3-lettres", "mots-ette", "prenoms-masculins", "prenoms-feminins"] },
  { id: "adulte", name: "Adulte", emoji: "🔞", cats: ["alcools", "bieres", "vins", "cocktails", "cigarettes", "cannabis", "drogues", "insultes", "synonymes-caca", "synonymes-penis", "synonymes-vulve", "surnoms-seins", "synonymes-fesses", "synonymes-testicules", "synonymes-sexe", "positions-sexuelles", "endroits-amour", "au-lit", "piercings", "sextoys", "fetiches", "actrices-x", "sites-x", "categories-x"] },
  { id: "mes-categories", name: "Mes catégories", emoji: "⭐", cats: [], custom: true },
];
