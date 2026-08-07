import { initializeApp } from 'firebase/app';
import { 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager,
  memoryLocalCache,
  doc, 
  getDoc, 
  getDocFromCache,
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

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firestore with persistent cache and fallback
let firestoreDb: ReturnType<typeof initializeFirestore>;
try {
  firestoreDb = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
  }, "ai-studio-skillflowyoutube-20ad15a1-3a88-49ab-a5f9-7e7fbc032583");
} catch {
  firestoreDb = initializeFirestore(app, {
    localCache: memoryLocalCache()
  }, "ai-studio-skillflowyoutube-20ad15a1-3a88-49ab-a5f9-7e7fbc032583");
}

export const db = firestoreDb;

// Skill Required Error Handling Schema
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errMessage = error instanceof Error ? error.message : String(error);
  const errInfo: FirestoreErrorInfo = {
    error: errMessage,
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  
  if (errMessage.includes('offline') || errMessage.includes('Could not reach Cloud Firestore')) {
    console.warn(`Firestore [${operationType}] offline mode at path '${path}':`, errMessage);
  } else {
    console.error('Firestore Error Details:', JSON.stringify(errInfo));
  }
  return errInfo;
}

// Test Connection on Boot gracefully without raising unhandled rejection
async function testConnection() {
  try {
    const testDocRef = doc(db, 'workspaces', 'connection_test');
    await getDocFromServer(testDocRef);
    console.log("Firestore connection test: ONLINE");
  } catch (error: any) {
    const msg = error?.message || String(error);
    if (msg.includes('offline') || msg.includes('Could not reach Cloud Firestore')) {
      console.info("Firestore operating in offline / local cache mode.");
    } else {
      console.warn("Firestore connection check note:", msg);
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
  userPassword?: string;
  categories: any[];
  classes: any[];
  todos: any[];
  clients: any[];
  updatedAt: string;
  purchasedClasses?: string[];
  completedClasses?: string[];
  deletedCourses?: string[];
  adminSettings?: {
    whatsappNumber: string;
    bankAccount: string;
  };
}

// Fetch a workspace by registration number with offline fallback
export async function getWorkspace(registrationNumber: string): Promise<WorkspaceData | null> {
  const docId = getWorkspaceDocId(registrationNumber);
  const docRef = doc(db, 'workspaces', docId);
  
  try {
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as WorkspaceData;
    }
  } catch (error: any) {
    const msg = error?.message || String(error);
    if (msg.includes('offline') || msg.includes('Could not reach Cloud Firestore')) {
      console.info(`Firestore client offline while getting workspace '${docId}', falling back to cache.`);
      try {
        const cacheSnap = await getDocFromCache(docRef);
        if (cacheSnap.exists()) {
          return cacheSnap.data() as WorkspaceData;
        }
      } catch (cacheError) {
        // Not in cache yet
      }
    } else {
      handleFirestoreError(error, OperationType.GET, `workspaces/${docId}`);
    }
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
  } catch (error: any) {
    const msg = error?.message || String(error);
    if (msg.includes('offline') || msg.includes('Could not reach Cloud Firestore')) {
      console.info("Workspace save buffered for offline sync.");
    } else {
      handleFirestoreError(error, OperationType.WRITE, `workspaces/${docId}`);
      throw error;
    }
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
    const msg = error?.message || String(error);
    if (msg.includes('offline') || msg.includes('Could not reach Cloud Firestore') || (error as any).code === 'unavailable') {
      console.info("Firestore subscription operating in offline mode.");
    } else {
      handleFirestoreError(error, OperationType.GET, `workspaces/${docId}`);
    }
  });
}
