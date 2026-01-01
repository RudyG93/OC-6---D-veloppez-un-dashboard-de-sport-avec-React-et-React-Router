# SportSee - Frontend

Application de suivi sportif développée avec React Router v7 et Recharts.

## 🚀 Démarrage rapide

### Prérequis

- Node.js 18+
- npm ou yarn
- Backend SportSee en cours d'exécution sur `http://localhost:8000`

### Installation

```bash
npm install
```

### Lancement en développement

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

### Build de production

```bash
npm run build
npm start
```

## 📁 Structure du projet

```
frontend/
├── app/
│   ├── components/          # Composants React réutilisables
│   │   ├── Header.tsx       # Navigation principale
│   │   ├── Footer.tsx       # Pied de page
│   │   ├── PageLayout.tsx   # Layout commun aux pages authentifiées
│   │   ├── WeeklyDistanceChart.tsx
│   │   ├── HeartRateChart.tsx
│   │   ├── WeeklySummary.tsx
│   │
│   ├── config/              # Configuration de l'application
│   │   └── dataSource.ts    # Switch mock/API
│   │
│   ├── contexts/            # Contextes React
│   │   └── UserContext.tsx  # État global utilisateur
│   │
│   ├── hooks/               # Hooks personnalisés
│   │   └── useUserStatistics.ts
│   │
│   ├── mocks/               # Données mockées pour le développement
│   │   └── mockData.ts
│   │
│   ├── routes/              # Pages de l'application
│   │   ├── dashboard.tsx    # Tableau de bord
│   │   ├── profile.tsx      # Page profil
│   │   ├── login.tsx        # Page de connexion
│   │   ├── logout.tsx       # Action de déconnexion
│   │   └── error.tsx        # Page d'erreur 404
│   │
│   ├── services/            # Services et appels API
│   │   ├── api.ts           # Client API avec support mock
│   │   └── userLoader.server.ts  # Loader partagé
│   │
│   ├── types/               # Types TypeScript
│   │   └── api.ts           # Types des réponses API
│   │
│   ├── utils/               # Fonctions utilitaires
│   │   ├── activityUtils.ts # Traitement des activités
│   │   └── dateFormat.ts    # Formatage des dates
│   │
│   ├── app.css              # Styles globaux (Tailwind)
│   ├── root.tsx             # Composant racine
│   ├── routes.ts            # Configuration des routes
│   └── sessions.server.ts   # Gestion des sessions
│
├── public/                  # Assets statiques
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 🔧 Configuration

### Basculer entre Mock et API

Dans `app/config/dataSource.ts` :

```typescript
// Pour utiliser les données mockées (sans backend)
export const USE_MOCK_DATA = true;

// Pour utiliser l'API réelle
export const USE_MOCK_DATA = false;
```

### Identifiants de test

- **Utilisateur** : `sophiemartin`
- **Mot de passe** : `password123`

## 🏗️ Architecture

### Gestion de l'état

L'application utilise **React Context** pour partager les données utilisateur entre les composants. Le `UserContext` fournit :

- `user` : Informations du profil utilisateur
- `activities` : Liste des sessions d'activité
- `setUserData()` : Mise à jour des données
- `clearUserData()` : Déconnexion

### Chargement des données

Les données sont chargées côté serveur via les **loaders** de React Router :

1. Le loader vérifie l'authentification (token en session)
2. Appelle l'API pour récupérer les données
3. Les données sont injectées dans les composants via `loaderData`
4. Le `UserContext` est mis à jour pour partager les données

### Service API

Le service `api.ts` :

- Supporte le basculement mock/API via configuration
- Gère les erreurs avec une classe `ApiException` personnalisée
- Fournit des fonctions typées pour chaque endpoint

## 📊 Graphiques

Les graphiques utilisent **Recharts** :

- **WeeklyDistanceChart** : Distance parcourue sur 4 semaines (BarChart)
- **HeartRateChart** : Fréquence cardiaque min/max par jour (BarChart)
- **WeeklySummary** : Objectif hebdomadaire (PieChart donut)

Tous les graphiques supportent la navigation temporelle avec des limites :
- Ne peut pas aller au-delà de la semaine actuelle
- Ne peut pas remonter avant la date de création du compte

## 🎨 Styles

L'application utilise **Tailwind CSS v4** avec des couleurs personnalisées :

- `sportsee-blue` : #0B23F4
- `sportsee-red` : #F4320B
- `sportsee-black` : #111111

## 📝 Conventions de code

- **Composants** : PascalCase (ex: `Header.tsx`)
- **Hooks** : camelCase préfixé par `use` (ex: `useUserStatistics.ts`)
- **Utilitaires** : camelCase (ex: `dateFormat.ts`)
- **Types** : PascalCase (ex: `UserInfoResponse`)

## 🧪 Scripts disponibles

| Commande | Description |
|----------|-------------|
| `npm run dev` | Lance le serveur de développement |
| `npm run build` | Build de production |
| `npm start` | Lance le serveur de production |
| `npm run typecheck` | Vérifie les types TypeScript |
