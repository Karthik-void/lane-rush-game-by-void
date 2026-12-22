// ============================================================
// LANE RUSH — Online Firebase Configuration (Optional)
// ============================================================
// The game works 100% locally right out of the box!
// To make it live online for EVERYONE with owner-only control:
//   1. Create a free Firebase project at https://console.firebase.google.com
//   2. Enable Authentication -> Sign-in method -> Anonymous + Google
//   3. Create a Cloud Firestore database
//   4. Copy your Web App config below and set `enabled: true`
//   5. Sign in once in the Owner panel to copy your UID, then paste it into
//      both `ownerUid` below AND `firestore.rules` (REPLACE_WITH_OWNER_UID).
//   6. Deploy with:  firebase deploy
// ============================================================

window.LANE_RUSH_FIREBASE = {
  enabled: false,
  ownerUid: 'REPLACE_WITH_OWNER_UID',
  config: {
    apiKey: 'YOUR_API_KEY',
    authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
    projectId: 'YOUR_PROJECT_ID',
    storageBucket: 'YOUR_PROJECT_ID.firebasestorage.app',
    messagingSenderId: 'YOUR_SENDER_ID',
    appId: 'YOUR_APP_ID',
  },
};
