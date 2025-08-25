import swaggerJSDoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Authify',
      version: '1.0.0',
      description: 'API d\'authentification sécurisée avec JWT',
      contact: {
        name: 'Support Authify',
        email: 'support@authify.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:4000',
        description: 'Serveur de développement',
      },
      {
        url: 'https://authify-api.vercel.app',
        description: 'Serveur de production',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            id: {
              type: 'string',
              description: 'ID unique de l\'utilisateur',
              example: '60d0fe4f5311236168a109ca',
            },
            name: {
              type: 'string',
              description: 'Nom de l\'utilisateur',
              example: 'John Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email de l\'utilisateur',
              example: 'john.doe@example.com',
            },
            password: {
              type: 'string',
              format: 'password',
              description: 'Mot de passe de l\'utilisateur (haché)',
              example: 'Password123!',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Date de création du compte',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Date de dernière mise à jour du compte',
            },
          },
        },
        UserResponse: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'ID unique de l\'utilisateur',
              example: '60d0fe4f5311236168a109ca',
            },
            name: {
              type: 'string',
              description: 'Nom de l\'utilisateur',
              example: 'John Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email de l\'utilisateur',
              example: 'john.doe@example.com',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Date de création du compte',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Date de dernière mise à jour du compte',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              description: 'Statut de l\'erreur (fail ou error)',
              example: 'fail',
            },
            message: {
              type: 'string',
              description: 'Message d\'erreur',
              example: 'Please provide email and password',
            },
            error: {
              type: 'object',
              description: 'Détails supplémentaires (uniquement en mode développement)',
            },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              description: 'Email de l\'utilisateur',
              example: 'john.doe@example.com',
            },
            password: {
              type: 'string',
              format: 'password',
              description: 'Mot de passe de l\'utilisateur',
              example: 'Password123!',
            },
          },
        },
        SignupRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: {
              type: 'string',
              description: 'Nom de l\'utilisateur',
              example: 'John Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email de l\'utilisateur',
              example: 'john.doe@example.com',
            },
            password: {
              type: 'string',
              format: 'password',
              description: 'Mot de passe de l\'utilisateur',
              example: 'Password123!',
            },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              description: 'Statut de la réponse',
              example: 'success',
            },
            message: {
              type: 'string',
              description: 'Message de la réponse',
              example: 'User logged in successfully',
            },
            accessToken: {
              type: 'string',
              description: 'Token d\'accès JWT',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
            refreshToken: {
              type: 'string',
              description: 'Token de rafraîchissement',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
            data: {
              type: 'object',
              properties: {
                user: {
                  $ref: '#/components/schemas/UserResponse',
                },
              },
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js', './src/app.js'], // Chemins vers les fichiers contenant les annotations Swagger
};

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;
