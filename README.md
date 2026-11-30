# Prof à la Maison

Application de révision en français : l’élève ajoute ses matières et uniquement les titres de ses leçons, puis peut discuter avec un tuteur IA, demander un exercice, un quiz ou une fiche de révision. Aucun compte n’est demandé.

## Lancer le projet

Node.js est le seul prérequis. Depuis ce dossier, exécuter `node server.mjs`; le serveur écoute sur le port `PORT` fourni par la session WebDev (3000 par défaut). Le serveur utilise les variables Manus `MANUS_API_URL` et `MANUS_API_KEY` au moment de l’appel IA. Aucune clé secrète n’est exposée au navigateur.

## Données et précautions pédagogiques

Les matières, titres de leçons, niveau facultatif, conversations et progression sont conservés dans le `localStorage` du navigateur utilisé. Effacer les données du navigateur efface aussi ce contenu. Le tuteur reçoit le nom de la matière, le titre de la leçon et les derniers messages. Comme il n’a pas le cours complet, il explique le thème général, demande des précisions lorsque le titre est ambigu et ne prétend pas connaître le manuel ou les consignes du professeur.
