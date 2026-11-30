# NotifyHub – Firebase Push Notification App

NotifyHub is a web application built using React, Node.js, Express, Firebase Authentication, Firebase Cloud Messaging (FCM), and MongoDB. Users can sign in using Google, register their browser/device for push notifications, and send notifications to all saved devices.

## Features

- Google Sign-In using Firebase Authentication
- Protected dashboard
- Browser notification permission handling
- Firebase Cloud Messaging (FCM) token generation
- Store users and device tokens in MongoDB
- Send notifications to all registered devices
- Individual user targeting (backend supported)
- Foreground notifications
- Background/system notifications
- Notification click navigation to dashboard
- MongoDB notification history
- Invalid FCM token cleanup
- Express REST API
- Firebase Admin SDK integration

## Tech Stack

**Frontend**
- React.js
- Vite
- Firebase Authentication
- Firebase Cloud Messaging

**Backend**
- Node.js
- Express.js
- Firebase Admin SDK
- MongoDB
- Mongoose

## Project Structure

```text
NotifyHub/
├── client/
│   ├── public/
│   │   └── firebase-messaging-sw.js
│   ├── src/
│   └── .env
├── server/
│   ├── config/
│   │   ├── db.js
│   │   └── firebaseAdmin.js
│   ├── middleware/
│   │   └── verifyToken.js
│   ├── models/
│   │   ├── User.js
│   │   └── Notification.js
│   ├── routes/
│   │   └── notification.js
│   ├── .env
│   └── server.js
└── README.md
```

## Prerequisites

- Node.js and npm
- MongoDB installed locally
- Firebase project
- Firebase Authentication configured with Google
- Firebase Cloud Messaging enabled

## Setup

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd NotifyHub
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server directory:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/notifyhub
```

Configure Firebase Admin credentials in `config/firebaseAdmin.js` according to your Firebase service account setup.

Start the backend:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### 3. Frontend Setup

```bash
cd client
npm install
```

Create a `.env` file in the client directory and configure Firebase credentials:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_VAPID_KEY=
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## How It Works

1. User signs in using Google Authentication.
2. Firebase Authentication verifies the user.
3. The application requests browser notification permission.
4. FCM generates a browser registration token.
5. The token is sent to the Express backend.
6. Backend verifies the Firebase ID token.
7. MongoDB stores the user and FCM token.
8. Authenticated users can send push notifications.
9. Firebase Cloud Messaging delivers notifications.
10. Notification history is stored in MongoDB.
11. Invalid FCM tokens are removed from MongoDB.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/save-token` | Save/update FCM token |
| POST | `/api/send-notification` | Send notifications |
| GET | `/api/history` | Retrieve notification history |

All notification endpoints require Firebase ID-token authentication.

## Database

MongoDB database:

```text
notifyhub
```

Collections:

- `users` – User information and FCM tokens
- `notifications` – Notification sending history

## Security

- Firebase Authentication
- Firebase ID-token verification
- Protected backend routes
- Credentials stored in environment files
- Invalid token cleanup

## Future Improvements

- Notification pagination
- Rate limiting
- Admin/user permissions
- Notification delivery analytics
- Scheduled notifications
- Deployment

## Author

Developed as a full-stack Firebase Push Notification application using React, Express, Firebase and MongoDB.
