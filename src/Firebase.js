import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDbz7WU5zHBTm6Op8RQUb18gfzAsz_JDMs",
  authDomain: "swit-app-c0e79.firebaseapp.com",
  projectId: "swit-app-c0e79",
  storageBucket: "swit-app-c0e79.firebasestorage.app",
  messagingSenderId: "990181801581",
  appId: "1:990181801581:web:02154d2e619d277b440964",
  measurementId: "G-EHBZPXYHCL"
};

const app = initializeApp(firebaseConfig);

// 🔥 services
export const db = getFirestore(app);
export const auth = getAuth(app);