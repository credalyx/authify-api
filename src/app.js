import express from 'express';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import swaggerUi from 'swagger-ui-express';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import logger from './utils/logger.js';
import swaggerSpec from './config/swagger.js';

// Obtenir le chemin du répertoire actuel en ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Express app
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'API is running' });
});

// API Documentation route
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Bienvenue sur l\'API Authify',
    version: '1.0.0',
    description: 'API d\'authentification sécurisée avec JWT',
    documentation: {
      endpoints: {
        auth: {
          base: '/api/auth',
          routes: [
            { method: 'POST', path: '/signup', description: 'Inscription d\'un nouvel utilisateur', requires: ['name', 'email', 'password'] },
            { method: 'POST', path: '/login', description: 'Connexion d\'un utilisateur', requires: ['email', 'password'] },
            { method: 'POST', path: '/refresh-token', description: 'Rafraîchissement du token d\'accès', requires: ['refreshToken'] },
            { method: 'POST', path: '/forgot-password', description: 'Demande de réinitialisation de mot de passe', requires: ['email'] },
            { method: 'POST', path: '/reset-password', description: 'Réinitialisation du mot de passe', requires: ['token', 'password'] }
          ]
        },
        user: {
          base: '/api/user',
          routes: [
            { method: 'GET', path: '/profile', description: 'Récupération du profil utilisateur', auth: true },
            { method: 'PUT', path: '/profile', description: 'Mise à jour du profil utilisateur', auth: true, accepts: ['name', 'email'] },
            { method: 'PUT', path: '/change-password', description: 'Modification du mot de passe', auth: true, requires: ['currentPassword', 'newPassword'] }
          ]
        }
      },
      errorHandling: {
        description: 'L\'API utilise des codes d\'erreur HTTP standards et renvoie des messages d\'erreur clairs',
        errorFormat: {
          status: 'fail ou error',
          message: 'Description claire de l\'erreur',
          error: 'Détails supplémentaires (uniquement en mode développement)'
        },
        commonErrors: [
          { code: 400, description: 'Données invalides ou manquantes' },
          { code: 401, description: 'Non authentifié ou token invalide/expiré' },
          { code: 403, description: 'Accès non autorisé' },
          { code: 404, description: 'Ressource non trouvée' },
          { code: 500, description: 'Erreur interne du serveur' }
        ]
      },
      moreInfo: 'Pour plus d\'informations, consultez le README.md du projet'
    }
  });
});

// Servir les fichiers statiques du dossier public
app.use(express.static('public'));

// Configurer les en-têtes CORS pour toutes les routes
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH');
    return res.status(200).json({});
  }
  next();
});

// Endpoint pour servir la spécification Swagger au format JSON
app.get('/api-docs/swagger.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// Rediriger /api-docs vers notre fichier HTML personnalisé
app.get('/api-docs', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/swagger.html'));
});

// Rediriger /api-docs/ vers /api-docs pour la cohérence
app.get('/api-docs/', (req, res) => {
  res.redirect('/api-docs');
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handling middleware
app.use(errorHandler);

export default app;
