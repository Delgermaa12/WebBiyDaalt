import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyDebkJ2kfD1LORRs6GImw1TvhlUxWBErL0',
  authDomain: 'chat-system-9a3ca.firebaseapp.com',
  projectId: 'chat-system-9a3ca',
  storageBucket: 'chat-system-9a3ca.firebasestorage.app',
  messagingSenderId: '422420356682',
  appId: '1:422420356682:web:63a3861a6d4d6c07cdd0b3',
  measurementId: 'G-2H8DJE17BF',
};

// Firebase app initialize
const app = initializeApp(firebaseConfig);

// Export for outside use
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
