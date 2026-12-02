# Mini Ayy — version 2

Assistant web installable (PWA) optimisé pour iPad. Le navigateur conserve l'historique et la mémoire localement ; le serveur appelle Gemini en gardant la clé API côté serveur.

## Déploiement gratuit (selon quotas et disponibilité)

- Runtime : Node.js 20+
- Build command : `npm install`
- Start command : `npm start`
- Variable secrète à définir dans l'hébergeur : `GEMINI_API_KEY`
- Modèle par défaut : `gemini-3.1-flash-lite` (modifiable avec `GEMINI_MODEL`)

Créer une clé : https://aistudio.google.com/app/apikey
Tarifs et limites officielles : https://ai.google.dev/gemini-api/docs/pricing

**Important :** la clé API doit être ajoutée uniquement dans les variables d'environnement secrètes de l'hébergeur. Ne la colle jamais dans le code, dans le dépôt GitHub ou dans une conversation. Le niveau gratuit comporte des quotas et Google indique que les données du niveau gratuit peuvent être utilisées pour améliorer ses produits ; évite d'y envoyer des informations sensibles.

## Test local sur ordinateur

1. Installer Node.js 20 ou plus récent.
2. Dans ce dossier : `npm install`.
3. Copier `.env.example` vers `.env` et ajouter la clé API.
4. Lancer `npm start`, puis ouvrir `http://localhost:3000`.

## iPad

Après déploiement en HTTPS : ouvrir l'URL dans Safari → Partager → Ajouter à l'écran d'accueil.

## Fonctionnalités

- Interface responsive sombre, optimisée tactile.
- Conversations et historique stockés dans le navigateur.
- Mémoire personnelle modifiable et injectée dans les conversations.
- Appel Gemini côté serveur ; la clé n'est jamais envoyée au navigateur.
- Limitation basique des requêtes pour protéger le quota gratuit.
- Dictée vocale si SpeechRecognition est disponible ; sinon dictée du clavier iPad.
- Lecture vocale des réponses via la synthèse vocale du navigateur.
- PWA et cache de la coquille de l'application.

## Limites honnêtes

- Une clé API et un hébergement HTTPS sont nécessaires pour les réponses IA réelles.
- Les quotas gratuits peuvent changer, être limités ou indisponibles selon le modèle et le compte.
- Historique et mémoire restent sur cet appareil et ne sont pas synchronisés entre appareils.
- L'application ne peut pas contrôler librement iPadOS ni les autres applications. Les actions passeront par les mécanismes autorisés (Raccourcis, partage, App Intents ou API des services).
- Le cache hors ligne ne rend pas le cerveau IA disponible sans Internet.
