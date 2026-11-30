# NotifyHub – Firebase Push Notification App

## Overview
A React and Node.js application that uses Firebase Google Authentication and Firebase Cloud Messaging (FCM) to send web push notifications.

## Features
- Google Sign-In using Firebase Authentication
- Protected Dashboard
- Authentication persistence
- User profile (name, email, profile photo)
- FCM token generation
- Foreground notifications
- Background notifications using Service Worker
- Token storage through Express API
- Firebase ID token verification
- Send test notifications
- Notification history

## Tech Stack
- React.js (Vite)
- Node.js
- Express.js
- Firebase Authentication
- Firebase Cloud Messaging (FCM)
- Firebase Admin SDK

## Setup

### Frontend
```bash
cd client
npm install
npm run dev
```

### Backend
```bash
cd server
npm install
npm run dev
```

## Environment Variables
Configure frontend and backend environment variables using the provided `.env.example` files.

## Security
Firebase service account credentials and environment files should not be committed to GitHub.
