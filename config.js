// Réglages du tableau de bord.
//
// revenueCatStatsUrl : adresse d'un point d'accès À TOI (par exemple une Cloud Function
// du projet Firebase) qui renvoie des chiffres déjà calculés, au format :
//   { "activeSubscribers": 12, "activeTrials": 4, "mrr": 63.92, "revenue28d": 71.9,
//     "currency": "EUR", "updatedAt": "2026-12-03T10:00:00Z" }
//
// NE METS JAMAIS ICI une clé d'API RevenueCat (ni secrète « sk_… », ni autre) :
// ce fichier est public sur GitHub Pages. Voir le README, section « Brancher RevenueCat ».
//
// Laisse null tant que rien n'est branché : les cartes affichent « À connecter ».

window.PREPZY_CONFIG = {
  revenueCatStatsUrl: null
};
