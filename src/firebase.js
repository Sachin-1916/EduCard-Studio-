import { initializeApp, getApps } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    !firebaseConfig.apiKey.includes('your_') &&
    !firebaseConfig.projectId.includes('your_')
);

let app = null;
let auth = null;
let db = null;
let analytics = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  if (typeof window !== 'undefined' && firebaseConfig.measurementId) {
    isSupported()
      .then((supported) => {
        if (supported) {
          analytics = getAnalytics(app);
        }
      })
      .catch(() => {});
  }
}

export { app, auth, db, analytics };

const COLLECTION_NAME = 'educard_documents';
const LOCAL_STORAGE_KEY = 'educard_studio_records_v1';

// Helper for local fallback storage when Firebase env vars are not yet provided
function readLocalRecords() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalRecords(records) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(records));
  } catch (err) {
    console.error('Failed to persist local records:', err);
  }
}

/**
 * Save or update a generated document record by uniqueId.
 */
export async function saveDocumentRecord(docType, formData) {
  const docId = (formData.uniqueId || `EDU-${Date.now()}`).trim();
  const payload = {
    ...formData,
    uniqueId: docId,
    docType,
    updatedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    const docRef = doc(db, COLLECTION_NAME, docId);
    await setDoc(
      docRef,
      {
        ...payload,
        firestoreUpdatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return { id: docId, storage: 'firestore', record: payload };
  }

  // Fallback local storage so preview & verification work out-of-the-box
  const existing = readLocalRecords();
  const filtered = existing.filter((item) => item.uniqueId !== docId);
  const updated = [{ ...payload, createdAt: payload.createdAt || new Date().toISOString() }, ...filtered];
  writeLocalRecords(updated);
  return { id: docId, storage: 'local', record: payload };
}

/**
 * Fetch a single document record by ID (used by /verify/:id).
 */
export async function getDocumentRecordById(docId) {
  const cleanId = decodeURIComponent(docId || '').trim();
  if (!cleanId) return null;

  if (isFirebaseConfigured && db) {
    const docRef = doc(db, COLLECTION_NAME, cleanId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return { id: snap.id, storage: 'firestore', ...snap.data() };
    }
    return null;
  }

  const existing = readLocalRecords();
  const match = existing.find(
    (item) => item.uniqueId?.toLowerCase() === cleanId.toLowerCase()
  );
  return match ? { id: match.uniqueId, storage: 'local', ...match } : null;
}

/**
 * List all saved documents (used by /dashboard).
 */
export async function listDocumentRecords() {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, COLLECTION_NAME), orderBy('updatedAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, storage: 'firestore', ...d.data() }));
  }

  return readLocalRecords().map((item) => ({
    id: item.uniqueId,
    storage: 'local',
    ...item,
  }));
}

/**
 * Delete a document record by ID.
 */
export async function deleteDocumentRecord(docId) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, COLLECTION_NAME, docId));
    return true;
  }

  const existing = readLocalRecords();
  writeLocalRecords(existing.filter((item) => item.uniqueId !== docId));
  return true;
}

/**
 * Firebase Auth helpers (with local demo admin session fallback when unconfigured)
 */
const DEMO_ADMIN_KEY = 'educard_demo_admin_user';

export function subscribeToAuth(callback) {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, callback);
  }
  const saved = localStorage.getItem(DEMO_ADMIN_KEY);
  callback(saved ? JSON.parse(saved) : null);
  return () => {};
}

export async function signInAdmin(email, password) {
  if (isFirebaseConfigured && auth) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  }
  const demoUser = { uid: 'demo-admin', email: email || 'admin@apexinstitute.edu', isDemo: true };
  localStorage.setItem(DEMO_ADMIN_KEY, JSON.stringify(demoUser));
  return demoUser;
}

export async function signUpAdmin(email, password) {
  if (isFirebaseConfigured && auth) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    return cred.user;
  }
  const demoUser = { uid: 'demo-admin', email: email || 'admin@apexinstitute.edu', isDemo: true };
  localStorage.setItem(DEMO_ADMIN_KEY, JSON.stringify(demoUser));
  return demoUser;
}

export async function signOutAdmin() {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
    return;
  }
  localStorage.removeItem(DEMO_ADMIN_KEY);
}
