import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyAP6Y7D5rfY5XOOG071KuTSu_onTg_ekgY",
  authDomain: "nestmate-64109.firebaseapp.com",
  projectId: "nestmate-64109",
  storageBucket: "nestmate-64109.firebasestorage.app",
  messagingSenderId: "1036881767477",
  appId: "1:1036881767477:web:5dc2907f2bf0053832957c"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)