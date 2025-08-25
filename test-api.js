// Script de test pour l'API Authify avec focus sur la gestion des erreurs
import axios from 'axios';

// Configuration
const API_URL = 'http://localhost:4000/api';
let accessToken = '';
let refreshToken = '';
let userId = '';

// Couleurs pour la console
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
};

// Fonction pour afficher les résultats des tests
const logResult = (testName, success, response = null, error = null) => {
  if (success) {
    console.log(`${colors.green}✓ ${testName} : Succès${colors.reset}`);
    if (response) {
      console.log(`  Réponse: ${JSON.stringify(response.data, null, 2)}`);
    }
  } else {
    console.log(`${colors.red}✗ ${testName} : Échec${colors.reset}`);
    if (error) {
      console.log(`  Erreur: ${error.message}`);
      if (error.response) {
        console.log(`  Détails: ${JSON.stringify(error.response.data, null, 2)}`);
      }
    }
  }
  console.log('-----------------------------------');
};

// Tests
const runTests = async () => {
  console.log(`${colors.blue}=== DÉBUT DES TESTS DE L'API AUTHIFY ===${colors.reset}`);
  
  try {
    // Test 1: Inscription (Signup)
    console.log(`${colors.yellow}Test 1: Inscription utilisateur${colors.reset}`);
    try {
      const signupResponse = await axios.post(`${API_URL}/auth/signup`, {
        name: 'Test User',
        email: `test${Date.now()}@example.com`, // Email unique
        password: 'Password123!'
      });
      
      accessToken = signupResponse.data.accessToken;
      refreshToken = signupResponse.data.refreshToken;
      userId = signupResponse.data.data.user._id;
      
      logResult('Inscription', true, signupResponse);
    } catch (error) {
      logResult('Inscription', false, null, error);
    }
    
    // Test 2: Connexion (Login)
    console.log(`${colors.yellow}Test 2: Connexion utilisateur${colors.reset}`);
    try {
      const loginResponse = await axios.post(`${API_URL}/auth/login`, {
        email: 'test@example.com', // Utilisez un email existant
        password: 'Password123!'
      });
      
      // Mise à jour des tokens si la connexion réussit
      accessToken = loginResponse.data.accessToken;
      refreshToken = loginResponse.data.refreshToken;
      
      logResult('Connexion', true, loginResponse);
    } catch (error) {
      logResult('Connexion', false, null, error);
    }
    
    // Test 3: Obtenir le profil utilisateur
    console.log(`${colors.yellow}Test 3: Obtenir le profil utilisateur${colors.reset}`);
    try {
      const profileResponse = await axios.get(`${API_URL}/user/profile`, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });
      
      logResult('Obtenir profil', true, profileResponse);
    } catch (error) {
      logResult('Obtenir profil', false, null, error);
    }
    
    // Test 4: Mettre à jour le profil utilisateur
    console.log(`${colors.yellow}Test 4: Mettre à jour le profil utilisateur${colors.reset}`);
    try {
      const updateResponse = await axios.put(`${API_URL}/user/profile`, {
        name: 'Updated Name'
      }, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });
      
      logResult('Mettre à jour profil', true, updateResponse);
    } catch (error) {
      logResult('Mettre à jour profil', false, null, error);
    }
    
    // Test 5: Rafraîchir le token
    console.log(`${colors.yellow}Test 5: Rafraîchir le token${colors.reset}`);
    try {
      const refreshResponse = await axios.post(`${API_URL}/auth/refresh-token`, {
        refreshToken
      });
      
      // Mise à jour du token d'accès
      accessToken = refreshResponse.data.accessToken;
      
      logResult('Rafraîchir token', true, refreshResponse);
    } catch (error) {
      logResult('Rafraîchir token', false, null, error);
    }
    
    // Test 6: Demande de réinitialisation de mot de passe
    console.log(`${colors.yellow}Test 6: Demande de réinitialisation de mot de passe${colors.reset}`);
    try {
      const forgotResponse = await axios.post(`${API_URL}/auth/forgot-password`, {
        email: 'test@example.com'
      });
      
      logResult('Demande réinitialisation', true, forgotResponse);
    } catch (error) {
      logResult('Demande réinitialisation', false, null, error);
    }
    
    // Tests spécifiques pour la gestion des erreurs améliorée
    console.log(`${colors.blue}\n=== TESTS DE GESTION D'ERREURS AMÉLIORÉE ===${colors.reset}`);
    
    // Test 7: Connexion avec un corps de requête vide
    console.log(`${colors.yellow}Test 7: Connexion avec un corps de requête vide${colors.reset}`);
    try {
      const emptyLoginResponse = await axios.post(`${API_URL}/auth/login`, {});
      logResult('Connexion avec corps vide', false, emptyLoginResponse);
    } catch (error) {
      // On s'attend à une erreur ici, donc c'est un succès du test
      logResult('Connexion avec corps vide', true, null, error);
    }
    
    // Test 8: Connexion avec un email invalide
    console.log(`${colors.yellow}Test 8: Connexion avec un email invalide${colors.reset}`);
    try {
      const invalidEmailResponse = await axios.post(`${API_URL}/auth/login`, {
        email: 'invalid-email',
        password: 'Password123!'
      });
      logResult('Connexion avec email invalide', false, invalidEmailResponse);
    } catch (error) {
      // On s'attend à une erreur ici, donc c'est un succès du test
      logResult('Connexion avec email invalide', true, null, error);
    }
    
    // Test 9: Mise à jour du profil avec un corps de requête vide
    console.log(`${colors.yellow}Test 9: Mise à jour du profil avec un corps de requête vide${colors.reset}`);
    try {
      const emptyUpdateResponse = await axios.put(`${API_URL}/user/profile`, {}, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });
      logResult('Mise à jour avec corps vide', false, emptyUpdateResponse);
    } catch (error) {
      // On s'attend à une erreur ici, donc c'est un succès du test
      logResult('Mise à jour avec corps vide', true, null, error);
    }
    
    // Test 10: Demande de réinitialisation de mot de passe avec un corps de requête vide
    console.log(`${colors.yellow}Test 10: Demande de réinitialisation avec un corps vide${colors.reset}`);
    try {
      const emptyForgotResponse = await axios.post(`${API_URL}/auth/forgot-password`, {});
      logResult('Réinitialisation avec corps vide', false, emptyForgotResponse);
    } catch (error) {
      // On s'attend à une erreur ici, donc c'est un succès du test
      logResult('Réinitialisation avec corps vide', true, null, error);
    }
    
    // Test 11: Demande de réinitialisation avec un email invalide
    console.log(`${colors.yellow}Test 11: Demande de réinitialisation avec un email invalide${colors.reset}`);
    try {
      const invalidForgotResponse = await axios.post(`${API_URL}/auth/forgot-password`, {
        email: 'invalid-email'
      });
      logResult('Réinitialisation avec email invalide', false, invalidForgotResponse);
    } catch (error) {
      // On s'attend à une erreur ici, donc c'est un succès du test
      logResult('Réinitialisation avec email invalide', true, null, error);
    }
    
  } catch (error) {
    console.log(`${colors.red}Erreur lors de l'exécution des tests: ${error.message}${colors.reset}`);
  }
  
  console.log(`${colors.blue}=== FIN DES TESTS ===${colors.reset}`);
};

// Exécution des tests
runTests();
