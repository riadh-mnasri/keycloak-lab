# Keycloak Lab

[Français](#français) · [English](#english) · [Site autonome / Offline site](Keycloak-Lab.html)

## Français

**Comment Alice peut-elle accéder à deux applications avec une seule connexion, tandis qu’un service traite les commandes sans son mot de passe ?** Keycloak Lab suit une boutique en ligne pour expliquer ces deux situations aux développeurs qui découvrent la gestion des identités.

### Suivre une connexion en images

![Le catalogue redirige Alice vers Keycloak](docs/figures/fr-1.svg)

Le catalogue lance la connexion. Quand Alice ouvre ensuite le portail de livraison, Keycloak peut retrouver sa session. Chaque application reçoit son propre code.

[Explorer les neuf leçons et leurs séquences détaillées](docs/fr.md) · Dans chaque leçon du site, utilisez **Pause** ou sélectionnez un numéro pour examiner un échange. **Lire** reprend la séquence. Si votre appareil demande moins de mouvements, les schémas démarrent à l’arrêt.

### Protocoles et installation mobile

Ouvrez **Protocoles** pour comparer OAuth 2.0, OpenID Connect et SAML 2.0, puis explorer PKCE, JWT et LDAP. Chaque leçon propose aussi une séquence détaillée. Touchez un numéro pour voir les acteurs, les paramètres et le résultat attendu. [Lire le guide des protocoles](docs/fr.md#protocoles-et-formats).

Sur le site HTTPS, utilisez **Partager** puis **Sur l’écran d’accueil** dans Safari sur iPhone, ou **Ajouter à l’écran d’accueil** puis **Installer** dans Chrome sur Android. Lancez une première fois en ligne. Les leçons et simulations sont prévues pour fonctionner hors ligne. La console Keycloak et les liens externes nécessitent leur propre connexion. Le fichier HTML local ne permet pas l’installation web.

### Démarrer en local

1. Téléchargez [Keycloak-Lab.html](Keycloak-Lab.html) avec le bouton de téléchargement de GitHub, puis ouvrez le fichier dans votre navigateur. Vous pouvez aussi l’ouvrir depuis un clone du dépôt.
2. Choisissez **FR** ou **EN**. Vous pouvez changer de langue en cours de leçon.
3. Dans **Parcours**, répondez au quiz. Une bonne réponse valide la leçon. Une erreur affiche une explication et vous permet de réessayer.
4. Ouvrez **Simulateur** pour configurer les deux applications fictives, puis **Glossaire** pour retrouver une notion et la leçon correspondante.

Les leçons, les quiz et le simulateur fonctionnent hors ligne. Le navigateur conserve la langue, la leçon et les validations si le stockage local est autorisé. La progression reste propre au navigateur et à l’adresse utilisée. Elle ne se synchronise pas entre le fichier local et le site hébergé.

### Les neuf leçons

| Leçon | Ce que vous apprenez à faire |
| --- | --- |
| 1. Keycloak et SSO | Expliquer qui vérifie le mot de passe et lancer la console avec Docker. |
| 2. Realm | Isoler la boutique dans `boutique` et reconnaître son émetteur OIDC. |
| 3. Utilisateurs | Créer Alice et vérifier sa connexion au portail de compte. |
| 4. Client et Client ID | Enregistrer `catalogue-web` et distinguer l’application de son utilisateur. |
| 5. Client Secret | Choisir entre client public et confidentiel et repérer le secret côté serveur. |
| 6. Redirections et PKCE | Distinguer une URI de retour d’une origine web et configurer S256. |
| 7. Jetons | Comparer les usages des jetons d’identité, d’accès et de renouvellement. |
| 8. Rôles et groupes | Attribuer un rôle au groupe `support` et vérifier les droits hérités par Alice. |
| 9. Comptes de service | Attribuer puis retirer un droit à `livraison-service` indépendamment d’Alice. |

### Exercice guidé dans le simulateur

Essayez d’abord de configurer le catalogue comme un service. Cliquez sur **Vérifier**, lisez l’explication, puis corrigez votre choix.

| Application | Client authentication | Flux | Pourquoi |
| --- | --- | --- | --- |
| `catalogue-web` | Off | Authorization Code + PKCE | Le code exécuté dans le navigateur ne peut pas protéger un secret permanent. |
| `livraison-service` | On | Client Credentials | Le serveur s’authentifie en son propre nom, sans session d’Alice. |

Le simulateur vérifie ces choix localement. Il ne contacte aucun serveur et ne demande aucun secret.

### Atelier avec un vrai serveur Keycloak

Installez Docker et libérez le port 8080. Exécutez la commande de la première leçon, issue du [guide Docker de Keycloak](https://www.keycloak.org/getting-started/getting-started-docker).

```sh
docker run --rm -p 127.0.0.1:8080:8080 \
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \
  -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin \
  quay.io/keycloak/keycloak:26.8.3 start-dev
```

Ouvrez la [console locale](http://localhost:8080/admin/) avec les identifiants de démonstration `admin` / `admin`. Réservez-les à cet atelier local. Gardez le terminal ouvert pendant les neuf leçons.

- Après la leçon 2, ouvrez le [document de découverte OIDC](http://localhost:8080/realms/boutique/.well-known/openid-configuration). Vérifiez que `issuer` se termine par `/realms/boutique`.
- Après la leçon 3, connectez Alice à [son compte](http://localhost:8080/realms/boutique/account/) dans une fenêtre privée pour conserver votre session administrateur séparée.
- À la fin de l’atelier, utilisez **Ctrl+C**. L’option `--rm` supprime le conteneur et les données de cet exercice à son arrêt.

### Périmètre et dépannage

Le parcours couvre les fondamentaux et la configuration dans la console. L’adresse `http://localhost:3000/callback` illustre une future application. Le dépôt ne contient ni boutique exécutable ni API métier. Pour tester une connexion complète, l’échange de code PKCE et les réponses HTTP 401/403, il faut ajouter ces composants.

| Symptôme | Vérification |
| --- | --- |
| La console ne répond pas | Vérifiez le démarrage du conteneur et la disponibilité du port 8080. |
| Alice ou le client est introuvable | Sélectionnez le realm `boutique` dans la console. |
| La progression disparaît | Utilisez la même adresse et le même profil de navigateur, avec stockage local autorisé. |

### Pour aller plus loin

Ces travaux pratiques restent à développer. Chaque étape propose un résultat observable pour valider la compétence.

| Prochaine étape | Critère de réussite |
| --- | --- |
| Brancher une application OIDC | Alice revient sur le catalogue après connexion et le client échange le code avec PKCE. |
| Protéger une API de commandes | Sans jeton, la requête reçoit 401. Avec un jeton valide sans le rôle requis, elle reçoit 403. Avec le rôle, elle reçoit 200. |
| Tester le SSO et la déconnexion | Alice ouvre une deuxième application sans ressaisir son mot de passe, puis vérifie la fin de session dans les deux applications. |
| Ajouter un second facteur | Alice enregistre une application OTP et confirme une nouvelle connexion avec un code temporaire. |
| Préparer la production | Sur un environnement de test, vérifier HTTPS, la rotation des secrets et la restauration des données après redémarrage. |

Pour poursuivre, consultez le [guide d’administration Keycloak](https://www.keycloak.org/docs/latest/server_admin/).

## English

**How can Alice sign in once across two applications while a delivery job runs without her password?** This introductory course uses an online shop to teach identity and access management to developers.

### Follow a sign-in

![The catalogue redirects Alice to Keycloak](docs/figures/en-1.svg)

The catalogue starts sign-in. When Alice visits the delivery portal, Keycloak can reuse her session. Each application receives its own code.

[Explore the illustrated lessons and detailed sequences](docs/en.md). Use **Pause** or pick a step number in any lesson to inspect an exchange. **Play** resumes the sequence. Reduced motion preferences disable autoplay.

### Protocols and mobile installation

Open **Protocols** to compare OAuth 2.0, OpenID Connect and SAML 2.0, then explore PKCE, JWT and LDAP. Select a step in each lesson’s detailed sequence to inspect the actors and parameters. [Read the protocol guide](docs/en.md#protocols-and-formats).

On HTTPS, use **Share** and **Add to Home Screen** in Safari on iPhone, or **Add to Home screen** and **Install** in Chrome on Android. Launch online once. The cache covers lessons and simulations. External links and the Keycloak console require connectivity. The standalone HTML file cannot be installed as a web app.

### Getting started

Download [Keycloak-Lab.html](Keycloak-Lab.html), open it in your browser and select **EN**. Follow **Course**, answer each quiz and retry after reading the feedback. **Glossary** links concepts back to lessons. Switching languages keeps your place. Progress is stored locally when allowed and does not sync across browsers or origins.

The nine lessons cover SSO, realms, users, client registration, client secrets, redirects and PKCE, tokens, group-based roles and service accounts. All lessons and quizzes work offline.

In **Simulator**, select `catalogue-web`, turn client authentication off and choose Authorization Code with PKCE. For `livraison-service`, turn client authentication on and select Client Credentials. Use **Check** to see why each choice works. No secrets or network requests are needed.

### Hands-on lab

Run the Docker command above and open the [local admin console](http://localhost:8080/admin/) with the disposable credentials `admin` / `admin`. Use these only for local development. Keep the container running throughout the course. Create the `boutique` realm, check its [OIDC issuer](http://localhost:8080/realms/boutique/.well-known/openid-configuration) and sign in as Alice in a private window. **Ctrl+C** stops the container and discards the lab data.

The course teaches console configuration. The sample callback on port 3000 is illustrative. A working storefront and a protected business API are outside the current lab, so a full PKCE exchange and API authorization tests require separate applications.

### Suggested next labs

These extensions are still to be built. Complete a browser login with PKCE, verify 401, 403 and 200 responses from a protected API, test SSO and logout across two clients, enrol an OTP factor, then rehearse HTTPS configuration, secret rotation and data recovery in a test environment.

## Hébergement et sources / Hosting and source

Le dossier [dist](dist) se publie tel quel, sans compilation. Vercel utilise [vercel.json](vercel.json) pour sélectionner ce dossier. Serve [dist](dist) as the static web root. No build step or application server is required.

| Fichier / File | Contenu / Contents |
| --- | --- |
| [dist/index.html](dist/index.html) | Interface et styles / Layout and styles |
| [dist/course.js](dist/course.js) | Leçons, exercices et quiz / Lessons, exercises and quizzes |
| [dist/details.js](dist/details.js) | Protocoles et séquences / Protocols and sequences |
| [dist/sw.js](dist/sw.js) | Cache généré par le script d’export / Generated offline cache |
| [dist/diagrams.js](dist/diagrams.js) | Scénarios et illustrations SVG / Animated SVG walkthroughs |
| [scripts/export.mjs](scripts/export.mjs) | Régénérer les guides, les SVG et le fichier autonome avec `node scripts/export.mjs` / Rebuild guides, diagrams and offline HTML |
| [dist/app.js](dist/app.js) | Navigation, progression et simulateur / Navigation, progress and simulator |
| [Keycloak-Lab.html](Keycloak-Lab.html) | Copie autonome avec scripts intégrés / Standalone copy with embedded scripts |
| [plan.md](plan.md) | Prompt de conception / Design prompt |

---

@copyright Riadh MNASRI
