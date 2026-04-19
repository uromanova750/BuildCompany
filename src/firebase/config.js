import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const bucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET
if (typeof bucket === 'string' && bucket.trim().length > 0) {
  firebaseConfig.storageBucket = bucket.trim()
}

function configIsComplete() {
  const required = [
    firebaseConfig.apiKey,
    firebaseConfig.authDomain,
    firebaseConfig.projectId,
    firebaseConfig.messagingSenderId,
    firebaseConfig.appId,
  ]
  return required.every((v) => typeof v === 'string' && v.trim().length > 0)
}

let app = null

if (configIsComplete()) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
} else if (import.meta.env.DEV) {
  console.warn(
    '[Firebase] Заповніть VITE_FIREBASE_* у .env у корені проєкту (див. config/env.example). Storage не використовується.',
  )
}

/** @type {import('firebase/auth').Auth | null} */
export const auth = app ? getAuth(app) : null

/** @type {import('firebase/firestore').Firestore | null} */
export const db = app ? getFirestore(app) : null

export const isFirebaseConfigured = Boolean(app)
