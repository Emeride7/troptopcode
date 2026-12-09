# Mise en place Supabase — TROPTOP Code Bénin

Aucune carte bancaire n'est requise (forfait gratuit). Durée : environ 20 minutes.

## 1. Créer le projet
1. Sur https://supabase.com : **New project**, région **Europe** (Paris ou Francfort).
2. Notez dans **Project Settings → API** : l'**URL du projet** et la clé **anon / publishable** (publique).
3. Notez aussi la **référence du projet** (la partie avant `.supabase.co`).

## 2. Créer la base de données
**SQL Editor → New query** : collez tout le contenu de `supabase/schema.sql`, puis **Run**.
Cela crée les tables `profiles`, `progress`, `access_codes`, les règles de sécurité (RLS) et la fonction d'activation des codes.

## 3. Authentification
**Authentication → Sign In / Providers**
- **Email** : activé, et **désactivez « Confirm email »** (sinon l'inscription dépend de l'envoi d'emails, très limité par défaut).
- **Google** : activez-le. Dans Google Cloud Console → Identifiants → ID client OAuth (application Web), ajoutez l'URI de redirection `https://<référence>.supabase.co/auth/v1/callback`, puis collez l'ID client et le secret dans Supabase.

**Authentication → URL Configuration**
- *Site URL* : `https://emeride7.github.io/troptopcode/`
- *Redirect URLs* : ajoutez `https://emeride7.github.io/troptopcode/` et `http://localhost:3000`

> Le compte administrateur doit se connecter avec **« Continuer avec Google »** : c'est ce qui prouve que `troptoptech@gmail.com` est vérifié.

## 4. Déployer les Edge Functions
Depuis le dossier du projet :
```bash
npx supabase login
npx supabase link --project-ref <référence>
npx supabase functions deploy generate-access-code redeem-access-code set-user-status create-school generate-school-codes notify-signup
```
Secrets (tous optionnels sauf si vous voulez envoyer les codes par email) :
```bash
npx supabase secrets set APP_URL=https://emeride7.github.io/troptopcode/
npx supabase secrets set GMAIL_APP_PASSWORD="xxxx xxxx xxxx xxxx"
npx supabase secrets set WEBHOOK_SECRET=une-longue-valeur-aleatoire
```
`GMAIL_APP_PASSWORD` est un mot de passe d'application Google de `troptoptech@gmail.com` (Compte Google → Sécurité → Validation en deux étapes → Mots de passe des applications). Sans lui, la génération de codes fonctionne, mais aucun email n'est envoyé.

## 5. (Optionnel) Emails automatiques à l'inscription
**Database → Webhooks → Create a new hook** : table `profiles`, évènement **Insert**, type *HTTP Request*, méthode POST, URL `https://<référence>.supabase.co/functions/v1/notify-signup`, avec l'en-tête `x-webhook-secret` = la valeur de `WEBHOOK_SECRET`.

## 6. Secrets GitHub
**Settings → Secrets and variables → Actions → New repository secret** :

| Nom | Valeur |
|---|---|
| `VITE_SUPABASE_URL` | URL du projet |
| `VITE_SUPABASE_ANON_KEY` | clé anon / publishable |

Puis **Settings → Pages → Source : GitHub Actions**, et lancez le workflow (Actions → Deploy to GitHub Pages → Run workflow).

## 7. Tester
1. Ouvrez le site, connectez-vous avec Google (`troptoptech@gmail.com`) → onglet **Admin**.
2. Dans une fenêtre privée, créez un compte de test → il arrive en « En attente ».
3. Dans Admin, cliquez sur **Générer le code** pour ce compte, saisissez le code côté test → accès ouvert.

## Mise à jour : mode découverte et auto-écoles

**Mode découverte** : tout compte connecté sans code accède gratuitement aux chapitres 00 et 01 et à la série 1 (réglable dans `src/lib/access.ts`). Le reste affiche un écran « Accès complet » avec un bouton pour saisir un code ou en demander un.

**Si votre base existe déjà** (vous aviez exécuté l'ancien `schema.sql`) :
1. SQL Editor → collez et exécutez `supabase/migrations/002_schools.sql`.
2. Redéployez les fonctions :
   ```bash
   npx supabase functions deploy redeem-access-code set-user-status create-school generate-school-codes
   ```
3. (Facultatif) secret GitHub `VITE_CONTACT_WHATSAPP` : votre numéro WhatsApp avec indicatif, sans « + » ni espaces (ex. `22901XXXXXXXX`).

**Si vous partez de zéro** : `schema.sql` contient déjà tout.

**Créer une auto-école** (compte administrateur → Admin → onglet **Auto-écoles**) :
1. Le gérant crée son compte sur l'application.
2. Saisissez le nom de l'auto-école et l'email du gérant → **Créer**.
3. **Générer un lot** (5 à 200 codes, valables 90 jours). Le gérant les retrouve dans « Mon auto-école → Codes » (copie, envoi WhatsApp). Vous pouvez aussi copier ou télécharger le lot en CSV.
4. Chaque élève crée son compte, saisit son code dans « Activer mon accès » et apparaît dans le tableau de bord du gérant.

**Niveau « Prêt »** (réglable dans `src/lib/readiness.ts`) : au moins 3 examens blancs, moyenne des 3 derniers ≥ 80 % et aucun sous 70 % (seuil de réussite : 14/20). « Presque prêt » : 2 examens blancs ou plus avec une moyenne ≥ 70 %.

L'élève est informé, au moment de l'activation, que son auto-école voit sa progression (chapitres et scores).

## Dépannage
| Symptôme | Cause probable |
|---|---|
| « Configuration Supabase manquante » | Secrets GitHub absents ou mal nommés |
| « Impossible de charger les comptes » | Pas connecté avec Google, ou `schema.sql` non exécuté |
| « Une erreur est survenue » à la génération | Fonctions non déployées (étape 4) |
| Connexion Google : « redirect_uri_mismatch » | URI de redirection Google (étape 3) incorrecte |
| Retour sur une mauvaise page après Google | URL Configuration (étape 3) |

## Sécurité
- La clé **anon** est publique par conception ; la protection repose sur les règles RLS de `schema.sql`.
- La clé **service_role** ne doit jamais apparaître dans le code du site ni sur GitHub : elle n'existe que dans les Edge Functions.
- L'adresse administrateur est écrite dans `supabase/schema.sql` (fonction `is_admin`), dans `supabase/functions/_shared/common.ts` et dans `VITE_ADMIN_EMAIL`. Changez-la aux trois endroits si besoin.
