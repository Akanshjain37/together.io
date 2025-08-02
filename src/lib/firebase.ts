import { initializeApp } from 'firebase/app';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

// Firebase configuration for together-io project
// Replace these values with the actual ones from Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyD2sjFkdY5xfgEQ7GJrUlU6LM5MWlC3_nU",
  authDomain: "together-io.firebaseapp.com",
  projectId: "together-io",
  storageBucket: "together-io.firebasestorage.app",
  messagingSenderId: "436930905298",
  appId: "1:436930905298:web:670e365c2d3327a6c2590b"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Functions
export const functions = getFunctions(app);

// Connect to emulator in development
if (import.meta.env.DEV) {
  connectFunctionsEmulator(functions, 'localhost', 5001);
}

export default app; 