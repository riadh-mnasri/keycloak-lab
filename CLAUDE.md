# Keycloak Lab

## Expérience mobile obligatoire

Chaque fonctionnalité doit rester lisible, utilisable au toucher et installable sur iPhone dans Safari et sur Android dans Chrome. Appliquer cette exigence aux versions française et anglaise, dans le navigateur et depuis l’écran d’accueil.

- Vérifier les écrans de 320, 375, 390 et 430 pixels CSS de large, en portrait et paysage. Éviter les débordements horizontaux et les textes tronqués. Conserver le zoom, les zones sûres et une taille de texte courant de 16 px minimum.
- Prévoir des cibles tactiles d’au moins 44 × 44 pixels CSS, un focus visible, des légendes lisibles et des commandes accessibles sans survol. Respecter la préférence de réduction des animations.
- Préserver le manifeste, les icônes iOS et Android, le mode autonome et le fonctionnement hors ligne après chargement initial sur HTTPS. Mettre à jour le cache avec les ressources.
- Tester la navigation, le changement de langue, les schémas, les quiz, la persistance, l’installation et la réouverture hors ligne. Distinguer tests automatisés, émulation et essais sur appareils physiques. Signaler les contrôles impossibles.
- Après modification des sources, lancer `node scripts/export.mjs` et vérifier la version autonome ainsi que les guides générés. Le fichier HTML local ne remplace pas le test d’installation depuis HTTPS.
