# Guide de publication — Prof à la Maison

Ce guide explique comment mettre l’application en ligne sur un hébergeur web, puis la publier sur **Google Play Store** et **Apple App Store**.

---

## 1. Mettre l’application en ligne sur un hébergeur (obligatoire d’abord)

L’application fonctionne avec Node.js sans aucune dépendance externe (`node server.mjs`).

### Option A — Render (gratuit pour démarrer)
1. Pousse ce projet sur ton dépôt GitHub (`prof-a-la-maison`).
2. Sur [Render](https://render.com), clique sur **New + → Blueprint** et sélectionne le dépôt (le fichier `render.yaml` est déjà prêt).
3. Dans **Environment Variables**, ajoute ta clé IA :
   - `OPENAI_API_KEY` (ou `MANUS_API_URL` + `MANUS_API_KEY`)
4. Render te donne une URL HTTPS publique (ex. `https://prof-a-la-maison.onrender.com`).

### Option B — Railway / Fly.io / VPS Docker
Un fichier `Dockerfile` est inclus :
```bash
docker build -t prof-a-la-maison .
docker run -p 3000:3000 -e OPENAI_API_KEY=sk-... prof-a-la-maison
```

---

## 2. Publier sur Google Play Store (Android)

Deux méthodes simples sont prêtes :

### Méthode 1 — Via PWABuilder (la plus rapide, sans code Android)
1. Une fois ton site en ligne en HTTPS, va sur [PWABuilder](https://www.pwabuilder.com) et colle ton URL.
2. Le site détecte automatiquement `manifest.webmanifest`, `sw.js` et les icônes dans `public/icons/`.
3. Télécharge le package **Android (.aab)** et importe-le dans la **Google Play Console**.

### Méthode 2 — Via Capacitor (`capacitor.config.json` inclus)
1. Dans `public/index.html`, ajoute avant `app.js` :
   `<script>window.PAM_API_BASE = "https://TON-DOMAINE.com";</script>`
2. Installe Capacitor puis génère le projet Android :
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap add android
   npx cap sync
   npx cap open android
   ```
3. Dans Android Studio : **Build → Generate Signed Bundle / APK → Android App Bundle (.aab)** pour le Play Store.

---

## 3. Publier sur Apple App Store (iOS)

Apple demande une application native (Capacitor est déjà configuré pour cela via `capacitor.config.json`).

1. Sur un Mac avec **Xcode** et un compte **Apple Developer** :
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/ios
   npx cap add ios
   npx cap sync
   npx cap open ios
   ```
2. Dans `public/index.html`, assure-toi que `window.PAM_API_BASE` pointe vers ton serveur HTTPS public.
3. Dans Xcode : sélectionne ton équipe de signature (*Signing & Capabilities*), puis **Product → Archive → Distribute App → App Store Connect**.
