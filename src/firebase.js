import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, doc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBBUFhjdYSPaTc9q5pF0xHxSDF8eB4dwfA",
  authDomain: "spl-season-9.firebaseapp.com",
  projectId: "spl-season-9",
  storageBucket: "spl-season-9.firebasestorage.app",
  messagingSenderId: "265423715591",
  appId: "1:265423715591:web:de53b46b7398d229d819a2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firebase Authentication
export const auth = getAuth(app);

// Firestore Database
export const db = getFirestore(app);

// Admin UID
export const ADMIN_UID =
  "7KsM2yZ0quNMaMdCKnnod7kepIh2";

// Shared Season 9 Auction Document
export const auctionRef = doc(db, "auction", "season9");

export default app;