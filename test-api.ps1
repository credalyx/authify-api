# Script PowerShell de test pour l'API Authify

$API_URL = "http://localhost:4000/api"
$ACCESS_TOKEN = ""
$REFRESH_TOKEN = ""

Write-Host "=== TESTS DE L'API AUTHIFY ===" -ForegroundColor Blue

# Test 1: Vérification de la santé de l'API
Write-Host "Test 1: Vérification de la santé de l'API" -ForegroundColor Yellow
$healthResponse = Invoke-RestMethod -Uri "http://localhost:4000/health" -Method Get
$healthResponse | ConvertTo-Json

# Test 2: Inscription avec un corps de requête vide (doit échouer)
Write-Host "`nTest 2: Inscription avec un corps de requête vide (doit échouer)" -ForegroundColor Yellow
try {
    $emptySignupResponse = Invoke-RestMethod -Uri "$API_URL/auth/signup" -Method Post -ContentType "application/json" -Body "{}" -ErrorAction Stop
    $emptySignupResponse | ConvertTo-Json
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 3: Inscription avec des données invalides (doit échouer)
Write-Host "`nTest 3: Inscription avec des données invalides (doit échouer)" -ForegroundColor Yellow
try {
    $invalidSignupResponse = Invoke-RestMethod -Uri "$API_URL/auth/signup" -Method Post -ContentType "application/json" -Body '{"name":"Test","email":"invalid-email","password":"short"}' -ErrorAction Stop
    $invalidSignupResponse | ConvertTo-Json
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 4: Inscription avec des données valides
Write-Host "`nTest 4: Inscription avec des données valides" -ForegroundColor Yellow
try {
    $signupResponse = Invoke-RestMethod -Uri "$API_URL/auth/signup" -Method Post -ContentType "application/json" -Body '{"name":"Test User","email":"test@example.com","password":"Password123!"}' -ErrorAction Stop
    $signupResponse | ConvertTo-Json
    
    if ($signupResponse.status -eq "success") {
        $ACCESS_TOKEN = $signupResponse.accessToken
        $REFRESH_TOKEN = $signupResponse.refreshToken
        Write-Host "Tokens extraits avec succès" -ForegroundColor Green
    }
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 5: Connexion avec un corps de requête vide (doit échouer)
Write-Host "`nTest 5: Connexion avec un corps de requête vide (doit échouer)" -ForegroundColor Yellow
try {
    $emptyLoginResponse = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method Post -ContentType "application/json" -Body "{}" -ErrorAction Stop
    $emptyLoginResponse | ConvertTo-Json
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 6: Connexion avec des données invalides (doit échouer)
Write-Host "`nTest 6: Connexion avec des données invalides (doit échouer)" -ForegroundColor Yellow
try {
    $invalidLoginResponse = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method Post -ContentType "application/json" -Body '{"email":"invalid-email","password":"wrong"}' -ErrorAction Stop
    $invalidLoginResponse | ConvertTo-Json
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 7: Connexion avec des données valides
Write-Host "`nTest 7: Connexion avec des données valides" -ForegroundColor Yellow
try {
    $loginResponse = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method Post -ContentType "application/json" -Body '{"email":"test@example.com","password":"Password123!"}' -ErrorAction Stop
    $loginResponse | ConvertTo-Json
    
    if ($loginResponse.status -eq "success") {
        $ACCESS_TOKEN = $loginResponse.accessToken
        $REFRESH_TOKEN = $loginResponse.refreshToken
        Write-Host "Tokens mis à jour avec succès" -ForegroundColor Green
    }
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 8: Obtenir le profil sans token (doit échouer)
Write-Host "`nTest 8: Obtenir le profil sans token (doit échouer)" -ForegroundColor Yellow
try {
    $noTokenProfileResponse = Invoke-RestMethod -Uri "$API_URL/user/profile" -Method Get -ErrorAction Stop
    $noTokenProfileResponse | ConvertTo-Json
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 9: Obtenir le profil avec token
Write-Host "`nTest 9: Obtenir le profil avec token" -ForegroundColor Yellow
try {
    $profileResponse = Invoke-RestMethod -Uri "$API_URL/user/profile" -Method Get -Headers @{"Authorization" = "Bearer $ACCESS_TOKEN"} -ErrorAction Stop
    $profileResponse | ConvertTo-Json
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 10: Mettre à jour le profil avec un corps de requête vide (doit échouer)
Write-Host "`nTest 10: Mettre à jour le profil avec un corps de requête vide (doit échouer)" -ForegroundColor Yellow
try {
    $emptyUpdateResponse = Invoke-RestMethod -Uri "$API_URL/user/profile" -Method Put -ContentType "application/json" -Headers @{"Authorization" = "Bearer $ACCESS_TOKEN"} -Body "{}" -ErrorAction Stop
    $emptyUpdateResponse | ConvertTo-Json
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 11: Mettre à jour le profil avec des données valides
Write-Host "`nTest 11: Mettre à jour le profil avec des données valides" -ForegroundColor Yellow
try {
    $updateResponse = Invoke-RestMethod -Uri "$API_URL/user/profile" -Method Put -ContentType "application/json" -Headers @{"Authorization" = "Bearer $ACCESS_TOKEN"} -Body '{"name":"Updated Name"}' -ErrorAction Stop
    $updateResponse | ConvertTo-Json
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 12: Rafraîchir le token avec un corps de requête vide (doit échouer)
Write-Host "`nTest 12: Rafraîchir le token avec un corps de requête vide (doit échouer)" -ForegroundColor Yellow
try {
    $emptyRefreshResponse = Invoke-RestMethod -Uri "$API_URL/auth/refresh-token" -Method Post -ContentType "application/json" -Body "{}" -ErrorAction Stop
    $emptyRefreshResponse | ConvertTo-Json
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 13: Rafraîchir le token avec un token valide
Write-Host "`nTest 13: Rafraîchir le token avec un token valide" -ForegroundColor Yellow
try {
    $refreshBody = @{
        refreshToken = $REFRESH_TOKEN
    } | ConvertTo-Json
    $refreshResponse = Invoke-RestMethod -Uri "$API_URL/auth/refresh-token" -Method Post -ContentType "application/json" -Body $refreshBody -ErrorAction Stop
    $refreshResponse | ConvertTo-Json
    
    if ($refreshResponse.status -eq "success") {
        $ACCESS_TOKEN = $refreshResponse.accessToken
        Write-Host "Token d'accès mis à jour avec succès" -ForegroundColor Green
    }
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 14: Demande de réinitialisation de mot de passe avec un corps de requête vide (doit échouer)
Write-Host "`nTest 14: Demande de réinitialisation de mot de passe avec un corps de requête vide (doit échouer)" -ForegroundColor Yellow
try {
    $emptyForgotResponse = Invoke-RestMethod -Uri "$API_URL/auth/forgot-password" -Method Post -ContentType "application/json" -Body "{}" -ErrorAction Stop
    $emptyForgotResponse | ConvertTo-Json
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 15: Demande de réinitialisation de mot de passe avec un email valide
Write-Host "`nTest 15: Demande de réinitialisation de mot de passe avec un email valide" -ForegroundColor Yellow
try {
    $forgotResponse = Invoke-RestMethod -Uri "$API_URL/auth/forgot-password" -Method Post -ContentType "application/json" -Body '{"email":"test@example.com"}' -ErrorAction Stop
    $forgotResponse | ConvertTo-Json
    
    $RESET_TOKEN = ""
    if ($forgotResponse.status -eq "success") {
        $RESET_TOKEN = $forgotResponse.data.resetToken
        Write-Host "Token de réinitialisation extrait avec succès" -ForegroundColor Green
    }
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 16: Réinitialisation de mot de passe avec un corps de requête vide (doit échouer)
Write-Host "`nTest 16: Réinitialisation de mot de passe avec un corps de requête vide (doit échouer)" -ForegroundColor Yellow
try {
    $emptyResetResponse = Invoke-RestMethod -Uri "$API_URL/auth/reset-password" -Method Post -ContentType "application/json" -Body "{}" -ErrorAction Stop
    $emptyResetResponse | ConvertTo-Json
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

# Test 17: Réinitialisation de mot de passe avec des données valides
Write-Host "`nTest 17: Réinitialisation de mot de passe avec des données valides" -ForegroundColor Yellow
try {
    $resetBody = @{
        token = $RESET_TOKEN
        password = "NewPassword123!"
    } | ConvertTo-Json
    $resetResponse = Invoke-RestMethod -Uri "$API_URL/auth/reset-password" -Method Post -ContentType "application/json" -Body $resetBody -ErrorAction Stop
    $resetResponse | ConvertTo-Json
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}

Write-Host "`n=== FIN DES TESTS ===" -ForegroundColor Blue
