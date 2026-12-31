import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCDAUsjEIT0AKmM7dvD6Q-eKtz0vQm-qnQ",
  authDomain: "workshop-feedback-certificate.firebaseapp.com",
  projectId: "workshop-feedback-certificate",
  storageBucket: "workshop-feedback-certificate.firebasestorage.app",
  messagingSenderId: "978849085513",
  appId: "1:978849085513:web:cf2a1a5db43d626c4b6798"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);