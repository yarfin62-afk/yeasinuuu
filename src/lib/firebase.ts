import { initializeApp } from 'firebase/app';
import { 
  initializeFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  onSnapshot,
  getDocFromServer
} from 'firebase/firestore';

const firebaseConfig = {
  projectId: "gen-lang-client-0638948036",
  appId: "1:1067634462434:web:c8b2991998d9f1335558bb",
  apiKey: "AIzaSyBsmjR0rthpva8uI158hPIeFEtEockzwhc",
  authDomain: "gen-lang-client-0638948036.firebaseapp.com",
  storageBucket: "gen-lang-client-0638948036.firebasestorage.app",
  messagingSenderId: "1067634462434"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with custom database ID
export const db = initializeFirestore(app, {}, "ai-studio-skillflowyoutube-20ad15a1-3a88-49ab-a5f9-7e7fbc032583");

// Test Connection on Boot
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'workspaces', 'connection_test'));
    console.log("Firestore connection test: SUCCESS");
  } catch (error) {
    if (error instanceof Error && error.message.includes('offline')) {
      console.warn("Firebase client is currently offline. Operating in cache mode.");
    } else {
      console.error("Firestore connection failed:", error);
    }
  }
}
testConnection();

// Normalize registration number to a clean, lowercase document ID
export function getWorkspaceDocId(registrationNumber: string): string {
  return registrationNumber.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_');
}

export interface WorkspaceData {
  userName: string;
  userNumber: string;
  categories: any[];
  classes: any[];
  todos: any[];
  clients: any[];
  updatedAt: string;
  purchasedClasses?: string[];
  completedClasses?: string[];
  adminSettings?: {
    whatsappNumber: string;
    bankAccount: string;
  };
}

// Fetch a workspace by registration number
export async function getWorkspace(registrationNumber: string): Promise<WorkspaceData | null> {
  const docId = getWorkspaceDocId(registrationNumber);
  const docRef = doc(db, 'workspaces', docId);
  try {
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as WorkspaceData;
    }
  } catch (error) {
    console.error("Error fetching workspace from Firestore:", error);
  }
  return null;
}

// Save or update a workspace in Firestore
export async function saveWorkspace(registrationNumber: string, data: Omit<WorkspaceData, 'updatedAt'>): Promise<void> {
  const docId = getWorkspaceDocId(registrationNumber);
  const docRef = doc(db, 'workspaces', docId);
  const payload: WorkspaceData = {
    ...data,
    updatedAt: new Date().toISOString()
  };
  try {
    await setDoc(docRef, payload, { merge: true });
  } catch (error) {
    console.error("Error saving workspace to Firestore:", error);
    throw error;
  }
}

// Subscribe to real-time updates for a workspace
export function subscribeToWorkspace(registrationNumber: string, callback: (data: WorkspaceData) => void) {
  const docId = getWorkspaceDocId(registrationNumber);
  const docRef = doc(db, 'workspaces', docId);
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data() as WorkspaceData);
    }
  }, (error) => {
    console.error("Error in real-time workspace subscription:", error);
  });
}
