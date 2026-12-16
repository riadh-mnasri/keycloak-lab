# Keycloak en neuf schémas

[README](../README.md) · [Français](fr.md) · [English](en.md)

Chaque image montre une étape du parcours. Les lignes numérotées retracent toute la séquence. Dans le site, sélectionnez un numéro pour figer cette étape ou utilisez **Lire** pour suivre le mouvement. Les échanges sont illustrés, sans requête réelle.

## 1. Une session, deux applications

![Une session, deux applications — étape 1](figures/fr-1.svg)

1. **Catalogue → Keycloak** — Le catalogue redirige Alice vers Keycloak pour vérifier son identité.
2. **Keycloak → Catalogue** — Après connexion, le navigateur rapporte un code au catalogue.
3. **Livraison → Keycloak** — Le portail de livraison redirige à son tour le même navigateur vers Keycloak.
4. **Keycloak → Livraison** — Keycloak retrouve sa session et renvoie un nouveau code au portail sans redemander le mot de passe si la politique le permet.

## 2. Les frontières du realm

![Les frontières du realm — étape 2](figures/fr-2.svg)

1. **Alice → boutique** — Le compte d’Alice appartient au realm boutique. Un compte du même nom dans master serait distinct.
2. **Catalogue → boutique** — Le catalogue utilise la configuration OpenID Connect du realm boutique.
3. **boutique → Catalogue** — Le realm publie son issuer. Le catalogue vérifie cette valeur dans le jeton d’identité.

## 3. La première connexion

![La première connexion — étape 1](figures/fr-3.svg)

1. **Alice → Keycloak** — Alice saisit son mot de passe sur la page de connexion de Keycloak.
2. **Keycloak → Profil** — Keycloak vérifie ses informations et ouvre une session pour le portail de compte.
3. **Profil → Alice** — Alice consulte son profil personnel. Cette connexion ne lui accorde aucun rôle administrateur.

## 4. Qui est le client ?

![Qui est le client ? — étape 2](figures/fr-4.svg)

1. **Alice → Catalogue** — Alice ouvre le catalogue. Elle est la personne qui souhaite se connecter.
2. **Catalogue → Keycloak** — Le catalogue envoie client_id=catalogue-web dans la requête de connexion.
3. **Keycloak → Catalogue** — Keycloak retrouve la configuration du client et vérifie que l’adresse de retour est autorisée avant de rediriger le navigateur.

## 5. Où reste le secret ?

![Où reste le secret ? — étape 2](figures/fr-5.svg)

1. **SPA → Keycloak** — Le navigateur présente le Client ID public et une empreinte PKCE. Aucun secret permanent dans la SPA.
2. **Service → Keycloak** — Séparément, le service confidentiel s’authentifie directement auprès de Keycloak via HTTPS avec son propre secret.
3. **Keycloak → Service** — Keycloak renvoie le jeton au service. Le secret du service ne passe jamais par le navigateur.

## 6. Le voyage du code PKCE

![Le voyage du code PKCE — étape 2](figures/fr-6.svg)

1. **SPA → Keycloak** — La SPA conserve un vérificateur aléatoire et envoie son empreinte S256 avec la demande de connexion.
2. **Keycloak → Callback** — Après connexion, Keycloak redirige le navigateur vers /callback avec un code temporaire et le state reçu.
3. **Callback → SPA** — La route de retour appartient à la SPA. Elle vérifie state et transmet le code à la logique de connexion.
4. **SPA → Keycloak** — La SPA échange le code en présentant le vérificateur original au point d’accès token.
5. **Keycloak → SPA** — Keycloak compare les empreintes. Si les contrôles réussissent, il délivre les jetons.

## 7. Trois jetons, trois usages

![Trois jetons, trois usages — étape 2](figures/fr-7.svg)

1. **Keycloak → Catalogue** — Le catalogue vérifie l’ID token reçu pour connaître l’identité de la personne connectée.
2. **Catalogue → API** — Le catalogue joint l’access token à la requête API. L’API vérifie le jeton et les droits.
3. **Catalogue → Keycloak** — Pour renouveler son accès, le client présente le refresh token à Keycloak si celui-ci en a émis un.

## 8. Un droit hérité

![Un droit hérité — étape 2](figures/fr-8.svg)

1. **Rôle → Support** — Attribue le rôle commandes-lecture au groupe support.
2. **Support → Alice** — Alice appartient à support. Elle hérite du rôle attribué au groupe.
3. **Rôle → Alice** — Résultat à vérifier dans un nouveau jeton avec les scopes adaptés, puis dans la règle appliquée par l’API.

## 9. Un appel sans utilisateur

![Un appel sans utilisateur — étape 3](figures/fr-9.svg)

1. **Service → Keycloak** — Le service s’authentifie auprès du point d’accès token avec grant_type=client_credentials.
2. **Keycloak → Service** — Keycloak délivre un access token représentant le compte de service et ses droits effectifs.
3. **Service → API** — Le service appelle l’API avec ce jeton. L’API contrôle notamment l’audience et le rôle de lecture.

---

@copyright Riadh MNASRI
