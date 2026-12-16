# Keycloak en neuf schémas

[README](../README.md) · [Français](fr.md) · [English](en.md)

La première image montre une étape. La seconde détaille la séquence complète. Les lignes numérotées retracent toute la séquence. Dans le site, sélectionnez un numéro pour figer cette étape ou utilisez **Lire** pour suivre le mouvement. Les échanges sont illustrés, sans requête réelle.

## 1. Une session, deux applications

![Une session, deux applications — étape 1](figures/fr-1.svg)

1. **Catalogue → Keycloak** — Le catalogue redirige Alice vers Keycloak pour vérifier son identité.
2. **Keycloak → Catalogue** — Après connexion, le navigateur rapporte un code au catalogue.
3. **Livraison → Keycloak** — Le portail de livraison redirige à son tour le même navigateur vers Keycloak.
4. **Keycloak → Livraison** — Keycloak retrouve sa session et renvoie un nouveau code au portail sans redemander le mot de passe si la politique le permet.

### Deux connexions, une session SSO

![Deux connexions, une session SSO](figures/fr-sequence-1.svg)

1. **GET /auth** · Le navigateur demande une connexion pour catalogue-web. Il ne possède encore aucune session SSO.
2. **Session SSO** · Alice se connecte chez Keycloak. Le navigateur conserve un cookie de session lié au domaine de Keycloak.
3. **Code A** · Le catalogue reçoit le code A via le navigateur et l’échange contre ses propres jetons.
4. **GET /auth** · Le portail de livraison lance sa propre requête. Le navigateur présente le cookie à Keycloak.
5. **Code B** · Si la session et les règles le permettent, Alice ne ressaisit rien. Le code B est réservé au portail. Les applications ne partagent pas leurs codes.

## 2. Les frontières du realm

![Les frontières du realm — étape 2](figures/fr-2.svg)

1. **Alice → boutique** — Le compte d’Alice appartient au realm boutique. Un compte du même nom dans master serait distinct.
2. **Catalogue → boutique** — Le catalogue utilise la configuration OpenID Connect du realm boutique.
3. **boutique → Catalogue** — Le realm publie son issuer. Le catalogue vérifie cette valeur dans le jeton d’identité.

### Du realm aux clés publiques

![Du realm aux clés publiques](figures/fr-sequence-2.svg)

1. **Discovery** · Le client lit /realms/boutique/.well-known/openid-configuration depuis l’adresse de confiance configurée.
2. **issuer** · En local, l’émetteur attendu est http://localhost:8080/realms/boutique. Le chemin distingue ce realm de master.
3. **Bearer JWT** · Après connexion, le client présente à l’API un jeton d’accès prévu pour elle.
4. **jwks_uri** · L’API obtient les clés publiques depuis le jwks_uri de la découverte de son émetteur de confiance. Elle peut les mettre en cache.
5. **kid · iss · aud** · Le kid aide à sélectionner la clé. L’API vérifie aussi la signature, l’émetteur exact, l’audience et les dates de validité.

## 3. La première connexion

![La première connexion — étape 1](figures/fr-3.svg)

1. **Alice → Keycloak** — Alice saisit son mot de passe sur la page de connexion de Keycloak.
2. **Keycloak → Profil** — Keycloak vérifie ses informations et ouvre une session pour le portail de compte.
3. **Profil → Alice** — Alice consulte son profil personnel. Cette connexion ne lui accorde aucun rôle administrateur.

### Pourquoi un mot de passe temporaire ?

![Pourquoi un mot de passe temporaire ?](figures/fr-sequence-3.svg)

1. **Users › Add user** · Dans boutique, crée le compte alice. Un compte seul ne définit aucun mot de passe local.
2. **Temporary: ON** · Variante de l’exercice : dans Credentials, définis un mot de passe temporaire pour le compte de test.
3. **Login** · Alice présente son mot de passe initial sur la page de connexion de Keycloak.
4. **UPDATE_PASSWORD** · Keycloak demande à Alice de choisir un nouveau mot de passe avant de terminer la connexion.
5. **Nouveau mot de passe** · Le nouveau mot de passe doit respecter les règles du realm. À la prochaine connexion, Alice utilise cette nouvelle valeur.

## 4. Qui est le client ?

![Qui est le client ? — étape 2](figures/fr-4.svg)

1. **Alice → Catalogue** — Alice ouvre le catalogue. Elle est la personne qui souhaite se connecter.
2. **Catalogue → Keycloak** — Le catalogue envoie client_id=catalogue-web dans la requête de connexion.
3. **Keycloak → Catalogue** — Keycloak retrouve la configuration du client et vérifie que l’adresse de retour est autorisée avant de rediriger le navigateur.

### Comment Keycloak choisit le bon client

![Comment Keycloak choisit le bon client](figures/fr-sequence-4.svg)

1. **client_id** · La SPA envoie client_id=catalogue-web avec response_type=code et scope=openid.
2. **boutique** · Keycloak recherche ce Client ID dans le realm indiqué par l’URL. Un nom affiché identique ne suffit pas.
3. **redirect_uri** · Avec la configuration de l’atelier, seule http://localhost:3000/callback est enregistrée. Le chemin /home ne correspond pas.
4. **302 · code** · Après validation et connexion, le navigateur suit la redirection vers le callback enregistré.
5. **state** · La route de retour appartient à la SPA. Elle vérifie que state correspond à la transaction lancée avant de poursuivre.

## 5. Où reste le secret ?

![Où reste le secret ? — étape 2](figures/fr-5.svg)

1. **SPA → Keycloak** — Le navigateur présente le Client ID public et une empreinte PKCE. Aucun secret permanent dans la SPA.
2. **Service → Keycloak** — Séparément, le service confidentiel s’authentifie directement auprès de Keycloak via HTTPS avec son propre secret.
3. **Keycloak → Service** — Keycloak renvoie le jeton au service. Le secret du service ne passe jamais par le navigateur.

### Deux façons de prouver son identité

![Deux façons de prouver son identité](figures/fr-sequence-5.svg)

1. **Client ID + PKCE** · Le client public commence une demande avec son identifiant et une empreinte éphémère. Le Client ID est visible.
2. **code** · Après la connexion d’Alice, le code revient à la SPA via son adresse de retour.
3. **code_verifier** · La SPA prouve qu’elle possède le vérificateur de cette transaction. PKCE ne transforme pas la SPA en client confidentiel.
4. **Coffre de secrets** · Dans un flux indépendant, livraison-service lit sa propre valeur confidentielle dans un coffre côté serveur.
5. **client_secret_basic** · Le service peut utiliser HTTP Basic sur TLS au point d’accès token. La valeur reste absente du navigateur et des journaux.

## 6. Le voyage du code PKCE

![Le voyage du code PKCE — étape 2](figures/fr-6.svg)

1. **SPA → Keycloak** — La SPA conserve un vérificateur aléatoire et envoie son empreinte S256 avec la demande de connexion.
2. **Keycloak → Callback** — Après connexion, Keycloak redirige le navigateur vers /callback avec un code temporaire et le state reçu.
3. **Callback → SPA** — La route de retour appartient à la SPA. Elle vérifie state et transmet le code à la logique de connexion.
4. **SPA → Keycloak** — La SPA échange le code en présentant le vérificateur original au point d’accès token.
5. **Keycloak → SPA** — Keycloak compare les empreintes. Si les contrôles réussissent, il délivre les jetons.

### PKCE, requête par requête

![PKCE, requête par requête](figures/fr-sequence-6.svg)

1. **S256** · La SPA génère un code_verifier aléatoire et calcule code_challenge = BASE64URL(SHA256(ASCII(code_verifier))) sans remplissage.
2. **Redirection** · La SPA conserve le vérificateur et state pour cette tentative, puis lance la navigation vers le point d’autorisation.
3. **GET /auth** · La demande inclut client_id, redirect_uri, response_type=code, scope=openid, state, code_challenge et code_challenge_method=S256.
4. **302 · Location** · Après la connexion, Keycloak renvoie une redirection avec code et state. Aucun jeton d’accès dans cette URL.
5. **/callback** · La SPA compare state à la valeur mémorisée. Si les valeurs diffèrent, elle interrompt le traitement.
6. **POST /token** · Le corps du formulaire contient grant_type=authorization_code, code, client_id, redirect_uri et code_verifier.
7. **200 · JSON** · Keycloak vérifie le code à usage unique et l’empreinte. Une réponse réussie contient notamment access_token et id_token pour cette demande OIDC.

## 7. Trois jetons, trois usages

![Trois jetons, trois usages — étape 2](figures/fr-7.svg)

1. **Keycloak → Catalogue** — Le catalogue vérifie l’ID token reçu pour connaître l’identité de la personne connectée.
2. **Catalogue → API** — Le catalogue joint l’access token à la requête API. L’API vérifie le jeton et les droits.
3. **Catalogue → Keycloak** — Pour renouveler son accès, le client présente le refresh token à Keycloak si celui-ci en a émis un.

### Lire un jeton et le renouveler

![Lire un jeton et le renouveler](figures/fr-sequence-7.svg)

1. **id_token** · Le client valide l’ID token. Exemple : sub identifie Alice chez cet émetteur et aud contient catalogue-web.
2. **access_token** · Le client envoie Authorization: Bearer … à l’API. Exemple fictif : son audience inclut commandes-api.
3. **iss · aud · exp** · L’API vérifie la signature avec une clé de confiance, l’émetteur, son audience et la validité temporelle avant les droits.
4. **refresh_token** · Si un jeton de renouvellement a été délivré, le client peut envoyer grant_type=refresh_token à Keycloak. Ce jeton ne va pas à l’API.
5. **Nouveaux jetons** · Si la session reste valide, le client reçoit un nouvel access token et conserve le nouveau refresh token si Keycloak le remplace.

## 8. Un droit hérité

![Un droit hérité — étape 2](figures/fr-8.svg)

1. **Rôle → Support** — Attribue le rôle commandes-lecture au groupe support.
2. **Support → Alice** — Alice appartient à support. Elle hérite du rôle attribué au groupe.
3. **Rôle → Alice** — Résultat à vérifier dans un nouveau jeton avec les scopes adaptés, puis dans la règle appliquée par l’API.

### Du groupe au contrôle d’accès

![Du groupe au contrôle d’accès](figures/fr-sequence-8.svg)

1. **support** · Dans boutique, Alice rejoint support. Ce groupe possède le rôle de realm commandes-lecture.
2. **Scope + mapper** · Les scopes autorisés et le mapper de rôles déterminent quels rôles effectifs seront inscrits dans le jeton.
3. **realm_access.roles** · Avec le mapper habituel et les scopes adaptés, un nouveau jeton d’accès contient commandes-lecture dans realm_access.roles.
4. **GET /commandes** · Le catalogue présente le jeton à une API configurée pour cette audience. Masquer un bouton ne protège pas la route.
5. **200 · 401 · 403** · Dans cet exemple, un jeton absent ou invalide donne 401. Un jeton valide sans le rôle donne 403. Avec les droits requis, la lecture réussit.

## 9. Un appel sans utilisateur

![Un appel sans utilisateur — étape 3](figures/fr-9.svg)

1. **Service → Keycloak** — Le service s’authentifie auprès du point d’accès token avec grant_type=client_credentials.
2. **Keycloak → Service** — Keycloak délivre un access token représentant le compte de service et ses droits effectifs.
3. **Service → API** — Le service appelle l’API avec ce jeton. L’API contrôle notamment l’audience et le rôle de lecture.

### Le traitement de nuit

![Le traitement de nuit](figures/fr-sequence-9.svg)

1. **POST /token** · livraison-service s’authentifie et envoie grant_type=client_credentials. Aucune redirection du navigateur.
2. **Rôles effectifs** · Keycloak tient compte des rôles du compte de service et des rôles autorisés par les scopes du client.
3. **access_token** · Le sujet du jeton est le compte de service. Par défaut, ce flux ne délivre pas de refresh token dans Keycloak.
4. **GET /commandes** · Le service présente son access token à l’API. Celle-ci valide le jeton et le rôle de lecture.
5. **200 · JSON** · L’API renvoie les commandes autorisées. À expiration du jeton, le service peut refaire une demande Client Credentials.

## Protocoles et formats

## OAuth 2.0

**Qui peut lire mes commandes ?**

OAuth 2.0 encadre l’autorisation. Alice est la propriétaire des ressources, le catalogue est le client, Keycloak le serveur d’autorisation et l’API le serveur de ressources. L’API décide si la demande est permise. OAuth seul ne définit pas la preuve de connexion destinée au client.

### Autoriser une lecture

![Autoriser une lecture](figures/fr-sequence-p0.svg)

1. **commandes.read** · Le catalogue demande une autorisation limitée. Alice passe par Keycloak dans son navigateur.
2. **code** · Après authentification et autorisation, le navigateur rapporte un code à usage unique au catalogue.
3. **code + verifier** · Le client présente le code et son vérificateur PKCE au point d’accès token.
4. **access_token** · Le serveur émet un jeton d’accès. Les permissions accordées peuvent être plus restreintes que celles demandées.
5. **Bearer** · Le catalogue joint le jeton à sa requête HTTPS. L’API vérifie qu’il est valide, lui est destiné et permet la lecture.

Un scope décrit un accès demandé. Un rôle représente une responsabilité attribuée à une identité. Leur correspondance dépend de la configuration. Ici, commandes.read est un exemple de scope à créer. [Source](https://www.rfc-editor.org/rfc/rfc6749)

## OpenID Connect

**Qui vient de se connecter ?**

OpenID Connect (OIDC) ajoute une couche d’identité à OAuth 2.0. Le client demande le scope openid. Keycloak devient le fournisseur OpenID et renvoie un ID token signé qui décrit la connexion. Le couple iss et sub permet de repérer le compte chez cet émetteur.

### Se connecter avec OIDC

![Se connecter avec OIDC](figures/fr-sequence-p1.svg)

1. **Discovery** · La SPA découvre les URL et les clés du fournisseur depuis la configuration du realm de confiance.
2. **scope=openid** · La SPA lance une demande de code avec PKCE. Dans cet exemple elle génère aussi state et nonce.
3. **Login** · Keycloak vérifie Alice ou retrouve sa session SSO.
4. **code + state** · Le code revient via le navigateur. La SPA vérifie state et échange le code avec son vérificateur PKCE.
5. **id_token** · La SPA vérifie la signature, iss, aud, exp et le nonce envoyé. Elle peut ensuite identifier Alice avec iss et sub.

Dans la boutique, l’ID token est destiné au catalogue. Le jeton d’accès est destiné aux ressources autorisées. Utilisez une bibliothèque OIDC pour valider la réponse et gérer la session. [Source](https://openid.net/specs/openid-connect-core-1_0.html)

## SAML 2.0

**Comment connecter un portail d’entreprise ?**

SAML 2.0 est une autre voie de connexion fédérée. Dans cet exemple, le portail est le fournisseur de service (SP) et Keycloak le fournisseur d’identité (IdP). Ils échangent des métadonnées pour connaître leurs identifiants, leurs URL et leurs certificats.

### SSO initié par le portail

![SSO initié par le portail](figures/fr-sequence-p2.svg)

1. **AuthnRequest** · Le SP demande une authentification et redirige le navigateur vers l’IdP.
2. **SSO** · Le navigateur transmet la demande. Keycloak vérifie la session ou authentifie Alice.
3. **SAMLResponse** · Keycloak produit une réponse XML contenant une assertion avec les signatures prévues par la configuration.
4. **POST ACS** · Le navigateur envoie la réponse à l’Assertion Consumer Service, le point de réception du SP.
5. **Session** · Le SP vérifie les signatures requises, l’émetteur, l’audience, la destination, les dates et le lien avec sa demande avant de créer sa session.

Si un logiciel exige une URL ACS et un Entity ID, vérifiez sa documentation SAML. Une assertion XML décrit ici l’identité et les attributs. Ce parcours ne fournit pas automatiquement un jeton OAuth pour appeler une API. [Source](https://www.keycloak.org/docs/latest/server_admin/#_saml_clients)

## PKCE

**Pourquoi ajouter un vérificateur ?**

PKCE lie le code d’autorisation à la tentative qui l’a lancé. Le client crée une valeur aléatoire par tentative, puis en envoie une empreinte. Seul le vérificateur original permet de satisfaire ce contrôle au moment de l’échange.

### PKCE, requête par requête

![PKCE, requête par requête](figures/fr-sequence-p3.svg)

1. **S256** · La SPA génère un code_verifier aléatoire et calcule code_challenge = BASE64URL(SHA256(ASCII(code_verifier))) sans remplissage.
2. **Redirection** · La SPA conserve le vérificateur et state pour cette tentative, puis lance la navigation vers le point d’autorisation.
3. **GET /auth** · La demande inclut client_id, redirect_uri, response_type=code, scope=openid, state, code_challenge et code_challenge_method=S256.
4. **302 · Location** · Après la connexion, Keycloak renvoie une redirection avec code et state. Aucun jeton d’accès dans cette URL.
5. **/callback** · La SPA compare state à la valeur mémorisée. Si les valeurs diffèrent, elle interrompt le traitement.
6. **POST /token** · Le corps du formulaire contient grant_type=authorization_code, code, client_id, redirect_uri et code_verifier.
7. **200 · JSON** · Keycloak vérifie le code à usage unique et l’empreinte. Une réponse réussie contient notamment access_token et id_token pour cette demande OIDC.

PKCE protège l’échange de code. Dans ce parcours, state relie le retour à la demande du navigateur et nonce relie l’ID token à la demande OIDC. Ces trois valeurs ont des fonctions distinctes. [Source](https://www.rfc-editor.org/rfc/rfc7636)

## JWT

**Que contient un jeton signé ?**

JWT est un format de jeton. Dans la forme signée compacte courante, trois segments séparés par des points représentent l’en-tête, les données et la signature. Un ID token OIDC est un JWT. OAuth 2.0 ne fixe pas un format unique pour les jetons d’accès.

### Valider un JWT signé

![Valider un JWT signé](figures/fr-sequence-p4.svg)

1. **JWT** · Le client présente un jeton d’accès signé. Les champs suivants sont des exemples fictifs.
2. **Header · kid** · L’API contrôle que alg est autorisé et utilise kid pour chercher la clé de signature attendue.
3. **JWKS** · Si nécessaire, elle récupère les clés publiques depuis l’adresse de confiance du realm et les met en cache.
4. **Signature** · L’API vérifie la signature sur les deux premiers segments avec la clé publique appropriée pour cette signature asymétrique.
5. **Payload** · Elle vérifie notamment iss, aud et exp. Exemple : aud contient commandes-api et exp indique une échéance en secondes Unix.
6. **200 / 401 / 403** · La décision finale dépend de la validité du jeton et des permissions nécessaires pour la ressource.

Lire un JWT signé ne nécessite aucune clé. Vérifier sa signature exige une clé de confiance et un algorithme autorisé. La signature protège l’intégrité mais ne rend pas les données confidentielles. [Source](https://www.rfc-editor.org/rfc/rfc7519)

## LDAP / AD

**Où vivent les comptes des salariés ?**

LDAP est un protocole d’accès aux annuaires. Active Directory (AD) est un service d’annuaire qui prend notamment en charge LDAP. Avec la fédération des utilisateurs, Keycloak peut consulter cet annuaire pendant que l’application continue de parler OIDC ou SAML.

### Connexion avec un annuaire

![Connexion avec un annuaire](figures/fr-sequence-p5.svg)

1. **OIDC** · Le portail redirige Alice vers Keycloak pour la connexion.
2. **Recherche** · Dans cet exemple, Keycloak recherche le compte dans l’annuaire sur une connexion protégée par TLS.
3. **Attributs** · Le fournisseur associe les attributs de l’annuaire aux champs du profil Keycloak selon les mappers configurés.
4. **Bind** · Dans ce scénario par mot de passe, Keycloak vérifie les identifiants auprès du serveur LDAP.
5. **Code OIDC** · Après validation et éventuelles étapes supplémentaires, Keycloak termine le parcours OIDC. Le portail ne communique jamais directement avec LDAP.

L’annuaire peut rester la source de référence des comptes. L’importation, la synchronisation et les règles de correspondance des groupes dépendent du fournisseur configuré dans User federation. [Source](https://www.keycloak.org/docs/latest/server_admin/#_ldap)

---

@copyright Riadh MNASRI
