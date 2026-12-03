// Liste de départ du tableau de bord.
// Elle n'est utilisée qu'à la première visite (ou après « Rétablir la liste de départ ») :
// ensuite, l'état vit dans le navigateur (localStorage) et dans tes exports JSON.
//
// Attention : ce fichier est public une fois le site en ligne. N'y mets rien de confidentiel.
//
// statut : "todo" (à faire), "doing" (en cours), "waiting" (en attente d'un tiers), "done" (fait)
// focus : true = la tâche apparaît dans « Prochaines actions »

window.PREPZY_SEED = {
  version: 1,
  sections: [
    {
      id: "admin",
      title: "Administratif & Apple",
      description: "Comptes, facturation, marque et App Store Connect.",
      tasks: [
        { title: "Passer Firebase sur l'offre Blaze (prépaiement de 30 € payé)", status: "done" },
        { title: "Créer le compte développeur Apple", status: "doing", focus: true,
          link: "https://developer.apple.com/programs/enroll/" },
        { title: "Attendre l'activation du compte de facturation Google Cloud", status: "waiting", focus: true,
          note: "Débloque le déploiement des Cloud Functions.",
          link: "https://console.cloud.google.com/billing" },
        { title: "Créer une alerte budget de 5 € dans Google Cloud", status: "todo", focus: true,
          link: "https://console.cloud.google.com/billing/budgets" },
        { title: "Acheter le domaine prepzy.fr", status: "todo", focus: true },
        { title: "Vérifier la marque Prepzy à l'INPI", status: "todo", focus: true,
          link: "https://data.inpi.fr/" },
        { title: "Remplir l'étiquette Confidentialité dans App Store Connect", status: "todo",
          note: "Nécessite le compte développeur Apple.",
          link: "https://appstoreconnect.apple.com/" }
      ]
    },
    {
      id: "tech",
      title: "Technique",
      description: "App Flutter, Firebase, paiements.",
      tasks: [
        { title: "Renommer l'app en Prepzy", status: "done" },
        { title: "Passer l'identifiant en fr.prepzy.app", status: "done" },
        { title: "Cibler l'iPhone uniquement pour la v1", status: "done" },
        { title: "Demander le consentement RGPD pour le régime et les allergies", status: "done" },
        { title: "Appliquer le nouveau style visuel (sans effet « IA »)", status: "done" },
        { title: "Déployer les règles Firestore", status: "done" },
        { title: "Déployer les Cloud Functions", status: "todo",
          note: "Après l'activation du compte de facturation Google Cloud." },
        { title: "Configurer RevenueCat : mensuel 7,99 €, annuel 39,99 €, essai 3 jours, webhook", status: "todo",
          link: "https://app.revenuecat.com/" },
        { title: "Intégrer la police Nunito dans l'app", status: "todo" },
        { title: "Supprimer les anciennes apps « appdemo » dans Firebase", status: "todo",
          link: "https://console.firebase.google.com/" },
        { title: "Relier prepzy.fr à Firebase Hosting", status: "todo",
          note: "Après l'achat du domaine." }
      ]
    },
    {
      id: "legal",
      title: "Légal",
      description: "Mentions, CGV, rétractation, médiation.",
      tasks: [
        { title: "Rédiger les pages légales (dossier hosting/)", status: "done" },
        { title: "Compléter les pages légales : nom, SIREN, adresse, date, TVA", status: "todo", focus: true },
        { title: "Adhérer à un médiateur de la consommation", status: "todo",
          link: "https://www.economie.gouv.fr/mediation-conso" },
        { title: "Faire relire la clause de rétractation", status: "todo" },
        { title: "Publier les pages légales", status: "todo",
          note: "Après le domaine et les informations complétées." }
      ]
    },
    {
      id: "marketing",
      title: "Marketing",
      description: "Suivi avec la session Marketing (Drive, dossier « 03 - Marketing »).",
      tasks: [
        { title: "Relire les documents de la session Marketing sur le Drive", status: "todo" },
        { title: "Réserver le nom Prepzy sur les réseaux sociaux", status: "todo" },
        { title: "Préparer la fiche App Store : captures d'écran et textes", status: "todo" }
      ]
    },
    {
      id: "launch",
      title: "Lancement",
      description: "Tests, envoi et validation Apple.",
      tasks: [
        { title: "Envoyer un build sur TestFlight", status: "todo",
          note: "Nécessite le compte développeur Apple." },
        { title: "Faire tester l'app par quelques proches", status: "todo" },
        { title: "Soumettre l'app à Apple", status: "todo" }
      ]
    }
  ]
};
