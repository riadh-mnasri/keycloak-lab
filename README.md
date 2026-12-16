# Keycloak Lab

Formation interactive en français et en anglais pour les développeurs qui découvrent Keycloak. Une boutique sert de fil conducteur pour comprendre le SSO, créer un realm et des comptes, distinguer Client ID et Client Secret, puis configurer les rôles et les flux OpenID Connect.

## Commencer

Ouvrez [Keycloak-Lab.html](Keycloak-Lab.html) depuis votre disque dans un navigateur. Ce fichier autonome contient les neuf leçons, leurs quiz corrigés, un simulateur de client et le glossaire. Sélectionnez FR ou EN à tout moment. La progression est conservée lorsque le navigateur autorise le stockage local.

Le simulateur fonctionne hors ligne. Pour pratiquer dans la vraie console, installez Docker et suivez la première leçon. Le conteneur de développement est jetable et ses données disparaissent à son arrêt. Gardez-le actif pendant le parcours. Utilisez uniquement des comptes de test.

## Hébergement

Servez le dossier dist comme racine statique. Aucun build ni serveur applicatif requis. Le fichier vercel.json sélectionne ce dossier pour Vercel. Les sources sont dist/index.html, dist/course.js et dist/app.js. Le prompt de conception est dans [plan.md](plan.md).

## English

Open Keycloak-Lab.html locally and select EN. Follow nine lessons from single sign-on to service accounts. The quizzes and simulator run offline. Docker is needed only for hands-on console exercises. Keep the disposable container running throughout the course. Serve dist directly for web hosting.

---

@copyright Riadh MNASRI
