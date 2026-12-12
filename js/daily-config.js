/*
 * Classement en ligne du « Défi du jour ».
 *
 * GitHub Pages ne sert que des fichiers : pour que tout le monde voie le même classement,
 * les scores sont envoyés à une petite base de données gratuite (Supabase).
 * Tant que ces deux valeurs sont vides, le défi marche quand même, avec un classement
 * limité à cet appareil. Mise en place : voir README › « Défi du jour ».
 *
 * La clé « anon » (publique) est faite pour être mise dans une page web : ce n'est pas un mot de passe.
 */
window.QALPG_DAILY_CONFIG = {
  supabaseUrl: "",   // ex : "https://abcdefghijkl.supabase.co"
  supabaseKey: "",   // clé « anon public » (Project Settings › API)
};
