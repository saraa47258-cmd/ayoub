import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";
import { getStorage, FirebaseStorage } from "firebase/storage";

// إعداد مشروع sinaw-6ff49
const firebaseConfig = {
  apiKey: "AIzaSyAh2tqvOFjOLVmQF_76MbZKU1yQMgTfDSU",
  authDomain: "sinaw-6ff49.firebaseapp.com",
  projectId: "sinaw-6ff49",
  storageBucket: "sinaw-6ff49.firebasestorage.app",
  messagingSenderId: "4783366563",
  appId: "1:4783366563:web:ba09131b38701a96e6fa16",
};

const app: FirebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);
const storage: FirebaseStorage = getStorage(app);

export { app, auth, db, storage };
