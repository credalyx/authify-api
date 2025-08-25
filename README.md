# Authify API

Une API REST d'authentification robuste et professionnelle construite avec Node.js, Express, MongoDB et JWT.

## Caractéristiques

- 🔐 **Authentification JWT** complète avec signup, login et gestion de profil
- 🔄 **Refresh Token** pour une meilleure sécurité et expérience utilisateur
- 🔑 **Gestion de mot de passe** avec réinitialisation et changement sécurisé
- 🏗️ **Architecture propre** avec séparation des préoccupations (routes, contrôleurs, services, modèles)
- 📊 **Gestion d'erreurs centralisée** avec messages d'erreur cohérents
- 📝 **Logging** avec Winston et Morgan pour le développement et la production
- 🔒 **Protection des routes** avec middleware d'authentification
- ✅ **Validation des données** centralisée pour toutes les entrées utilisateur
- 🚀 **Prêt pour Vercel** pour un déploiement facile
- 📦 **ES Modules** pour une syntaxe moderne (import/export)

## Structure du projet

```
├── src/
│   ├── config/         # Configuration (base de données, etc.)
│   ├── controllers/    # Contrôleurs HTTP
│   ├── middleware/     # Middleware (auth, erreurs, etc.)
│   ├── models/         # Modèles de données Mongoose
│   ├── routes/         # Définitions des routes API
│   ├── services/       # Logique métier
│   ├── utils/          # Utilitaires (logger, etc.)
│   ├── app.js          # Configuration Express
│   └── server.js       # Point d'entrée de l'application
├── .env                # Variables d'environnement (non versionné)
├── .env.example        # Exemple de variables d'environnement
├── .gitignore          # Fichiers ignorés par Git
├── package.json        # Dépendances et scripts
└── README.md           # Documentation du projet
```

## Prérequis

- Node.js (v20.18.1 ou supérieur)
- MongoDB (local ou distant)

## Installation

1. Cloner le dépôt
   ```bash
   git clone <url-du-repo>
   cd authify-api
   ```

2. Installer les dépendances
   ```bash
   npm install
   ```

3. Configurer les variables d'environnement
   ```bash
   cp .env.example .env
   # Modifier les valeurs dans .env selon votre environnement
   ```

## Démarrage

### Mode développement
```bash
npm run dev
```

### Mode production
```bash
npm start
```

## Endpoints API

### Authentification

#### Inscription
```
POST /api/auth/signup
```
Corps de la requête :
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```
Réponse :
```json
{
  "status": "success",
  "message": "User registered successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5...",
  "data": {
    "user": {
      "_id": "60d21b4667d0d8992e610c85",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
  }
}
```

#### Connexion
```
POST /api/auth/login
```
Corps de la requête :
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
Réponse :
```json
{
  "status": "success",
  "message": "User logged in successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5...",
  "data": {
    "user": {
      "_id": "60d21b4667d0d8992e610c85",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
  }
}
```

#### Rafraîchir le token
```
POST /api/auth/refresh-token
```
Corps de la requête :
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5..."
}
```
Réponse :
```json
{
  "status": "success",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5..."
}
```

#### Demande de réinitialisation de mot de passe
```
POST /api/auth/forgot-password
```
Corps de la requête :
```json
{
  "email": "john@example.com"
}
```
Réponse :
```json
{
  "status": "success",
  "message": "Password reset token generated successfully",
  "data": {
    "resetToken": "5f8f8c91b9e31c001c8f8c91",
    "resetTokenExpiry": "2023-08-25T16:02:23.000Z",
    "info": "In a real application, this token would be sent via email"
  }
}
```

#### Réinitialisation de mot de passe
```
POST /api/auth/reset-password
```
Corps de la requête :
```json
{
  "token": "5f8f8c91b9e31c001c8f8c91",
  "password": "newPassword123"
}
```
Réponse :
```json
{
  "status": "success",
  "message": "Password has been reset successfully"
}
```

### Utilisateur

#### Obtenir le profil (authentifié)
```
GET /api/user/profile
```
Headers :
```
Authorization: Bearer <token>
```
Réponse :
```json
{
  "status": "success",
  "data": {
    "user": {
      "_id": "60d21b4667d0d8992e610c85",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "createdAt": "2023-08-25T15:02:23.000Z",
      "updatedAt": "2023-08-25T15:02:23.000Z"
    }
  }
}
```

#### Mettre à jour le profil (authentifié)
```
PUT /api/user/profile
```
Headers :
```
Authorization: Bearer <token>
```
Corps de la requête :
```json
{
  "name": "John Updated",
  "email": "john.updated@example.com"
}
```
Réponse :
```json
{
  "status": "success",
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "_id": "60d21b4667d0d8992e610c85",
      "name": "John Updated",
      "email": "john.updated@example.com",
      "role": "user",
      "createdAt": "2023-08-25T15:02:23.000Z",
      "updatedAt": "2023-08-25T15:02:23.000Z"
    }
  }
}
```

#### Changer le mot de passe (authentifié)
```
PUT /api/user/change-password
```
Headers :
```
Authorization: Bearer <token>
```
Corps de la requête :
```json
{
  "currentPassword": "password123",
  "newPassword": "newSecurePassword456"
}
```
Réponse :
```json
{
  "status": "success",
  "message": "Password changed successfully"
}
```

## Sécurité

- Mots de passe hachés avec bcrypt
- Protection contre les injections NoSQL avec validation et sanitation des données
- Authentification par JWT avec tokens d'accès et de rafraîchissement
- Validation centralisée des données entrées par l'utilisateur
- Gestion sécurisée des mots de passe avec réinitialisation et changement
- Middleware de validation pour chaque type de requête
- Vérification de la force des mots de passe
- Variables d'environnement pour les informations sensibles
- Gestion centralisée des erreurs avec messages appropriés

## Déploiement

Cette API est configurée pour être déployée facilement sur Vercel :

1. Créez un compte sur [Vercel](https://vercel.com)
2. Connectez votre dépôt GitHub
3. Configurez les variables d'environnement dans le dashboard Vercel
4. Déployez!

## Licence

ISC
