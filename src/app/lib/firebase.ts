// lib/firebase.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Replace these with your actual Firebase project config values
const firebaseConfig = {
  apiKey: "AIzaSyDVVon0KWL58yr1IXa8nkeHhfBUjEF09VQ",
  authDomain: "blog-platnext.firebaseapp.com",
  projectId: "blog-platnext",
  storageBucket: "blog-platnext.firebasestorage.app",
  messagingSenderId: "254019441117",
  appId: "1:254019441117:web:f9dbdb9b7a3dd1f4276634",
  measurementId: "G-YNSHZHL1YJ",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
