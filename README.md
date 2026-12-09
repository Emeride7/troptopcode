# TROPTOP Code Bénin — Révision Permis B

Application web (React + Vite + PWA) de révision du Code de la route du Bénin, avec comptes utilisateurs, accès par code et progression synchronisée via Supabase.

## Lancer en local

```bash
cp .env.example .env.local   # renseigner VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

Mise en place complète de Supabase (base de données, authentification, fonctions, déploiement) : voir [SUPABASE_SETUP.md](SUPABASE_SETUP.md).
