# Mini Ayy — version 1

Application web installable (PWA) conçue pour iPad. L'interface et l'historique fonctionnent dans le navigateur. Les réponses IA nécessitent une clé Gemini configurée côté serveur.

## Lancer sur un hébergeur Node

1. Déployer ce dossier sur un hébergeur compatible Node.js (par exemple Render, Railway ou un autre hébergeur Node).
2. Commande de démarrage : `npm start`.
3. Ajouter la variable secrète `GEMINI_API_KEY` dans les paramètres de l'hébergeur.
4. Optionnel : définir `GEMINI_MODEL` (par défaut `gemini-2.5-flash`).
5. Ouvrir l'URL HTTPS fournie par l'hébergeur.

Créer une clé Gemini : https://aistudio.google.com/app/apikey

## Test local (ordinateur)

- Installer Node.js 20 ou plus récent.
- Dans ce dossier : `npm install`
- Copier `.env.example` vers `.env`, puis renseigner `GEMINI_API_KEY`.
- Lancer `npm start` et ouvrir `http://localhost:3000`.

## Installer sur l'écran d'accueil de l'iPad

Quand l'application est déployée en HTTPS : ouvrir son URL dans Safari → bouton Partager → Ajouter à l'écran d'accueil.

## Ce qui est déjà inclus

- Interface responsive sombre, optimisée tactile.
- Conversations et historique stockés localement.
- Mémoire personnelle locale modifiable.
- Backend Express qui appelle Gemini sans exposer la clé au navigateur.
- Dictée vocale si SpeechRecognition est disponible dans le navigateur ; sinon utiliser la dictée du clavier iPad.
- Lecture vocale des réponses via la synthèse vocale du navigateur.
- PWA et cache de la coquille de l'application.

## Limites de cette version

- Il faut un hébergement HTTPS et une clé API pour obtenir des réponses IA cloud.
- L'historique et la mémoire sont stockés sur l'appareil (pas synchronisés entre appareils).
- Cette application ne peut pas contrôler librement les autres applications iPadOS. Les intégrations Raccourcis, partage et API tierces seront ajoutées dans des étapes ultérieures.
- Le cache hors ligne ne rend pas le cerveau IA disponible sans Internet.
