import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAlrZyT5RG4R9f3UG4w5MM9hAPAKcnEyhI",
  authDomain: "playnexa-30690.firebaseapp.com",
  databaseURL: "https://playnexa-30690-default-rtdb.firebaseio.com",
  projectId: "playnexa-30690",
  storageBucket: "playnexa-30690.firebasestorage.app",
  messagingSenderId: "35326816968",
  appId: "1:35326816968:web:34ec1ead2ee994ab3bebfd"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export default app;
