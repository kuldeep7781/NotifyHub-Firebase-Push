# NotifyHub — Google Auth + Firebase Web Push

A small React/Vite + Express demo for Google sign-in, protected pages, FCM web push (foreground and background), verified Firebase ID tokens, token persistence, and admin-only broadcasts.

## 1. Firebase setup (one-time)

1. Create a Firebase project at https://console.firebase.google.com/.
2. Add a Web App and copy its config values into `client/.env` (copy from `client/.env.example`).
3. Firebase Console → Authentication → Sign-in method → enable **Google**.
4. Authentication → Settings → Authorized domains: add `localhost` and any deployment domain.
5. Firebase Console → Project Settings → Cloud Messaging → Web Push certificates: generate a VAPID key pair. Put the public key into `VITE_FIREBASE_VAPID_KEY` in `client/.env`.
6. Download a Firebase Admin service-account JSON from Project Settings → Service Accounts. Keep it private. In `server/.env`, set `FIREBASE_SERVICE_ACCOUNT_JSON` to the JSON object as a single line (or use `GOOGLE_APPLICATION_CREDENTIALS` pointing to the file, and leave this variable empty). Never commit the service-account JSON.
7. Edit `client/public/firebase-messaging-sw.js`: replace the placeholder Firebase config object with your real Web App config values. This service-worker file is separate from the Vite `.env` file.
8. To send broadcasts, sign in once, copy your Firebase UID from the Dashboard/user profile or Firebase Authentication users list, then put it in `ADMIN_UIDS` in `server/.env`. The endpoint intentionally restricts sending to configured UIDs.

## 2. Install and run

Terminal 1:
```bash
cd server
npm install
cp .env.example .env
# Edit .env and configure the Admin credentials and ADMIN_UIDS
npm run dev
```

Terminal 2:
```bash
cd client
npm install
cp .env.example .env
# Edit .env with Firebase Web App config and VAPID key
npm run dev
```

Open http://localhost:5173. For web push, use localhost or HTTPS (service workers require a secure origin). Browser notification permission must be granted.

## 3. Features

- Google sign-in via Firebase Authentication popup
- Firebase auth-state persistence managed by Firebase SDK
- Protected Dashboard routing
- User name, email and profile photo
- Logout
- Enable notifications / request permission
- FCM token generation and token display/copy
- Save token API using Firebase ID-token verification
- Foreground message toast
- Background notification through service worker
- Notification click opens `/dashboard`
- Admin-only broadcast test form (UID whitelist)
- JSON token storage, deduplication by token, invalid-token cleanup
- Notification send history in backend JSON and local dashboard send history

## API

- `GET /api/health` — health check
- `POST /api/save-token` — requires `Authorization: Bearer <Firebase ID token>`; body `{ "token": "..." }`. UID/email are taken from verified token claims, not trusted from the client.
- `POST /api/send-notification` — requires verified Firebase ID token and UID in `ADMIN_UIDS`; body `{ "title": "...", "body": "...", "target": "all" }`. For a single user, use `{ "title": "...", "body": "...", "target": "user", "uid": "..." }`.
- `GET /api/history` — authenticated history (currently returns stored history).

## Important notes / production hardening

- JSON files are used as a lightweight persistence demo. Replace with MongoDB/Firestore in production.
- The history endpoint is authenticated but does not yet restrict results to admins; add authorization before production use.
- Sending endpoint uses a UID whitelist. Set `ADMIN_UIDS`; otherwise sending is denied. Do not make broadcast functionality available to all authenticated users.
- Tokens are stored in a JSON file. Add encryption/access control and database backups for production.
- Firebase web config is public by design, but Firebase Security Rules and authorized domains must still be configured appropriately.
- The notification icon URL `/notification-icon.png` is optional; add a suitable image at `client/public/notification-icon.png` if desired.
- The service worker uses Firebase compat scripts. It should be kept aligned with your Firebase SDK version if you update dependencies.

## Folder structure

```text
client/
  public/firebase-messaging-sw.js
  src/firebase.js
  src/pages/Login.jsx
  src/pages/Dashboard.jsx
  src/components/ProtectedRoute.jsx
  src/services/api.js
server/
  config/firebaseAdmin.js
  middleware/verifyToken.js
  routes/notification.js
  data/tokens.json
  data/history.json
  server.js
```
