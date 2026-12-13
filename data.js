// Liste de départ du tableau de bord, et source des mises à jour.
// À la première visite, elle remplit le tableau. Ensuite, chaque fois que « version » augmente,
// le site applique ses changements à l'état du navigateur (nouvelles tâches, statuts, drapeaux, notes),
// sans jamais décocher une tâche faite ni toucher aux tâches ajoutées à la main.
// → Après une modification de ce fichier, augmenter « version » de 1.
//
// Attention : ce fichier est public une fois le site en ligne.
// N'y mets ni adresse, ni téléphone, ni numéro d'identité, ni clé.
//
// id : identifiant stable (ne pas le changer). was : anciens titres, pour retrouver une tâche renommée.
// status : "todo" (à faire), "doing" (en cours), "waiting" (en attente d'un tiers), "done" (fait)
// focus : true = la tâche apparaît dans « Prochaines actions »
// deadline : date ISO (AAAA-MM-JJ) optionnelle. doneAt : date de fin, pour la courbe d'avancement.

window.PREPZY_SEED = {
  version: 7,
  sections: [
    {
      id: "admin",
      title: "Administratif & Apple",
      description: "Comptes, facturation, domaine, marque et App Store Connect.",
      tasks: [
        { id: "admin-blaze", title: "Passer Firebase sur l'offre Blaze (prépaiement de 30 € payé)", status: "done" },
        { id: "admin-apple-dev", title: "Créer le compte développeur Apple", status: "waiting", focus: false,
          note: "Compte bloqué par un mauvais numéro de téléphone : attente du message d'Apple.",
          link: "https://developer.apple.com/programs/enroll/" },
        { id: "admin-duns", title: "Obtenir un numéro D-U-N-S", status: "done", doneAt: "2026-12-07T12:00:00" },
        { id: "admin-merchant", title: "Créer le compte marchand Google Play", status: "done", doneAt: "2026-12-12T12:00:00" },
        { id: "admin-iban", title: "Validation de l'IBAN par Google", status: "waiting",
          note: "Nécessaire pour recevoir les paiements." },
        { id: "admin-gcp-rename", title: "Renommer le projet Google Cloud en « Prepzy »", status: "done", doneAt: "2026-12-12T12:00:00" },
        { id: "admin-gcp-billing", title: "Attendre l'activation du compte de facturation Google Cloud", status: "waiting", focus: false,
          note: "Débloque le déploiement des Cloud Functions.",
          link: "https://console.cloud.google.com/billing" },
        { id: "admin-budget", title: "Créer une alerte budget de 5 € dans Google Cloud", status: "todo", focus: false,
          link: "https://console.cloud.google.com/billing/budgets" },
        { id: "admin-domain", title: "Acheter le domaine prepzy.fr", status: "done", focus: false,
          note: "Chez OVHcloud, 5,99 € TTC.", doneAt: "2026-12-08T12:00:00" },
        { id: "admin-support-mail", title: "Créer l'adresse support@prepzy.fr", status: "done", focus: false,
          note: "Redirigée vers la boîte Gmail de Prepzy. Fonctionne.", doneAt: "2026-12-12T12:00:00",
          link: "https://www.ovh.com/manager/" },
        { id: "admin-support-spam", title: "Sortir les mails de support@prepzy.fr des spams", status: "todo", focus: true,
          note: "Les mails redirigés arrivent dans les spams de la boîte Gmail." },
        { id: "admin-costs", title: "Tenir le tableau des coûts « rembourser au centime »", status: "todo",
          note: "Play Console 25 $, prépaiement Cloud 30 € (crédit), domaine 5,99 €, crédits fal.ai." },
        { id: "admin-inpi", title: "Vérifier la marque Prepzy à l'INPI", status: "todo", focus: false,
          note: "Plus tard.", link: "https://data.inpi.fr/" },
        { id: "admin-asc-privacy", title: "Remplir l'étiquette Confidentialité dans App Store Connect", status: "todo",
          note: "Nécessite le compte développeur Apple.",
          link: "https://appstoreconnect.apple.com/" }
      ]
    },
    {
      id: "play",
      title: "Google Play",
      description: "Play Console, fiche Play Store et publication Android.",
      tasks: [
        { id: "play-account", title: "Créer le compte Play Console « organisation » (25 $)", status: "done",
          note: "Nom de développeur « Prepzy », statut professionnel déclaré.", doneAt: "2026-12-07T12:00:00" },
        { id: "play-id-check", title: "Vérification d'identité par Google", status: "waiting", focus: true,
          note: "Pièce d'identité envoyée, vérification en cours (quelques jours).",
          link: "https://play.google.com/console/" },
        { id: "play-site", title: "Valider prepzy.fr dans la Search Console et la Play Console", status: "done",
          note: "Site de l'organisation validé.", doneAt: "2026-12-08T12:00:00" },
        { id: "play-phone", title: "Valider le numéro de téléphone dans la Play Console", status: "todo",
          note: "Après la vérification d'identité." },
        { id: "play-create-app", title: "Créer l'appli dans la Play Console et inviter le compte Gmail de Prepzy en admin", status: "done", doneAt: "2026-12-12T12:00:00" },
        { id: "play-subscription", title: "Créer l'abonnement prepzy_premium dans la Play Console", status: "done",
          note: "Prix finaux : 4,99 €/mois et 29,99 €/an TTC, badge -50 %, essai gratuit de 3 jours sur l'annuel.", doneAt: "2026-12-12T12:00:00" },
        { id: "play-fees", title: "Accepter le programme de frais à 15 %", status: "todo", focus: true },
        { id: "play-listing", title: "Fiche Play Store : textes et visuels", status: "todo" },
        { id: "play-forms", title: "Remplir « Sécurité des données » et la classification du contenu", status: "todo" },
        { id: "play-aab", title: "Audit, build 1.0 et envoi à Google", status: "done", focus: false,
          was: ["Générer l'AAB signé et publier"],
          note: "Version 1.0.0 (12) envoyée le 12 déc. au soir. Production France seulement, sortie automatique dès l'approbation.", doneAt: "2026-12-12T22:00:00" },
        { id: "play-review", title: "Examen de la 1.0 par Google", status: "waiting", focus: true,
          note: "1 à 7 jours. N'envoyer aucun changement pendant l'examen : ça le relance à zéro." }
      ]
    },
    {
      id: "design",
      title: "Design",
      description: "Maquettes, identité visuelle et design system.",
      tasks: [
        { id: "design-mockup", title: "Créer la maquette complète (13 écrans, Design Canvas)", status: "done",
          note: "Maquette publiée sur Claude Artifacts et résumée sur le Drive." },
        { id: "design-palette", title: "Définir la palette Prepzy (warm orange)", status: "done",
          note: "Fond #FFFDFA, primaire #F97316, texte #241D18. Nunito pour les titres." },
        { id: "design-style", title: "Appliquer le nouveau style visuel dans l'app Flutter", status: "done" },
        { id: "design-nunito", title: "Intégrer la police Nunito dans l'app", status: "done" },
        { id: "design-icon", title: "Créer l'icône de l'app pour l'App Store", status: "done",
          note: "Logo P incliné sur dégradé paprika." },
        { id: "design-screens", title: "Préparer les captures d'écran App Store", status: "todo",
          note: "6.7\" et 6.1\" minimum. Basées sur la maquette." },
        { id: "design-splash", title: "Designer l'écran de chargement (splash screen)", status: "done",
          note: "Animation d'ouverture avec logo incliné sur dégradé paprika." }
      ]
    },
    {
      id: "tech",
      title: "Technique",
      description: "App Flutter, Firebase, domaine, paiements.",
      tasks: [
        { id: "tech-rename", title: "Renommer l'app en Prepzy", status: "done" },
        { id: "tech-bundle", title: "Passer l'identifiant en fr.prepzy.app", status: "done" },
        { id: "tech-iphone", title: "Cibler l'iPhone uniquement pour la v1", status: "done" },
        { id: "tech-consent", title: "Demander le consentement RGPD pour le régime et les allergies", status: "done" },
        { id: "tech-rules", title: "Déployer les règles Firestore", status: "done" },
        { id: "tech-i18n", title: "Traduire l'app en anglais (i18n)", status: "done" },
        { id: "tech-hosting-domain", title: "Relier prepzy.fr à Firebase Hosting", status: "done",
          note: "prepzy.fr et www.prepzy.fr reliés.", doneAt: "2026-12-08T12:00:00" },
        { id: "tech-https", title: "Vérifier que https://prepzy.fr s'ouvre (certificat Firebase)", status: "todo", focus: true,
          note: "Le certificat HTTPS peut prendre jusqu'à 24 h.",
          link: "https://prepzy.fr" },
        { id: "tech-functions", title: "Déployer les Cloud Functions", status: "todo",
          note: "Après l'activation du compte de facturation Google Cloud." },
        { id: "tech-revenuecat", title: "Configurer RevenueCat : appli, droit « premium », offre mensuel + annuel", status: "done",
          was: ["Configurer RevenueCat : mensuel 7,99 €, annuel 39,99 €, essai 3 jours, webhook"],
          note: "Compte de service Google créé, invité dans la Play Console, clé déposée.", doneAt: "2026-12-12T12:00:00",
          link: "https://app.revenuecat.com/" },
        { id: "tech-rc-propagation", title: "Propagation des droits RevenueCat par Google", status: "waiting",
          note: "Vérification des identifiants Google par RevenueCat : 24 à 36 h. Ne bloque rien." },
        { id: "tech-rc-app", title: "Brancher RevenueCat dans l'appli (build sans DEMO_PAYWALL, achat test)", status: "done", focus: false,
          note: "Version 0.0.8 (build 11) en test interne. Achat test réussi : essai de 3 jours sur l'annuel, renouvellement reçu.", doneAt: "2026-12-12T18:00:00" },
        { id: "tech-paywall-prices", title: "Vérifier le paywall aux bons prix", status: "done", focus: false,
          note: "Vérifié sur le Pixel.", doneAt: "2026-12-12T18:00:00" },
        { id: "tech-trial-reminder", title: "Rappel avant la fin de l'essai gratuit", status: "done", doneAt: "2026-12-12T18:00:00" },
        { id: "tech-cancel-button", title: "Bouton de résiliation dans l'appli", status: "done",
          note: "Bouton « Gérer mon abonnement ».", doneAt: "2026-12-12T18:00:00" },
        { id: "tech-rc-webhook", title: "Brancher le webhook RevenueCat vers Firebase", status: "done",
          note: "Testé le 12 déc. avec un vrai renouvellement de test.", doneAt: "2026-12-12T18:00:00" },
        { id: "tech-rtdn", title: "Activer les notifications Google en temps réel", status: "done",
          note: "Pub/Sub vers RevenueCat, testé le 12 déc.", doneAt: "2026-12-12T18:00:00" },
        { id: "tech-delete-page", title: "Page web de suppression de compte", status: "done", focus: false, link: "https://prepzy.fr/supprimer-compte/", doneAt: "2026-12-13T10:00:00",
          note: "Demandée par Google Play." },
        { id: "tech-old-apps", title: "Supprimer les anciennes apps « appdemo » dans Firebase", status: "todo",
          link: "https://console.firebase.google.com/" }
      ]
    },
    {
      id: "legal",
      title: "Légal",
      description: "Mentions, CGV, rétractation, médiation.",
      tasks: [
        { id: "legal-draft", title: "Rédiger les pages légales (dossier hosting/)", status: "done" },
        { id: "legal-complete", title: "Compléter les pages légales : nom, SIREN, adresse, date, TVA", status: "done", focus: false,
          note: "TVA non applicable, art. 293 B du CGI. Reste le téléphone (tâche à part).", doneAt: "2026-12-08T12:00:00" },
        { id: "legal-publish", title: "Publier les pages légales", status: "done",
          note: "En ligne sur Firebase Hosting, avec la page d'accueil.",
          link: "https://appdemo-repas.web.app", doneAt: "2026-12-08T12:00:00" },
        { id: "legal-terms-prices", title: "Redéployer prepzy.fr/conditions avec les nouveaux prix", status: "done",
          note: "Prix finaux : 4,99 €/mois et 29,99 €/an.",
          link: "https://prepzy.fr/conditions", doneAt: "2026-12-12T12:00:00" },
        { id: "legal-phone", title: "Décider : téléphone dans les mentions légales (obligatoire, LCEN)", status: "todo", focus: true },
        { id: "legal-mediator", title: "Adhérer à un médiateur de la consommation", status: "todo", focus: true,
          note: "CM2C, avant l'envoi de la 1.0 (abonnements réels).",
          link: "https://www.economie.gouv.fr/mediation-conso" },
        { id: "legal-withdrawal", title: "Faire relire la clause de rétractation", status: "todo" },
        { id: "legal-domiciliation", title: "Prendre une domiciliation pour ne plus afficher l'adresse personnelle", status: "todo",
          note: "Plus tard, avant mars 2027.", deadline: "2027-02-28" }
      ]
    },
    {
      id: "marketing",
      title: "Marketing",
      description: "Suivi avec la session Marketing (Drive, dossier « 03 - Marketing »).",
      tasks: [
        { id: "mkt-drive", title: "Relire les documents de la session Marketing sur le Drive", status: "todo" },
        { id: "mkt-homepage", title: "Mettre en ligne la page d'accueil du site", status: "done", doneAt: "2026-12-08T12:00:00" },
        { id: "mkt-tiktok-business", title: "Passer TikTok @prepzyfr en compte Business", status: "waiting",
          note: "Vérification envoyée (environ 3 jours)." },
        { id: "mkt-carousel-1", title: "Préparer le carrousel TikTok n°1 (12 images)", status: "done", doneAt: "2026-12-08T12:00:00" },
        { id: "mkt-carousel-1-post", title: "Publier le carrousel TikTok n°1", status: "done", focus: false, doneAt: "2026-12-12T12:00:00",
          note: "Entre 18 h et 21 h." },
        { id: "mkt-tiktok-02-04", title: "Publier les TikTok n°02 à n°04", status: "done",
          note: "n°03 publié, n°04 programmé le 12 déc. à 19 h. Le n°02 « végé enfants » dépasse 1 200 vues.", doneAt: "2026-12-12T12:00:00" },
        { id: "mkt-target", title: "Choisir le public visé", status: "done",
          note: "Familles et mamans de 30 ans et plus, pas les étudiants.", doneAt: "2026-12-12T12:00:00" },
        { id: "mkt-tiktok-teaser", title: "TikTok « l'appli arrive dans quelques jours »", status: "todo", focus: true },
        { id: "mkt-tiktok-launch", title: "TikTok de sortie, le jour de la validation", status: "todo" },
        { id: "mkt-tiktok-review", title: "Faire le bilan TikTok", status: "todo", deadline: "2026-12-13" },
        { id: "mkt-carousel-2", title: "Carrousel TikTok n°2 : format « menu de la semaine » cosy", status: "todo", note: "Plus tard." },
        { id: "mkt-socials", title: "Réserver le nom Prepzy sur les autres réseaux sociaux", status: "todo",
          was: ["Réserver le nom Prepzy sur les réseaux sociaux"] },
        { id: "mkt-asc-text", title: "Préparer la fiche App Store : textes de description", status: "todo" }
      ]
    },
    {
      id: "launch",
      title: "Lancement",
      description: "Tests, envoi et validation Apple et Google.",
      tasks: [
        { id: "launch-direct", title: "Décider : sortie directe, sans pré-inscription", status: "done",
          note: "1.0 envoyée à Google le 12 déc., en France seulement.", doneAt: "2026-12-12T12:00:00" },
        { id: "launch-international", title: "Ouvrir l'international", status: "todo",
          note: "Avec l'internationalisation de l'appli, après la validation de la 1.0." },
        { id: "launch-testflight", title: "Envoyer un build sur TestFlight", status: "todo",
          note: "Nécessite le compte développeur Apple." },
        { id: "launch-testers", title: "Faire tester l'app par quelques proches", status: "todo" },
        { id: "launch-submit", title: "Soumettre l'app à Apple", status: "todo" }
      ]
    }
  ]
};
