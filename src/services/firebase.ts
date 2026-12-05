import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "useful-function-rskkt",
  appId: "1:408343510246:web:5612420fbf0da0f25b8f27",
  apiKey: "AIzaSyAIACNpqDWXxcpSHN78bmIzpZ_Vj71afQo",
  authDomain: "useful-function-rskkt.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-remixtrending-47317936-3481-4a99-8dc1-50719e1dfeb1",
  storageBucket: "useful-function-rskkt.firebasestorage.app",
  messagingSenderId: "408343510246",
};

export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(
  app,
  firebaseConfig.firestoreDatabaseId || undefined
);
