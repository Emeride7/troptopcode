# Mise à jour 4 : suivi, WhatsApp, notifications, relance

## 0. Nettoyage du dépôt GitHub (une fois)
Supprimez les anciens fichiers Firebase s'ils sont encore dans votre dépôt : `functions/` (le dossier), `firebase.json`, `.firebaserc`,
`firestore.rules`, `firestore.indexes.json`, `FIREBASE_SETUP.md` et `src/lib/firebase.ts`. Ils ne servent plus et font échouer `npm run lint`.

## 1. Base de données
Supabase > SQL Editor : exécutez `supabase/migrations/004_suivi.sql` (avant de publier le site).

## 2. Clés de notification et secrets
```bash
npx web-push generate-vapid-keys
npx supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... APP_URL=https://emeride7.github.io/troptopcode/
npx supabase secrets set WEBHOOK_SECRET=une-longue-valeur GMAIL_APP_PASSWORD="xxxx xxxx xxxx xxxx"
```
(`APP_URL` doit être le lien COMPLET, avec `/troptopcode/`. Sans lui, les emails utilisent cette adresse par défaut.)

## 3. GitHub
Settings > Secrets and variables > Actions : ajoutez `VITE_VAPID_PUBLIC_KEY` = la clé **publique** générée à l'étape 2.

## 4. Fonctions
```bash
npx supabase functions deploy set-user-status generate-access-code notify-signup remind-inactive
```

## 5. Webhook (notification « nouveau membre »)
Supabase > Database > Webhooks > Create : table `profiles`, évènement **Insert**, POST vers
`https://REFERENCE.supabase.co/functions/v1/notify-signup`, en-tête `x-webhook-secret` = la valeur de `WEBHOOK_SECRET`.

## 6. Relance après 2 jours d'absence
Database > Extensions : activez `pg_cron` et `pg_net`, puis exécutez la commande commentée en bas de `004_suivi.sql`
(remplacez REFERENCE et SECRET). Elle tourne chaque jour à 18 h (heure du Bénin).

## 7. Publier et activer les notifications
Poussez sur `main`, ouvrez l'onglet **Admin** et touchez « Activer les notifications sur cet appareil » (sur iPhone : installez d'abord l'application sur l'écran d'accueil).

---

# Mise à jour 5 : adresses propres et inscription des auto-écoles

## Adresses (URL) par page
Le site utilise maintenant de vraies adresses, et le bouton « retour » du navigateur reste dans l'application :

| Page | Adresse |
|---|---|
| Connexion | `/troptopcode/connexion` |
| Inscription élève | `/troptopcode/inscription` |
| Inscription auto-école | `/troptopcode/inscription/auto-ecole` |
| Mot de passe oublié | `/troptopcode/mot-de-passe-oublie` |
| Accueil / Cours / chapitre | `/`, `/cours`, `/cours/ch-01` |
| Examens / série / examen blanc | `/examens`, `/examens/serie-2`, `/examens/examen-blanc` |
| Panneaux, Simulateur, Infos Bénin | `/panneaux`, `/simulateur`, `/infos-benin` |
| Activation, Mon auto-école | `/activation`, `/mon-auto-ecole` |
| Administration | `/admin`, `/admin/auto-ecoles` |

Le fichier `public/404.html` fait fonctionner les liens directs sur GitHub Pages (ne le supprimez pas). Le nom du sous-dossier du site est dans `vite.config.ts` (`/troptopcode/`).

## Inscription des auto-écoles
- Base de données : **déjà appliquée** sur votre projet (`supabase/migrations/005_school_signup.sql`).
- Fonctions : `review-school-application` (nouvelle) et `notify-signup` (mise à jour) sont **déjà déployées**.
- Parcours : l'auto-école choisit « Je suis une auto-école » à l'inscription (nom de l'auto-école, nom du directeur, WhatsApp, email). Vous recevez la notification, puis Admin > Auto-écoles > **Approuver** ou **Refuser**. Après approbation, l'espace « Mon auto-école » apparaît chez le directeur.

## À faire
1. Envoyez la nouvelle version sur GitHub (Git), comme d'habitude.
2. Rien à changer dans Supabase (Authentication > URL Configuration) : les retours de connexion pointent toujours vers `https://emeride7.github.io/troptopcode/`.
