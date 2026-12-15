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
  supabaseUrl: "https://iieyymmhgrpnmzufhjmu.supabase.co",
  supabaseKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlpZXl5bW1oZ3Jwbm16dWZoam11Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyODgxMjYsImV4cCI6MjExMjg2NDEyNn0.lC_FwOhZDhtonzf4AzDAIPKoKjX8nwSIRZMyVCKtuQM",
};
