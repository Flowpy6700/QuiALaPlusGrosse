/*
 * Dictionnaire des catégories.
 *
 * Format : chaque catégorie possède une liste de mots séparés par des virgules.
 * Les variantes / synonymes d'un même mot sont séparés par un "/" :
 *   "marron/brun"  -> dire "marron" OU "brun" valide le même mot (compté une seule fois).
 *
 * Les accents, majuscules, tirets, apostrophes et pluriels simples (s / x) sont ignorés
 * lors de la comparaison : inutile d'écrire les variantes "bleus", "Bleu", "bléu"...
 *
 * Pour ajouter une catégorie : copier le bloc { id, name, emoji, words } ci-dessous,
 * changer l'id (unique, sans espace), le nom, l'emoji et la liste de mots.
 * (On peut aussi créer des catégories perso directement depuis l'écran hôte, sans toucher au code.)
 */
window.QALPG_CATEGORIES = [
  {
    id: "couleurs", name: "Couleurs", emoji: "🎨",
    words: `rouge, bleu, vert, jaune, orange, violet, rose, noir, blanc, gris, marron/brun, beige, turquoise,
      cyan, magenta, fuchsia/fuschia, indigo, pourpre, bordeaux, carmin, cramoisi, écarlate, vermillon, corail,
      saumon, pêche, abricot, ocre, kaki, olive, vert olive, émeraude, jade, menthe, céladon, chartreuse,
      vert pomme, vert sapin, vert bouteille, vert d'eau, vert anis/anis, vert émeraude, bleu marine/marine,
      bleu ciel, azur, cobalt, bleu cobalt, outremer, saphir, lavande, lilas, mauve, parme, prune, aubergine,
      lie de vin, framboise, cerise, grenat, rubis, ivoire, crème, écru, sable, taupe, chocolat, caramel,
      noisette, châtaigne, acajou, auburn, roux, cuivre, bronze, or/doré, argent/argenté, platine, anthracite,
      ardoise, perle, nacre, champagne, moutarde, citron, jaune citron, ambre, safran, sépia, cannelle,
      terracotta, rouille, bleu canard, bleu pétrole/pétrole, aigue-marine, céruléen, pervenche, bleu roi,
      bleu nuit, bleu électrique, bleu turquoise, gris perle, blanc cassé, amarante, bistre, havane, mordoré,
      opale, glauque, zinzolin, nude, fluo, rose bonbon, rose fuchsia, rouge sang, rouge cerise, vert kaki,
      gris souris, bleu lavande, orange brûlé, jaune moutarde, blanc neige, noir de jais/jais, vert lime/lime,
      bleu acier, gris acier, cappuccino, café, sienne, vert militaire, bleu horizon, rose poudré, vieux rose,
      bleu klein, mangue, pistache, rose saumon`
  },
  {
    id: "eaux", name: "Marques d'eau", emoji: "💧",
    // eaux plates ET pétillantes / gazeuses
    words: `evian, vittel/vitel, volvic, contrex/contrexéville, hépar/épar, cristaline/cristalline, thonon,
      courmayeur, mont roucous, abatilles/les abatilles, wattwiller, carola, celtic, ogeu, plancoët,
      saint-amand, arvie, rozana, saint-yorre/vichy saint-yorre, vichy célestins/célestins/vichy,
      badoit, perrier, salvetat/la salvetat, quézac, châteldon, saint-géron, vals/eau de vals, alet,
      montcalm, lisbeth, aquarel, nestlé pure life/pure life, valvert, spa, chaudfontaine, bru, henniez,
      san pellegrino/pellegrino/saint-pellegrino, acqua panna/panna, ferrarelle, san benedetto, levissima,
      sant'anna, uliveto, rocchetta, lete, fiuggi, gerolsteiner, apollinaris, vöslauer, font vella,
      lanjarón, solán de cabras, vichy catalán, bezoya, luso, pedras salgadas, fiji, voss, smartwater,
      dasani, aquafina, poland spring, arrowhead, deer park, essentia, icelandic glacial, highland spring,
      buxton, topo chico, ciel, peñafiel, sidi ali, oulmès, sidi harazem, aïn saïss, saïda, ifri,
      lalla khedidja, guedila, safia, mont-dore, saint-alban, hydroxydase, vernière`
  },
  {
    id: "sodas", name: "Sodas", emoji: "🥤",
    // boissons gazeuses : marques + types génériques. Les déclinaisons (zero, light, cherry...)
    // sont des variantes de la marque : elles ne comptent pas en plus.
    words: `coca-cola/coca/coke/coca zero/coca-cola zero/coca light/coca cherry/cherry coke,
      pepsi/pepsi cola/pepsi max, fanta, sprite, 7up/seven up/7 up, orangina, schweppes, dr pepper,
      canada dry, mountain dew/mtn dew, mirinda, gini, pschitt, finley, lorina, breizh cola, corsica cola,
      meuh cola, elsass cola, mecca cola, qibla cola, afri cola, fritz-kola/fritz kola, club-mate/club mate,
      bionade, almdudler, fever-tree/fever tree, sinalco, vimto, irn-bru/irn bru, tango, lilt, barr,
      inca kola, guaraná antarctica/guarana, kuat, jarritos, sidral mundet, squirt, a&w, mug, barq's/barqs,
      sunkist, crush, shasta, big red, rc cola/royal crown, faygo, jones soda, fresca, sierra mist,
      starry, mello yello, pibb, cheerwine, vernors, hamoud boualem/hamoud, selecto, chinotto, lemonsoda,
      gazosa, kas, la casera, ramune, calpis/calpico, mitsuya cider, thums up, limca, kinley, appletiser,
      bundaberg, san pellegrino aranciata/aranciata, lemonaid, fentimans, el tony/el tony mate, ting,
      tab, pepsi twist, crystal pepsi,
      limonade, cola, tonic, ginger ale, ginger beer, root beer, cream soda, orangeade, bitter, soda à l'orange`
  }
];
