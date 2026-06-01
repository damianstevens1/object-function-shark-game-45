# Mac Handoff Notes

This is the source package for the Object Function Shark Game.

## On the Mac

1. Unzip this folder.
2. Open Terminal in the unzipped folder.
3. Run: npm install
4. Run: npm run build
5. For iOS/App Store work, add Capacitor next:
   npm install @capacitor/core @capacitor/cli @capacitor/ios
   npx cap init "Object Function Shark Game" "com.yourname.objectfunctionshark"
   npx cap add ios
   npx cap sync ios
   npx cap open ios

## Important

- .env is intentionally not included.
- Netlify ZIPs are for web preview only. This source ZIP is what you want on the Mac.
- For App Store paid unlocks, use Apple In-App Purchase on the Mac/Xcode side.
