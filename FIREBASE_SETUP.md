# Mise en place — TROPTOP Code Bénin

Projet Firebase : `troptop-code-benin` · Application : https://emeride7.github.io/troptopcode/ (GitHub Pages)

La configuration Firebase est déjà renseignée (`.env.local`, workflow GitHub, `.firebaserc`, `functions/.env`).

## Fonctionnement

1. L'utilisateur crée un compte → profil « en attente » + email de troptoptech@gmail.com (code communiqué après paiement). Vous recevez une notification.
2. Il voit la fenêtre « Activez votre compte ».
3. Après paiement : connectez-vous avec troptoptech@gmail.com (Google) → onglet **Admin** → **Générer le code** → envoyez-le (copie, WhatsApp, email).
4. L'utilisateur saisit le code → accès ouvert, progression synchronisée.

Les codes sont vérifiés côté serveur, stockés hachés, valables 14 jours, bloqués après 5 essais ratés.

## Étapes à faire dans la console Firebase

1. **Authentication** → Méthode de connexion → activer **E-mail/Mot de passe** et **Google**.
2. **Authentication** → Paramètres → Domaines autorisés → ajouter `emeride7.github.io`.
3. **Firestore Database** → Créer une base (mode production), emplacement `eur3` ou `europe-west1`.
4. **Forfait Blaze** (obligatoire pour les fonctions et les emails ; carte bancaire demandée).
5. (Recommandé) Google Cloud Console → APIs et services → Identifiants → clé API du projet → restreindre aux sites `emeride7.github.io/*` et `localhost`.

## Emails depuis troptoptech@gmail.com

1. Compte Google → activer la validation en deux étapes.
2. https://myaccount.google.com/apppasswords → créer un mot de passe d'application.

## Déployer le backend (sur un ordinateur)

```bash
npm install
npm install --prefix functions
npm install -g firebase-tools
firebase login
firebase functions:secrets:set GMAIL_APP_PASSWORD   # coller le mot de passe d'application
npm run deploy                                      # règles Firestore + fonctions
```

## Déployer le site (GitHub Pages)

1. Envoyez le projet dans le dépôt `emeride7/troptopcode` (branche `main`).
2. GitHub → Settings → Pages → Source : **GitHub Actions**.
3. Chaque `push` sur `main` reconstruit et publie le site.

## Test final

1. Ouvrez le site, connectez-vous avec Google sur troptoptech@gmail.com → l'onglet **Admin** apparaît.
2. En navigation privée, créez un compte avec une autre adresse → email reçu + fenêtre d'activation.
3. Admin → Générer le code → saisissez-le côté utilisateur → l'application s'ouvre.

## À savoir

- Changer l'adresse admin : `ADMIN_EMAIL` dans `functions/src/index.ts`, l'adresse dans `firestore.rules`, `VITE_ADMIN_EMAIL`.
- Changer de région : `setGlobalOptions` (functions) et `VITE_FUNCTIONS_REGION`.
- Paiement automatique (Mobile Money, FedaPay, Kkiapay) : possible plus tard via un webhook qui génère le code.
