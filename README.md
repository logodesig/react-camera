# React Native Camera App

Une application caméra complète développée avec React Native et Expo, offrant des fonctionnalités de photographie et de vidéographie professionnelles.

## Fonctionnalités

### Principales

- **Capture de photos** - Prenez des photos haute qualité avec un seul tap
- **Enregistrement vidéo** - Enregistrez des vidéos jusqu'à 60 secondes
- **Basculement caméra** - Passez facilement entre caméra avant et arrière
- **Contrôle du flash** - Modes OFF, ON et AUTO
- **Galerie intégrée** - Visualisez vos 20 médias les plus récents
- **Aperçu des médias** - Prévisualisez vos photos et vidéos après capture
- **Sauvegarde automatique** - Tous les médias sont sauvegardés dans la galerie

### Interface Utilisateur

- Design moderne et intuitif
- Indicateur d'enregistrement visuel
- Miniature de galerie en temps réel
- Contrôles tactiles fluides
- Support iOS et Android

## Prérequis

- Node.js (v16 ou supérieur)
- npm ou yarn
- Expo CLI
- Un appareil physique ou émulateur avec caméra

## Installation

1. Clonez le dépôt :
```bash
git clone <votre-repo>
cd react-camera
```

2. Installez les dépendances :
```bash
npm install
```

## Lancement de l'application

### Sur iOS

```bash
npm run ios
```

### Sur Android

```bash
npm run android
```

### Sur le web (fonctionnalités limitées)

```bash
npm run web
```

### Avec Expo Go

```bash
npx expo start
```

Scannez le QR code avec l'application Expo Go sur votre appareil mobile.

## Structure du projet

```
react-camera/
├── App.tsx              # Composant principal de l'application
├── app.json             # Configuration Expo
├── package.json         # Dépendances du projet
├── tsconfig.json        # Configuration TypeScript
└── assets/              # Images et ressources
```

## Dépendances principales

- **expo-camera** - API caméra pour Expo
- **expo-media-library** - Accès à la galerie photos/vidéos
- **expo-image-picker** - Sélection d'images depuis la galerie
- **react-native** - Framework de développement mobile
- **typescript** - Support TypeScript

## Utilisation

### Prendre une photo

1. Assurez-vous que le mode PHOTO est sélectionné (en haut)
2. Appuyez sur le bouton blanc central pour capturer
3. Visualisez votre photo dans l'aperçu

### Enregistrer une vidéo

1. Sélectionnez le mode VIDEO (en haut à droite)
2. Appuyez sur le bouton central pour commencer l'enregistrement
3. Appuyez à nouveau pour arrêter
4. Visualisez votre vidéo dans l'aperçu

### Basculer entre les caméras

Appuyez sur le bouton 🔄 (en bas à droite) pour passer de la caméra arrière à la caméra avant et vice-versa.

### Contrôler le flash

Appuyez sur le bouton ⚡ (en haut à gauche) pour cycler entre :
- OFF - Flash désactivé
- ON - Flash toujours activé
- AUTO - Flash automatique

### Voir la galerie

Appuyez sur la miniature en bas à gauche pour ouvrir la galerie des 20 médias les plus récents.

## Permissions requises

L'application demande les permissions suivantes :
- **Caméra** - Pour prendre des photos et vidéos
- **Galerie photos** - Pour sauvegarder et afficher les médias

Ces permissions sont demandées au premier lancement de l'application.

## Configuration

### Modifier la durée maximale des vidéos

Dans `App.tsx`, ligne 114 :
```typescript
maxDuration: 60, // Durée en secondes
```

### Modifier la qualité des photos

Dans `App.tsx`, ligne 82 :
```typescript
quality: 1, // 0 à 1 (1 = qualité maximale)
```

### Modifier le nombre de médias dans la galerie

Dans `App.tsx`, ligne 50 :
```typescript
first: 20, // Nombre de médias à charger
```

## Compatibilité

- **iOS** : iOS 13.0 et supérieur
- **Android** : Android 5.0 (API 21) et supérieur
- **Expo SDK** : Compatible avec la dernière version

## Troubleshooting

### La caméra ne s'affiche pas
- Vérifiez que les permissions sont accordées
- Redémarrez l'application
- Sur émulateur, assurez-vous que la caméra virtuelle est configurée

### Les photos ne se sauvegardent pas
- Vérifiez les permissions de la galerie
- Vérifiez l'espace de stockage disponible

### L'application plante au lancement
- Nettoyez le cache : `npx expo start -c`
- Réinstallez les dépendances : `rm -rf node_modules && npm install`

## Technologies utilisées

- React Native
- Expo
- TypeScript
- Expo Camera API
- Expo Media Library API

## Licence

MIT

## Auteur

Développé avec React Native et Expo
