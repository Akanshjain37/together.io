import { initializeApp } from 'firebase/app';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

// Firebase configuration for together-io project
const firebaseConfig = {
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "together-io",
  // Only include what's needed for Cloud Functions
  // The Firebase CLI handles authentication
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Functions with explicit region
export const functions = getFunctions(app, 'us-central1');

// Connect to emulator in development
if (import.meta.env.DEV) {
  connectFunctionsEmulator(functions, 'localhost', 5001);
}

export default app; 