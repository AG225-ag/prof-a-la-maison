# Prof à la Maison — suivi des livrables

## Matières et titres de leçons
- [ ] L’élève peut ajouter, renommer et supprimer des matières et les titres des leçons qu’il saisit manuellement.
- [ ] L’élève n’a à fournir que des titres de leçons : l’application ne lui demande pas d’importer ou de recopier un programme complet.
- [ ] Il peut parcourir ses matières, voir leurs leçons et choisir une leçon pour démarrer une séance de révision.

## Tuteur et séances de révision
- [ ] Un chat IA répond en français et reçoit le contexte de la matière choisie, du titre de la leçon, du niveau scolaire si l’élève l’a renseigné et des messages précédents de la séance.
- [ ] Le tuteur explique progressivement, avec des mots accessibles et des exemples concrets, et peut demander une précision plutôt que prétendre connaître le cours exact de l’élève.
- [ ] L’élève peut s’entraîner avec des questions ou exercices accompagnés de corrections et d’explications.
- [ ] L’élève peut demander une fiche de révision ou un quiz pour la leçon choisie.

## Professeur compagnon animé
- [ ] Un hibou-professeur original, propre à Prof à la Maison et distinct du dessin de Duolingo, accompagne l’accueil et la conversation avec une apparence lisible sur ordinateur comme sur téléphone.
- [ ] Le personnage réagit aux actions réelles : présence calme au repos, écoute lorsque l’élève écrit ou choisit une photo, réflexion pendant la requête IA, explication lorsque la réponse arrive et petite célébration lorsque l’élève marque une leçon comprise; les étiquettes d’état sont accessibles et les mouvements non essentiels sont réduits selon `prefers-reduced-motion`.

## Dialogue pédagogique interactif
- [ ] Pour une question, le tuteur répond clairement puis avance par étapes, avec des mots accessibles, un exemple et au plus une question de vérification à la fois; il laisse ensuite l’élève répondre et corrige ses erreurs avec douceur.
- [ ] L’élève peut demander un indice sans recevoir immédiatement toute la solution; les modes quiz et exercice proposent une seule étape à la fois et attendent sa tentative avant la correction.
- [ ] Le tuteur dit honnêtement quand le seul titre de la leçon ne suffit pas, demande un extrait ou une précision du cours et ne prétend jamais savoir ce qui n’a pas été fourni.

## Objectifs et progression
- [ ] L’élève peut définir un objectif de révision et consulter une vue de sa progression par leçon.
- [ ] La progression et l’état des leçons (à découvrir, en cours, révisées) évoluent au fil des séances, sans afficher de statistiques inventées.

## Données privées et continuité
- [ ] Les matières, leçons, préférences, objectifs, historique des séances et progression sont sauvegardés localement dans le navigateur.
- [ ] L’application fonctionne sans compte utilisateur et avertit clairement l’élève que ses données restent sur cet appareil.

## Interface d’apprentissage
- [ ] L’application est en français, responsive, accessible au clavier et compréhensible par un élève débutant.
- [ ] L’accueil explique comment commencer, avec un état vide utile quand aucune matière n’a encore été ajoutée.
- [ ] L’interface distingue clairement matières, leçons, conversation et outils d’étude, et présente des états de chargement, d’erreur et de nouvel essai pour le tuteur IA.
- [ ] L’interface se comporte visuellement comme une application d’étude plutôt que comme une page de présentation : navigation persistante par modules, barre d’application compacte, commandes principales faciles à trouver, écrans de travail focalisés et aucune grande bannière marketing.
- [ ] Sur ordinateur, l’élève retrouve Accueil, Matières, Professeur et Progrès dans la navigation latérale; sur téléphone, ces quatre espaces restent disponibles dans une barre d’onglets fixe et l’action centrale « Ajouter » est accessible au pouce et respecte les zones de sécurité de l’écran.
- [ ] L’accueil met immédiatement en avant la reprise d’une leçon, l’ajout d’une matière et l’import photo; l’espace Professeur permet de choisir une leçon et d’ouvrir sa séance. Import photo du programme, photo du chat, profil et objectifs restent accessibles dans leur contexte.

## Import du programme scolaire par photo
- [ ] L’élève peut choisir une image ou prendre une photo de son programme; l’application extrait uniquement les noms de matières et les titres de leçons réellement lisibles, puis affiche les propositions modifiables et cochables avant de les ajouter.
- [ ] Une photo floue, illisible ou non prise en charge produit un message compréhensible et une possibilité de réessayer; aucune matière ni leçon n’est ajoutée sans validation de l’élève.

## Photo jointe au chat
- [ ] Dans le chat d’une leçon, l’élève peut joindre une image ou prendre une photo, poser une question avec l’image ou l’envoyer seule, puis recevoir une explication adaptée par le tuteur IA.
- [ ] Les fichiers image ne sont pas stockés dans le `localStorage`; avant leur envoi, l’interface indique qu’ils sont conservés dans le stockage privé du projet, ne sont pas publics et ne peuvent pas être supprimés automatiquement.

## Parcours scolaires de Côte d’Ivoire
- [ ] L’élève peut choisir le pays Côte d’Ivoire, le cycle, la classe et un parcours/filière parmi le collège général, les séries de bac général, technique et artistique, et les qualifications professionnelles recensées; collège, série de bac, qualification CAP/BT et BTS sont clairement différenciés.
- [ ] Le catalogue inclut le collège général de 6e à 3e (BEPC), les séries générales A1, A2, C et D, les séries techniques répertoriées B, E, F1, F2, F3, F4, F7, G1 et G2, et les séries artistiques H1, H2, H3; H4 est conservée comme entrée incertaine, en précisant que seule l’annonce d’admission en Seconde artistique a été trouvée et que son bac/intitulé/parcours complet ne sont pas confirmés.
- [ ] Le catalogue inclut CAP, CAP/FPA, BT, BT/FPA, BT Sciences médico-sociales et BTS comme parcours/diplômes distincts des séries de baccalauréat; les critères datés du concours METFPA 2025 ne sont pas présentés comme des règles intemporelles.
- [ ] Les séries techniques dont l’intitulé disciplinaire n’est pas établi sont affichées sans spécialité inventée; les matières ou profils ne sont adaptés que lorsqu’ils sont explicitement étayés ou fournis par l’élève.
- [ ] L’application n’étiquette aucune filière comme supprimée/historique sans source officielle explicite; l’absence d’un code dans un menu courant ne suffit pas pour conclure à son abolition.
- [ ] Les notices du catalogue conservent le statut et les incertitudes des sources; « listé dans un portail », « proposé par un établissement », « annoncé pour un concours » et « ouvert à une session d’examen » ne sont pas assimilés.
- [ ] Le choix de filière est facultatif; l’élève peut choisir « non précisé » et modifier ensuite cycle/classe/filière. Si une sélection est ambiguë ou incertaine, le tuteur demande une précision ou reste neutre.
- [ ] Le tuteur reçoit le pays, la classe et le parcours choisis, adapte seulement les exemples et notions confirmés, demande le programme réel si nécessaire, signale une incertitude documentaire et n’infère jamais les aptitudes, goûts, genre, carrière ou poursuite d’études de l’élève à partir du code de filière.
- [ ] Le module de catalogue cite les sources institutionnelles ivoiriennes et leurs URL pour les informations qu’il présente; les sources ne prétendent pas fournir un programme exhaustif quand elles ne l’établissent pas.

## Connexion Google et Apple
- [ ] Un élève peut créer une identité d’application ou se connecter avec Google ou Apple, sans devoir créer un mot de passe propre à Prof à la Maison; l’interface distingue connexion, création de session, erreur et déconnexion.
- [ ] L’identité Google ou Apple et l’état vérifié de l’adresse e-mail sont validés côté serveur selon les mécanismes officiels du fournisseur; aucun jeton reçu par le navigateur n’est accepté sans vérification cryptographique/claims/issuer/audience/expiration appropriée.
- [ ] Chaque démarrage OAuth utilise un `state` à usage unique lié au navigateur; les échecs de validation, erreurs du fournisseur et retours incomplets échouent de manière sûre et n’ouvrent pas une session.
- [ ] Les cookies de session sont HttpOnly, protégés par signature, expirent, et utilisent des attributs compatibles avec le Preview HTTPS intégré et avec le développement local; le nom de cookie personnalisé ne remplace pas un cookie réservé à Manus.
- [ ] Les clés/identifiants OAuth et clés de signature restent dans les secrets protégés WebDev et les variables serveur; aucune valeur secrète ou photo privée n’est commise dans Git, exposée au navigateur, au README, aux logs ou aux URLs publiques.
- [ ] Les informations d’étude restent uniquement dans le navigateur comme avant l’ajout de connexion; elles sont isolées dans le stockage local par identité vérifiée pour éviter de montrer les travaux d’un autre élève sur un appareil partagé. Aucune synchronisation serveur entre appareils n’est annoncée ou supposée.
- [ ] Tant que l’URL HTTPS de rappel et les identifiants Google/Apple ne sont pas configurés, l’application indique honnêtement quel fournisseur n’est pas prêt et ne prétend pas qu’une connexion réelle est validée.
- [ ] Le flux Apple n’est présenté comme disponible qu’après la configuration Apple Developer requise, dont Services ID, domaine et URL de retour HTTPS; Google et Apple ne sont déclarés opérationnels qu’après une connexion réelle réussie.

## Dépôt GitHub existant et livraison
- [ ] Le projet est transféré uniquement dans le dépôt GitHub existant `prof-a-la-maison` choisi par l’utilisateur; aucun nouveau dépôt n’est créé et les commits déjà présents dans le dépôt cible sont préservés.
- [ ] Avant toute écriture, l’agent vérifie le propriétaire, la branche et le contenu existant du dépôt ainsi que l’accès effectif; il arrête l’envoi si le connecteur ou les droits ne sont pas disponibles.
- [ ] Les secrets, photos privées, fichiers temporaires, données personnelles et identifiants ne sont pas ajoutés à Git; le changement du dépôt canonique WebDev et la publication du site sont deux actions distinctes et ne sont pas effectués sans autorisation.


## Mise en œuvre du catalogue ivoirien
- [x] L’élève peut choisir sa classe et distinguer collège commun, séries de bac général/technique/artistique, H4 incertain, CAP/BT et BTS séparés.
- [x] Les séries techniques sans spécialité vérifiée restent affichées par code, sans intitulé inventé.
- [x] Le contexte de classe et de filière est transmis au tuteur, qui doit rester prudent et demander le cours réel lorsque le code ne suffit pas.
- [ ] Connexion Google/Apple : nécessite un domaine HTTPS choisi, URI de rappel déclarées et identifiants fournisseurs; tant que ce n’est pas fait, l’application doit dire clairement que cette fonction n’est pas active.
- [ ] Tester réellement les deux fournisseurs avec adresse vérifiée après configuration sécurisée des secrets.
- [ ] Transférer le code dans le dépôt GitHub existant uniquement après vérification finale, sans photos ni secrets.
