# Prof à la Maison — plan de reprise

## Objectif et décisions

Poursuivre l’application existante sans la reconstruire : permettre à l’élève de préciser son cycle, sa classe et sa filière, afin que le tuteur adapte ses exemples de manière prudente; proposer une connexion vérifiée par Google et Apple; préserver l’import du programme par photo et la photo de cours dans le chat. Le catalogue scolaire est limité aux voies attestées par des sources institutionnelles ivoiriennes. Les codes historiques non vérifiés ne sont pas inventés.

Les matières, titres, préférences, conversations et progression restent dans le navigateur, comme aujourd’hui. La connexion identifie l’élève mais ne synchronise pas ses travaux entre appareils; aucune base de données n’est activée. Les photos restent dans le stockage privé du projet, sans suppression automatique par l’application, conformément à l’accord déjà donné. Elles ne doivent jamais être rendues publiques ni placées dans Git.

La vraie connexion Google/Apple dépend d’identifiants fournis au moyen du formulaire protégé WebDev et d’une URL HTTPS de retour déclarée exactement chez les fournisseurs. Les valeurs ne seront jamais demandées dans le chat ni enregistrées dans le dépôt. Apple exige en plus un identifiant Services ID, un domaine vérifié et une clé privée Apple Developer. L’application ne devra pas afficher une authentification comme prête tant que cette configuration et un essai réel n’ont pas réussi.

Le dépôt GitHub existant `prof-a-la-maison` est visé comme copie de travail/backup, sans changement du dépôt canonique Manus. Inspecter son propriétaire, sa branche et son contenu, préserver les fichiers existants, exclure secrets, photos et fichiers de données, puis seulement transférer des commits explicitement vérifiés. Ne pas créer de nouveau dépôt, ne pas écraser l’historique et ne pas publier le site sans nouvelle autorisation.

## Données scolaires — portée documentée

Le collège est représenté par le parcours général commun de 6e à 3e, sanctionné par le BEPC; aucune série propre au collège n’est attribuée. Le catalogue du baccalauréat comprend les séries générales A1, A2, C et D; les séries techniques répertoriées B, E, F1, F2, F3, F4, F7, G1 et G2; ainsi que les séries artistiques H1 (arts plastiques), H2 (musique), H3 (art dramatique). H4 apparaît dans une annonce de concours du lycée artistique, mais son baccalauréat, son intitulé et la suite du parcours ne sont pas établis : le signaler comme incertain, sans lui inventer un programme.

Les parcours professionnels CAP, CAP/FPA, BT, BT/FPA et BT Sciences médico-sociales sont des qualifications distinctes des séries du bac; les niveaux d’accès rapportés concernent le concours METFPA 2025 et ne sont pas présentés comme des règles pérennes. Le BTS est un diplôme supérieur dont la filière précise doit être choisie. Aucune série n’est déclarée « supprimée » sans texte explicite. Les séries techniques dont l’intitulé disciplinaire n’est pas confirmé sont affichées par code et accompagnées d’une réserve plutôt que complétées par des suppositions.

Le tuteur demandera ou utilisera la classe exacte, le code/libellé choisi et les matières ou le cours réellement suivis. Il adaptera les explications uniquement à des éléments vérifiés ou fournis par l’élève, signalera les incertitudes, demandera une précision si le code est ambigu et n’inférera ni talent, ni intérêt, ni carrière à partir de la filière seule.

## Mise en œuvre et structure

- `server.mjs` : conserver les routes existantes pour la santé, le tutorat multimodal et l’import du programme; y ajouter les routes de début, callback, session et déconnexion OAuth. Les callbacks vérifieront `state` lié au navigateur, les jetons/codes côté serveur et l’email vérifié; les cookies auront des attributs adaptés au Preview HTTPS et au local HTTP. Les fournisseurs restent Google et Apple, sans mot de passe propre à l’application.
- `public/app.js` : garder le stockage local et les fonctions photo, ajouter le choix cycle/classe/filière, un état de connexion clair et le contexte scolaire au tuteur. Le choix d’une filière incertaine ne déclenche pas d’adaptation inventée.
- `public/index.html` et `public/styles.css` : ajouter des contrôles accessibles en français, les boutons de connexion des fournisseurs, les états d’indisponibilité/configuration et la mention explicite que les données scolaires restent locales.
- Ajouter un module de données scolaire distinct dans `public/` avec codes, noms, cycle, statut, limites et liens des sources; ne placer aucun jeton ou secret dans ce fichier.
- `README.md` : documenter la configuration requise, les limites de synchronisation, le traitement privé/non supprimé automatiquement des photos et les sources scolaires.
- `TODO.md` : porter les critères d’acceptation détaillés, sans marquer comme livrée une connexion fournisseur qui n’a pas été configurée et validée.

L’interface doit fonctionner comme un espace d’étude d’application, pas comme une page de présentation : navigation persistante par modules, barre d’application compacte, outils principaux toujours repérables et écrans focalisés sans grand bandeau décoratif. Sur ordinateur, une barre latérale organise Accueil, Matières, Professeur et Progrès; sur téléphone, une barre d’onglets fixe reprend ces quatre espaces et place l’ajout de matière en action centrale, avec prise en compte des zones de sécurité. L’accueil donne la priorité à « reprendre ma leçon », à l’ajout d’une matière et à l’import photo; l’onglet Professeur liste les leçons et permet d’ouvrir leur séance. Les contrôles photo du programme, du chat, le profil et les objectifs restent accessibles dans leur contexte.

La direction « carnet de révision » reste propre à la marque, mais sert maintenant de système d’interface d’application : panneaux de travail, commandes compactes, états actifs nets, typographie de carnet et palette ivoire/vert forêt/terracotta/or. Le design est responsive, tactile, navigable au clavier, et garde les couleurs à contraste suffisant; pas de tuiles décoratives de vitrine, pas de statistiques fictives, pas de page d’accueil marketing.

## Configuration et livraison
Avant toute édition du code applicatif, enregistrer les diagnostics JavaScript WebDev requis. Configurer uniquement les identifiants nécessaires par le formulaire de secrets protégé, une fois l’origine HTTPS de l’application connue; ne jamais placer les valeurs dans `README.md`, Git ou le chat. Inspecter l’état WebDev après configuration et valider les chemins touchés. Le dépôt choisi doit être inspecté avant toute écriture; ne pas utiliser le flux Manus de changement de dépôt canonique pour adopter un dépôt existant. Conserver l’auto-publication désactivée et ne lancer aucune publication sans instruction explicite.

## Professeur compagnon animé et méthode pédagogique
Le professeur est accompagné d’un hibou-professeur original, dessiné en SVG dans la palette ivoire, vert forêt, terracotta et or de l’application. Sa silhouette, ses accessoires et son visage lui donnent une identité propre; il ne reprend pas le dessin de Duo ni les éléments distinctifs de Duolingo. Le même personnage, compact sur téléphone, se décline en états « présent », « à l’écoute », « réflexion », « explication » et « bravo ». Les mouvements sont courts et décoratifs, les états restent compréhensibles au lecteur d’écran, et `prefers-reduced-motion` supprime les mouvements non essentiels.

Dans `public/professeur.js`, le personnage accompagne l’accueil et l’entête du chat; les états sont raccordés aux actions réelles de l’élève et aux requêtes du tuteur, sans inventer d’émotions ou de résultats. Dans `public/styles.css`, les animations restent légères et non bloquantes. Dans `server.mjs`, les consignes du tuteur privilégient une explication courte par étapes, une seule question de vérification à la fois, des retours encourageants sans jugement, des indices sans révéler trop tôt une solution et un temps d’essai pour l’élève. Les modes exercice et quiz continuent à attendre la tentative avant de corriger.

## Sources institutionnelles principales

- MENA, organisation de l’enseignement : https://www.education.gouv.ci/index.php/Reseaux/enseignement
- MESRS, séries de bac pour l’orientation : https://bac.mesrs-ci.net/option/3
- DPFC, programmes et guides du secondaire : https://dpfc-ci.net/documents/programmes-educatifs-et-guides-dexecution/programmes-educatifs-et-guides-dexecution-du-secondaire/
- METFPA, concours scolaires 2025 : https://formation-professionnelle.gouv.ci/?page_id=79
- Lycée d’Enseignement Artistique d’Abidjan : https://lea-civ.net/
- Google OAuth serveur et validation d’identité : https://developers.google.com/identity/protocols/oauth2/web-server et https://developers.google.com/identity/gsi/web/guides/verify-google-id-token
- Apple Sign in pour le Web : https://developer.apple.com/help/account/capabilities/configure-sign-in-with-apple-for-the-web/ et https://developer.apple.com/documentation/signinwithapple/authenticating-users-with-sign-in-with-apple


## Identité visuelle dédiée (redesign demandé le 5 décembre 2026)
L’interface doit évoquer un carnet de révision plutôt qu’un tableau de bord générique : fond papier ivoire légèrement réglé, titres de type édition scolaire, encre vert forêt et accents terracotta/or, marque en forme de cahier, accueil illustré comme une page de notes, repères de marge et cartes moins arrondies. Conserver le français simple, une densité lisible, les interactions clavier et l’adaptation mobile. Cette palette et ces motifs sont propres à Prof à la Maison; ne pas réintroduire un gabarit SaaS violet/navy générique.
