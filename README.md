# Prof à la Maison

Application de révision en français : l’élève ajoute ses matières et uniquement les titres de ses leçons, puis peut discuter avec un tuteur IA, demander un exercice, un quiz ou une fiche de révision. Aucun compte n’est demandé.

## Lancer le projet

Node.js est le seul prérequis. Depuis ce dossier, exécuter `node server.mjs`; le serveur écoute sur le port `PORT` fourni par la session WebDev (3000 par défaut). Le serveur utilise les variables Manus `MANUS_API_URL` et `MANUS_API_KEY` au moment de l’appel IA. Aucune clé secrète n’est exposée au navigateur.

## Données et précautions pédagogiques

Les matières, titres de leçons, niveau facultatif, conversations et progression sont conservés dans le `localStorage` du navigateur utilisé. Effacer les données du navigateur efface aussi ce contenu. Le tuteur reçoit le nom de la matière, le titre de la leçon et les derniers messages. Comme il n’a pas le cours complet, il explique le thème général, demande des précisions lorsque le titre est ambigu et ne prétend pas connaître le manuel ou les consignes du professeur.

## Photos de programme et de cours

Les photos choisies ou prises dans l’application sont envoyées au service IA via le stockage privé du projet. Elles ne sont pas publiques, mais le lien temporaire utilisé pour les transmettre n’efface pas le fichier : l’application ne peut pas supprimer automatiquement ces photos. Ne téléverse pas de document comportant des informations personnelles ou sensibles. Les images ne sont pas enregistrées dans le `localStorage` du navigateur; les matières et leçons extraites d’un programme ne sont ajoutées qu’après vérification des propositions.

## Préparation à une publication publique

L’application n’a pas de comptes : les matières, les leçons et les conversations restent propres au navigateur, tandis que les images déposées sont stockées dans le projet. Le serveur accepte au plus 30 appels IA par minute et 4 simultanément, globalement par processus; ce n’est pas un quota par élève et les compteurs repartent au redémarrage. Avant un lancement à grande échelle, ajouter une authentification ou des quotas individuels et définir un processus de suppression manuelle des images dans le tableau de bord Manus.

## Parcours scolaires en Côte d’Ivoire
Le profil propose le collège général de 6e à 3e, les séries de baccalauréat général A1/A2/C/D, les codes techniques B/E/F1/F2/F3/F4/F7/G1/G2, les séries artistiques H1/H2/H3 et H4 signalée comme incertaine. CAP, CAP/FPA, BT, BT/FPA, BT Sciences médico-sociales et BTS sont séparés des séries du bac. Le catalogue est indicatif et conserve des réserves documentaires; le tuteur reçoit la classe et la filière, mais ne doit ni inventer un programme ni déduire un profil d’élève à partir d’un code. Voir `plan.md` pour les sources et limites.

## Connexion Google et Apple
La connexion avec adresse vérifiée est non activée dans cette version. Une mise en service exige une origine HTTPS choisie, des URI de retour enregistrées chez Google et Apple, puis des secrets serveur configurés hors du dépôt. Apple requiert notamment un Services ID, un domaine vérifié et une clé privée Apple Developer. `.env.example` ne contient que des noms de variables; aucune valeur réelle ne doit y être enregistrée. Les travaux ne sont pas synchronisés entre appareils.