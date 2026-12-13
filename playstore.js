/* Page « Sortie Play Store » : point d'étape de la mise en ligne Android et fiche à copier.
   Contenu repris de la note marketing, à jour au 13 déc. 2026.
   Pas d'adresse, de numéro ni de nom de compte ici : le dépôt est public. */
(function () {
  "use strict";

  const UPDATED = "13 déc. 2026";

  // Les étapes de la route : [pastille, titre, détail, état]
  const STOPS = [
    ["✓", "Compte validé", "organisation, identité OK", "done"],
    ["✓", "Appli créée", "Prepzy : Menus & Courses", "done"],
    ["✓", "Test interne", "0.0.8 (11), achat test OK", "done"],
    ["✓", "Fiche + formulaires", "11 déclarations traitées", "done"],
    ["✓", "Abonnements", "4,99 €/mois · 29,99 €/an", "done"],
    ["✓", "Envoi à Google", "1.0.0 (12), le 12 déc. au soir", "done"],
    ["7", "Examen Google", "1 à 7 jours", "here"],
    ["8", "En ligne en France", "sortie automatique", ""],
  ];

  const WHO = { r: "Robin", c: "Marketing", k: "Code", g: "Google" };

  // Le ticket : [rubrique, [[état ok|wt|"", titre, détail, qui]]]
  const TICKET = [
    ["En attente de Google", [
      ["wt", "Examen de la version 1.0.0 (12)", "Envoyée le 12 déc. au soir. Production en France seulement, publication gérée désactivée : l'appli sort toute seule dès l'approbation, en 1 à 7 jours. N'envoie aucun changement pendant l'examen : ça le relance à zéro.", "g"],
      ["wt", "Vérification des droits Google par RevenueCat", "Délai de 24 à 36 h côté Google. Ne bloque rien.", "g"],
      ["wt", "Validation de l'IBAN", "Saisi dans le compte marchand, en attente de validation par Google.", "g"],
    ]],
    ["Reste à faire", [
      ["", "TikTok « l'appli arrive dans quelques jours »", "Le prochain, pendant l'examen.", "c"],
      ["", "TikTok de sortie", "Le jour de la validation par Google.", "c"],
      ["", "Médiateur de la consommation (CM2C, 48 € pour 3 ans)", "Obligatoire en France pour vendre à des particuliers.", "r"],
      ["", "Programme de frais réduits à 15 %", "À accepter dans la Play Console avant les premières ventes.", "r"],
      ["", "Sortir les mails de support des spams", "support@prepzy.fr arrive dans les spams de la boîte Gmail : un filtre suffit.", "r"],
    ]],
    ["Fait", [
      ["ok", "Version 1.0.0 (12) envoyée à Google", "Audit, build et envoi le 12 déc. au soir. Sortie directe, sans pré-inscription.", "r"],
      ["ok", "Prix finaux : 4,99 €/mois et 29,99 €/an", "Badge -50 % sur l'annuel, essai gratuit de 3 jours sur l'annuel. Remplacent 5,99 € et 34,99 €.", "c"],
      ["ok", "Page des conditions à jour", "prepzy.fr/conditions affiche les prix finaux.", "c"],
      ["ok", "Page de suppression de compte en ligne", "prepzy.fr/supprimer-compte, demandée par Google Play.", "c"],
      ["ok", "Paiements réels branchés dans l'appli", "RevenueCat, paywall aux bons prix, rappel avant la fin de l'essai, bouton « Gérer mon abonnement », webhook vers Firebase. Achat test réussi sur le Pixel.", "k"],
      ["ok", "Notifications Google en temps réel et webhook", "Pub/Sub vers RevenueCat, puis RevenueCat vers Firebase. Testés le 12 déc. avec un vrai renouvellement de test.", "k"],
      ["ok", "Abonnement prepzy_premium créé", "Mensuel et annuel, prix saisis hors taxes (Google ajoute la TVA).", "c"],
      ["ok", "RevenueCat configuré", "Appli fr.prepzy.app, droit « premium », offre par défaut mensuel + annuel, compte de service Google invité dans la console.", "c"],
      ["ok", "Compte marchand créé", "Profil de paiement en place.", "r"],
      ["ok", "Fiche Play Store FR remplie", "Textes, icône, bannière, 8 captures, catégorie Alimentation et boissons. 4 captures avec photos générées, étiquetées.", "c"],
      ["ok", "11 déclarations « Contenu de l'appli »", "Classification, cible 18+, sécurité des données, statut pro, santé… Détail en bas de page.", "c"],
      ["ok", "support@prepzy.fr fonctionne", "Redirigée vers la boîte Gmail de Prepzy.", "c"],
      ["ok", "Site prepzy.fr en ligne", "HTTPS, pages légales complètes, politique de confidentialité à jour.", "c"],
      ["ok", "Compte développeur validé par Google", "Organisation, identité vérifiée, nom public « Prepzy ».", "r"],
      ["ok", "Réseaux lancés", "TikTok n°01 à n°03 publiés, n°04 programmé le 12 déc. à 19 h. Le n°02 « végé enfants » dépasse 1 200 vues.", "c"],
    ]],
    ["Plus tard", [
      ["", "Ouvrir l'international", "Avec l'internationalisation de l'appli, une fois la 1.0 validée.", "k"],
      ["", "Sortie iOS", "Textes et visuels déjà prêts plus bas.", "k"],
    ]],
  ];

  const FICHE = {
    fr: [
      ["Nom de l'appli", 30, "Prepzy : Menus & Courses"],
      ["Description courte", 80, "Tes dîners de la semaine en famille, selon ton budget, avec la liste de courses."],
      ["Description complète", 4000, `« On mange quoi ce soir ? » Prepzy répond pour toute la semaine.

Dis qui est à table, combien tu veux dépenser et ce que vous aimez : Prepzy compose ton menu de la semaine et la liste de courses qui va avec. Fini les soirs sans idée et les courses qui dépassent le budget.

🛒 UN MENU DANS TON BUDGET
Tu fixes ton budget courses de la semaine. Prepzy propose des dîners qui le respectent et affiche le prix estimé par part de chaque repas. Idéal pour manger bien avec un petit budget.

👨‍👩‍👧 PENSÉ POUR TOUTE LA FAMILLE
Adultes, enfants, appétits : les portions sont calculées pour ton foyer. Végétarien, sans porc, allergies, aliments que vous n'aimez pas : tout est pris en compte.

📋 LA LISTE DE COURSES SE FAIT TOUTE SEULE
Tous les ingrédients de la semaine, regroupés par rayon, avec les quantités à acheter. Tu coches au fil du magasin.

🔄 UN PLAT NE TE TENTE PAS ? CHANGE-LE
Remplace un repas par une autre idée qui colle à tes préférences et à ton budget, ou refais toute la semaine.

🍽️ DES RECETTES SIMPLES
Plus de 200 recettes de tous les jours, avec photo, ingrédients et étapes claires, adaptées à ton temps et à ton équipement. Garde tes préférées en favoris.

Planning repas, menu de la semaine pas cher, liste de courses, batch cooking du soir : Prepzy t'enlève la charge mentale des dîners.

—

ABONNEMENT
Prepzy est un abonnement mensuel ou annuel, avec essai gratuit sur l'offre annuelle. L'abonnement se renouvelle automatiquement, sauf résiliation au moins 24 h avant la fin de la période. Tu le gères et le résilies à tout moment dans Google Play, rubrique Paiements et abonnements.

Conditions : https://prepzy.fr/conditions
Confidentialité : https://prepzy.fr/confidentialite
Contact : prepzy.app@gmail.com`],
    ],
    en: [
      ["App name", 30, "Prepzy: Meal Plan & Groceries"],
      ["Short description", 80, "Family dinners for the week on your budget, with the shopping list done for you."],
      ["Full description", 4000, `"What's for dinner tonight?" Prepzy answers for the whole week.

Tell it who's eating, how much you want to spend and what you like: Prepzy builds your weekly meal plan and the shopping list that goes with it.

🛒 A MENU THAT FITS YOUR BUDGET
Set your weekly grocery budget. Prepzy suggests dinners that stay within it and shows the estimated cost per serving of every meal.

👨‍👩‍👧 MADE FOR THE WHOLE FAMILY
Adults, kids, appetites: portions are sized for your household. Vegetarian, no pork, allergies, foods you dislike: all taken into account.

📋 YOUR SHOPPING LIST, DONE FOR YOU
Every ingredient of the week, grouped by aisle, with the amounts to buy. Tick items off as you shop.

🔄 DON'T FANCY A DISH? SWAP IT
Replace any meal with another idea that fits your tastes and budget, or redo the whole week.

🍽️ SIMPLE RECIPES
Over 200 everyday recipes with photos, ingredients and clear steps, suited to your time and kitchen. Save your favourites.

—

SUBSCRIPTION
Prepzy is a monthly or yearly subscription, with a free trial on the yearly plan. It renews automatically unless cancelled at least 24 hours before the end of the period. Manage or cancel it at any time in Google Play, under Payments & subscriptions.

Terms: https://prepzy.fr/conditions
Privacy: https://prepzy.fr/confidentialite
Contact: prepzy.app@gmail.com`],
    ],
  };

  const SETTINGS = [
    ["Catégorie", "Appli · Alimentation et boissons"],
    ["E-mail de contact", "l'adresse Gmail de Prepzy (publiée) ; support@prepzy.fr y redirige"],
    ["Site web", "https://prepzy.fr"],
    ["Confidentialité", "https://prepzy.fr/confidentialite"],
    ["Suppression de compte", "https://prepzy.fr/supprimer-compte/"],
    ["Pays", "France seulement pour la 1.0"],
    ["Langue par défaut", "Français (France), plus une traduction anglaise"],
    ["Identifiant", "fr.prepzy.app (définitif après la 1re mise en ligne)"],
  ];

  const VISUALS = [
    ["Icône", "512 × 512 px, PNG", "✓ prête"],
    ["Bannière", "1024 × 500 px, JPEG ou PNG", "✓ prête, FR et EN"],
    ["Captures téléphone", "2 à 8, portrait 9:16, 1080 × 1920", "✓ 8 prêtes, FR et EN"],
    ["Vidéo", "Lien YouTube, facultatif", "Plus tard (Shorts)"],
  ];

  const SHOTS = ["01-menu", "02-courses", "03-recette", "04-echange", "05-budget", "06-foyer", "07-regimes", "08-recettes"];

  const APPLE = [
    ["Nom (fr-FR)", 30, "Prepzy : Menus & Courses"],
    ["Sous-titre (fr-FR)", 30, "Repas famille selon ton budget"],
    ["Mots-clés (fr-FR), cachés", 100, "planning,semaine,liste,dîner,planificateur,recette,facile,rapide,économie,foyer,enfant,batch,cooking"],
    ["Texte promotionnel", 170, "Tes dîners de la semaine et ta liste de courses rangée par rayon, adaptés à ton foyer et à ton budget. Essai gratuit sur l'offre annuelle."],
    ["Nom (en-GB)", 30, "Prepzy: Meal Planner"],
    ["Sous-titre (en-GB)", 30, "Family dinners on a budget"],
    ["Mots-clés (en-GB), cachés", 100, "grocery,shopping,list,weekly,plan,recipes,cheap,easy,kids,prep,healthy,food,organiser,mealprep"],
  ];

  const DECL = [
    ["Politique de confidentialité", "https://prepzy.fr/confidentialite"],
    ["Accès à l'appli", "Aucune restriction (connexion facultative)."],
    ["Annonces / identifiant publicitaire", "Non, aucune publicité."],
    ["Classification du contenu", "IARC rempli : contenu en ligne et achats numériques déclarés. 3+ en général, 14+ au Brésil."],
    ["Public cible", "18 ans et plus."],
    ["Sécurité des données", "Données collectées, non partagées, chiffrées en transit. Nom, e-mail, ID utilisateur, achats, infos santé (facultatif), interactions, contenu créé, ID appareil… Suppression : https://prepzy.fr/supprimer-compte/."],
    ["Statut de professionnel", "Oui, conditions sur https://prepzy.fr/conditions/."],
    ["Applis de santé", "Nutrition et gestion du poids."],
    ["Fonctions financières, actualités, appli gouvernementale", "Non."],
  ];

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const len = (s) => [...s].length;

  function fields(list, key) {
    return list.map((f, i) => {
      const n = len(f[2]);
      return `<div class="ps-field"><div class="ps-fh"><span>${esc(f[0])}</span><span class="ps-cnt ${n > f[1] ? "bad" : ""}">${n} / ${f[1]}</span><button type="button" class="ps-cp" data-ps-copy="${key}:${i}">Copier</button></div><div class="ps-txt ${f[1] > 100 ? "long" : ""}">${esc(f[2])}</div></div>`;
    }).join("");
  }

  function table(head, rows) {
    return `<table class="ps-stack"><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td data-l="${esc(head[i])}">${i === 0 ? `<b>${esc(c)}</b>` : esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }

  function render() {
    const lang = state.lang, glang = state.glang;
    return `<div class="ps">
<header class="ps-band ps-hero">
  <h1>Prepzy 1.0 est chez Google : sortie automatique dès l'approbation</h1>
  <p class="ps-lead">Point au ${UPDATED}. La version 1.0.0 (12) est partie le 12 déc. au soir, avec les vrais paiements. Production en France seulement, publication gérée désactivée : l'appli sort toute seule dès que Google l'approuve, en 1 à 7 jours. Prix finaux : 4,99 €/mois et 29,99 €/an, essai gratuit de 3 jours sur l'annuel.</p>
  <div class="ps-route" style="--n:${STOPS.length}">${STOPS.map((s) => `<div class="ps-stop ${s[3]}"><div class="ps-dot">${s[0]}</div><div><b>${esc(s[1])}</b><small>${esc(s[2])}</small>${s[3] === "here" ? '<span class="ps-tag">tu es ici</span>' : ""}</div></div>`).join("")}</div>
</header>

<section class="ps-band">
  <h2>Les choix du lancement</h2>
  <div class="ps-verdict">
    <div class="ps-box hot"><h3>Sortie directe, sans pré-inscription</h3><p>L'appli est assez complète pour sortir. La 1.0 payante est partie chez Google pour voir vite si ça prend. Les TikTok tournent déjà et le public visé se confirme : familles et mamans de 30 ans et plus.</p></div>
    <div class="ps-box"><h3>Pendant l'examen</h3><ul><li>N'envoie aucune nouvelle version : ça relance l'examen à zéro.</li><li>Prochain TikTok : « l'appli arrive dans quelques jours ».</li><li>Le jour de la validation : le TikTok de sortie.</li></ul></div>
    <div class="ps-box"><h3>L'international, plus tard</h3><p>La 1.0 sort en France seulement. On ouvrira les autres pays avec l'internationalisation de l'appli, une fois la 1.0 validée.</p></div>
  </div>
</section>

<section class="ps-band ps-tight">
  <h2>Où on en est, et qui fait quoi</h2>
  <p class="ps-note">Robin = toi · Marketing = la session marketing · Code = la session qui code l'appli · Google = on attend.</p>
  <div class="ps-receipt">${TICKET.map(([h, rows]) => `<div class="ps-sec">${esc(h)}</div>` + rows.map((r) => `<div class="ps-row ${r[0]}"><div class="ps-ck">${r[0] === "ok" ? "✓" : r[0] === "wt" ? "…" : ""}</div><div><b>${esc(r[1])}</b><p>${esc(r[2])}</p></div><span class="ps-who ${r[3]}">${WHO[r[3]]}</span></div>`).join("")).join("")}</div>
</section>

<section class="ps-band ps-kraft">
  <h2>La fiche Play Store, prête à copier</h2>
  <p class="ps-lead ps-small">Contrairement à Apple, Google lit la description longue pour la recherche : les mots « menu de la semaine », « liste de courses », « petit budget », « repas en famille » y sont glissés naturellement. Pas de champ mots-clés caché.</p>
  <div class="ps-tabs" role="tablist"><button type="button" role="tab" data-ps-lang="fr" aria-selected="${lang === "fr"}">Français</button><button type="button" role="tab" data-ps-lang="en" aria-selected="${lang === "en"}">English</button></div>
  <div class="ps-cols">
    <div>${fields(FICHE[lang], "fiche")}</div>
    <div>
      <div class="ps-box"><h3>Réglages de la fiche</h3>${table(["Champ", "Valeur"], SETTINGS)}</div>
      <div class="ps-box" style="margin-top:16px"><h3>Visuels à fournir</h3>${table(["Visuel", "Format", "État"], VISUALS)}
        <p class="ps-note">Tout est sur le Drive, dossier « Play Store - visuels de la fiche ».</p></div>
    </div>
  </div>
</section>

<section class="ps-band">
  <h2>Les visuels de la fiche</h2>
  <p class="ps-note">Captures faites avec un vrai menu sorti de l'appli (foyer de démo : 2 adultes, 2 enfants, 110 €/semaine). Les 3 premières se voient dans les résultats de recherche.</p>
  <div class="ps-tabs" role="tablist"><button type="button" role="tab" data-ps-glang="fr" aria-selected="${glang === "fr"}">Français</button><button type="button" role="tab" data-ps-glang="en" aria-selected="${glang === "en"}">English</button></div>
  <div class="ps-gal" tabindex="0" aria-label="Captures d'écran">${SHOTS.map((g, i) => `<img src="playstore/${glang}-${g}.jpg" alt="Capture ${i + 1}" loading="lazy" width="360" height="640">`).join("")}</div>
  <div class="ps-gnav"><button type="button" class="ps-cp" data-ps-step="-1" aria-label="Précédent">←</button><button type="button" class="ps-cp" data-ps-step="1" aria-label="Suivant">→</button></div>
  <div class="ps-cols" style="margin-top:18px">
    <div><h3>Bannière 1024 × 500</h3><img class="ps-shot" alt="Bannière Prepzy" src="playstore/banniere-${glang}.png" width="1024" height="500"></div>
    <div><h3>Icône 512 × 512</h3><img class="ps-shot" style="width:160px;border-radius:36px" alt="Icône Prepzy" src="playstore/icone.png" width="512" height="512"></div>
  </div>
</section>

<section class="ps-band ps-kraft">
  <h2>Pour l'App Store, plus tard</h2>
  <p class="ps-lead ps-small">Les mêmes textes et visuels resservent. Apple ajoute deux choses : un sous-titre et un champ mots-clés caché, et il ne lit pas la description pour la recherche.</p>
  <div class="ps-cols">
    <div>${fields(APPLE, "apple")}</div>
    <div class="ps-box"><h3>Ce qui change chez Apple</h3><ul>
      <li>Captures en 1320 × 2868 (iPhone 6,9″) : même mise en page, à ce format.</li>
      <li>Pas de bannière : la place est prise par les 3 premières captures.</li>
      <li>Abonnement géré dans le compte Apple : la phrase « Google Play » de la description devient « réglages de ton compte Apple ».</li>
      <li>Mots-clés sans espace, sans répéter un mot du nom ou du sous-titre.</li>
      <li>Texte promotionnel modifiable sans nouvel examen : pour les messages de saison.</li>
    </ul></div>
  </div>
</section>

<section class="ps-band">
  <h2>Le formulaire « Contenu de l'appli »</h2>
  <p class="ps-note">Rempli et enregistré le 12 déc. 2026 : voici ce qui a été déclaré.</p>
  <div style="margin-top:12px">${table(["Rubrique", "Réponse"], DECL)}</div>
  <p class="ps-note" style="margin-top:22px">Sources : <a href="https://support.google.com/googleplay/android-developer/answer/9859047" target="_blank" rel="noopener">aide Play Console, pré-inscription</a> · <a href="https://support.google.com/googleplay/android-developer/answer/10788890" target="_blank" rel="noopener">aide Play Console, exigences de test</a>.</p>
</section>
</div>`;
  }

  const state = { lang: "fr", glang: "fr" };

  // Branché une seule fois sur la zone de contenu : les clics passent par délégation.
  function bind(root, rerender) {
    root.addEventListener("click", async (e) => {
      const t = e.target.closest("[data-ps-lang],[data-ps-glang],[data-ps-copy],[data-ps-step]");
      if (!t || !root.querySelector(".ps")) return;
      if (t.dataset.psLang) { state.lang = t.dataset.psLang; rerender(); return; }
      if (t.dataset.psGlang) { state.glang = t.dataset.psGlang; rerender(); return; }
      if (t.dataset.psStep) {
        const gal = root.querySelector(".ps-gal");
        const img = gal && gal.querySelector("img");
        if (gal) gal.scrollBy({ left: Number(t.dataset.psStep) * ((img && img.clientWidth) || 220), behavior: "smooth" });
        return;
      }
      const [key, i] = t.dataset.psCopy.split(":");
      const text = (key === "apple" ? APPLE : FICHE[state.lang])[i][2];
      try { await navigator.clipboard.writeText(text); t.textContent = "Copié ✓"; }
      catch (_) { t.textContent = "Sélectionne le texte"; }
      setTimeout(() => { t.textContent = "Copier"; }, 1800);
    });
    root.addEventListener("keydown", (e) => {
      if (!e.target.classList || !e.target.classList.contains("ps-gal")) return;
      const img = e.target.querySelector("img");
      const w = (img && img.clientWidth) || 220;
      if (e.key === "ArrowRight") e.target.scrollBy({ left: w, behavior: "smooth" });
      if (e.key === "ArrowLeft") e.target.scrollBy({ left: -w, behavior: "smooth" });
    });
  }

  window.PREPZY_PLAYSTORE = { render, bind, updated: UPDATED };
})();
