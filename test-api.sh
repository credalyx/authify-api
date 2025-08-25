#!/bin/bash
# Script de test pour l'API Authify

API_URL="http://localhost:4000/api"
ACCESS_TOKEN=""
REFRESH_TOKEN=""

# Couleurs pour la console
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== TESTS DE L'API AUTHIFY ===${NC}"

# Test 1: Vérification de la santé de l'API
echo -e "${YELLOW}Test 1: Vérification de la santé de l'API${NC}"
curl -s http://localhost:4000/health | jq .

# Test 2: Inscription avec un corps de requête vide (doit échouer)
echo -e "\n${YELLOW}Test 2: Inscription avec un corps de requête vide (doit échouer)${NC}"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d "{}" \
  "${API_URL}/auth/signup" | jq .

# Test 3: Inscription avec des données invalides (doit échouer)
echo -e "\n${YELLOW}Test 3: Inscription avec des données invalides (doit échouer)${NC}"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"invalid-email","password":"short"}' \
  "${API_URL}/auth/signup" | jq .

# Test 4: Inscription avec des données valides
echo -e "\n${YELLOW}Test 4: Inscription avec des données valides${NC}"
SIGNUP_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"Password123!"}' \
  "${API_URL}/auth/signup")

echo "$SIGNUP_RESPONSE" | jq .

# Extraction des tokens si l'inscription réussit
if [[ $(echo "$SIGNUP_RESPONSE" | jq -r '.status') == "success" ]]; then
  ACCESS_TOKEN=$(echo "$SIGNUP_RESPONSE" | jq -r '.accessToken')
  REFRESH_TOKEN=$(echo "$SIGNUP_RESPONSE" | jq -r '.refreshToken')
  echo -e "${GREEN}Tokens extraits avec succès${NC}"
fi

# Test 5: Connexion avec un corps de requête vide (doit échouer)
echo -e "\n${YELLOW}Test 5: Connexion avec un corps de requête vide (doit échouer)${NC}"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d "{}" \
  "${API_URL}/auth/login" | jq .

# Test 6: Connexion avec des données invalides (doit échouer)
echo -e "\n${YELLOW}Test 6: Connexion avec des données invalides (doit échouer)${NC}"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"email":"invalid-email","password":"wrong"}' \
  "${API_URL}/auth/login" | jq .

# Test 7: Connexion avec des données valides
echo -e "\n${YELLOW}Test 7: Connexion avec des données valides${NC}"
LOGIN_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Password123!"}' \
  "${API_URL}/auth/login")

echo "$LOGIN_RESPONSE" | jq .

# Mise à jour des tokens si la connexion réussit
if [[ $(echo "$LOGIN_RESPONSE" | jq -r '.status') == "success" ]]; then
  ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.accessToken')
  REFRESH_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.refreshToken')
  echo -e "${GREEN}Tokens mis à jour avec succès${NC}"
fi

# Test 8: Obtenir le profil sans token (doit échouer)
echo -e "\n${YELLOW}Test 8: Obtenir le profil sans token (doit échouer)${NC}"
curl -s -X GET "${API_URL}/user/profile" | jq .

# Test 9: Obtenir le profil avec token
echo -e "\n${YELLOW}Test 9: Obtenir le profil avec token${NC}"
curl -s -X GET \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  "${API_URL}/user/profile" | jq .

# Test 10: Mettre à jour le profil avec un corps de requête vide (doit échouer)
echo -e "\n${YELLOW}Test 10: Mettre à jour le profil avec un corps de requête vide (doit échouer)${NC}"
curl -s -X PUT \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -d "{}" \
  "${API_URL}/user/profile" | jq .

# Test 11: Mettre à jour le profil avec des données valides
echo -e "\n${YELLOW}Test 11: Mettre à jour le profil avec des données valides${NC}"
curl -s -X PUT \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -d '{"name":"Updated Name"}' \
  "${API_URL}/user/profile" | jq .

# Test 12: Rafraîchir le token avec un corps de requête vide (doit échouer)
echo -e "\n${YELLOW}Test 12: Rafraîchir le token avec un corps de requête vide (doit échouer)${NC}"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d "{}" \
  "${API_URL}/auth/refresh-token" | jq .

# Test 13: Rafraîchir le token avec un token valide
echo -e "\n${YELLOW}Test 13: Rafraîchir le token avec un token valide${NC}"
REFRESH_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\":\"${REFRESH_TOKEN}\"}" \
  "${API_URL}/auth/refresh-token")

echo "$REFRESH_RESPONSE" | jq .

# Mise à jour du token d'accès si le rafraîchissement réussit
if [[ $(echo "$REFRESH_RESPONSE" | jq -r '.status') == "success" ]]; then
  ACCESS_TOKEN=$(echo "$REFRESH_RESPONSE" | jq -r '.accessToken')
  echo -e "${GREEN}Token d'accès mis à jour avec succès${NC}"
fi

# Test 14: Demande de réinitialisation de mot de passe avec un corps de requête vide (doit échouer)
echo -e "\n${YELLOW}Test 14: Demande de réinitialisation de mot de passe avec un corps de requête vide (doit échouer)${NC}"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d "{}" \
  "${API_URL}/auth/forgot-password" | jq .

# Test 15: Demande de réinitialisation de mot de passe avec un email valide
echo -e "\n${YELLOW}Test 15: Demande de réinitialisation de mot de passe avec un email valide${NC}"
FORGOT_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}' \
  "${API_URL}/auth/forgot-password")

echo "$FORGOT_RESPONSE" | jq .

# Extraction du token de réinitialisation si la demande réussit
RESET_TOKEN=""
if [[ $(echo "$FORGOT_RESPONSE" | jq -r '.status') == "success" ]]; then
  RESET_TOKEN=$(echo "$FORGOT_RESPONSE" | jq -r '.data.resetToken')
  echo -e "${GREEN}Token de réinitialisation extrait avec succès${NC}"
fi

# Test 16: Réinitialisation de mot de passe avec un corps de requête vide (doit échouer)
echo -e "\n${YELLOW}Test 16: Réinitialisation de mot de passe avec un corps de requête vide (doit échouer)${NC}"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d "{}" \
  "${API_URL}/auth/reset-password" | jq .

# Test 17: Réinitialisation de mot de passe avec des données valides
echo -e "\n${YELLOW}Test 17: Réinitialisation de mot de passe avec des données valides${NC}"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d "{\"token\":\"${RESET_TOKEN}\",\"password\":\"NewPassword123!\"}" \
  "${API_URL}/auth/reset-password" | jq .

echo -e "\n${BLUE}=== FIN DES TESTS ===${NC}"
