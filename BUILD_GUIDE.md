home# ArtLand - APK/AAB Build Guide (Termux)

## Prerequisites

### Termux Setup
```bash
pkg update && pkg upgrade
pkg install nodejs git
npm install -g eas-cli
```

### Expo Account
1. Create account at https://expo.dev
2. Login in Termux:
```bash
eas login
```

## Build Commands

### APK Build (Testing - Direct Install)
```bash
eas build --platform android --profile preview
```
This creates an `.apk` file you can install directly on your phone.

### AAB Build (Play Store Upload)
```bash
eas build --platform android --profile production
```
This creates an `.aab` file for Google Play Store submission.

### Development Build (With Dev Tools)
```bash
eas build --platform android --profile development
```
This creates a debug APK with Expo dev tools built in.

## First Time Setup

Before your first build, run this to link your project with Expo:
```bash
eas init
```

Then when running `eas build`:

1. It will auto-detect `app.json` configuration
2. It will generate a Keystore for signing - select **Yes** to let EAS manage it
3. Build will be queued on Expo's cloud servers (takes 10-20 minutes)
4. Download link will be shown when complete

## After Build

- **APK**: Download and install directly on Android phone
- **AAB**: Upload to Google Play Console

## Important Notes

- First build takes longer (15-20 min), subsequent builds are faster
- Free Expo account gets 30 builds/month
- Build happens on Expo's cloud servers, not on your phone
- Internet connection required during build
- Keep `eas.json` and `app.json` files intact

## Updating Version

Before each new build, update in `app.json`:
- `version`: Display version (e.g., "1.0.1")
- `android.versionCode`: Increment by 1 (e.g., 2, 3, 4...)

## Troubleshooting

### "EAS project not found"
Run: `eas init` to link your project

### Build fails with dependency error
Run: `npx expo install --fix` to fix dependency versions

### Keystore issues
Run: `eas credentials` to manage signing keys
