/**
 * Server-only Firestore persistence for OL-BRIGHT.
 *
 * Install: npm install firebase-admin
 *
 * Authentication (choose one, never commit secrets):
 * - Google Cloud / Firebase hosting: Application Default Credentials
 * - Local development: FIREBASE_SERVICE_ACCOUNT_JSON=<one-line service account JSON>
 */
import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore, type DocumentData, type Firestore } from 'firebase-admin/firestore';
import type { StudentRegistration, PaymentRecord } from '../types';

type Entity = { id: string; [key: string]: unknown };

/** Matches the shape passed from db.ts without importing db.ts and creating a circular import. */
export interface PersistedDatabase {
  campuses: Entity[];
  entrances: Entity[];
  programs: Entity[];
  referralCampaigns: Entity[];
  students: Entity[];
  payments: Entity[];
  adminUsers: Entity[];
  adminSessions: Entity[];
  auditLogs: Entity[];
  notifications: Entity[];
  telegramLogs?: Entity[];
  telegramBotConfig?: Record<string, unknown>;
  adminEmailNotifications: Entity[];
  adminQuestions: Entity[];
  officialKnowledge: Entity[];
  settings: Record<string, unknown>;
  botSessions?: Entity[];
}

const COLLECTIONS: Array<keyof PersistedDatabase> = [
  'campuses', 'entrances', 'programs', 'referralCampaigns', 'students', 'payments',
  'adminUsers', 'adminSessions', 'auditLogs', 'notifications', 'telegramLogs',
  'adminEmailNotifications', 'adminQuestions', 'officialKnowledge', 'botSessions',
];

let firestore: Firestore | null | undefined;
let disabledReason: string | null = null;

export function getServerFirestore(): Firestore | null {
  if (firestore !== undefined) return firestore;
  try {
    const existing = getApps()[0];
    if (!existing) {
      const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
      const credential = rawServiceAccount ? cert(JSON.parse(rawServiceAccount)) : applicationDefault();
      initializeApp({ credential, projectId: process.env.FIREBASE_PROJECT_ID });
    }
    firestore = getFirestore();
  } catch (cause) {
    disabledReason = cause instanceof Error ? cause.message : 'Unknown Firebase initialization error';
    firestore = null;
    console.warn(`Firestore persistence is disabled: ${disabledReason}`);
  }
  return firestore;
}

/** Removes undefined values and blocks base64 receipts from entering Firestore documents. */
function firestoreSafe(value: unknown): unknown {
  if (value === undefined) return undefined;
  if (Array.isArray(value)) return value.map(firestoreSafe).filter(item => item !== undefined);
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const output: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(record)) {
      // Receipt images belong in Cloud Storage. Only a storage URL/key may be persisted here.
      if (key === 'receiptUrl' && typeof child === 'string' && child.startsWith('data:image/')) {
        console.warn('Skipping base64 receipt during Firestore sync. Upload receipts to Cloud Storage first.');
        continue;
      }
      const safeChild = firestoreSafe(child);
      if (safeChild !== undefined) output[key] = safeChild;
    }
    return output;
  }
  return value;
}

async function replaceCollection(db: Firestore, collectionName: string, entities: Entity[]): Promise<void> {
  const wanted = new Set(entities.map(entity => entity.id));
  const existing = await db.collection(collectionName).select().get();
  const writer = db.bulkWriter();
  writer.onWriteError(error => {
    console.error(`Firestore write failed for ${collectionName}/${error.documentRef.id}:`, error.message);
    return error.failedAttempts < 3;
  });

  for (const entity of entities) {
    if (!entity.id) throw new Error(`Cannot write ${collectionName}: an entity has no id.`);
    writer.set(db.collection(collectionName).doc(entity.id), firestoreSafe(entity) as DocumentData);
  }
  // Mirror the local db exactly, including removals. Use per-entity writes for very large datasets.
  for (const document of existing.docs) if (!wanted.has(document.id)) writer.delete(document.ref);
  await writer.close();
}

async function readCollection(db: Firestore, collectionName: string): Promise<Entity[]> {
  const snapshot = await db.collection(collectionName).get();
  return snapshot.docs.map(document => ({ id: document.id, ...document.data() })) as Entity[];
}

/**
 * Compatible with the existing db.ts call: saveToFirestore(memoryDb).
 * This is asynchronous; db.ts may retain local JSON as its immediate write-through cache.
 */
export async function saveToFirestore(data: PersistedDatabase): Promise<void> {
  const db = getServerFirestore();
  if (!db) return;
  try {
    await Promise.all(COLLECTIONS.map(collectionName => replaceCollection(db, String(collectionName), (data[collectionName] as Entity[] | undefined) ?? [])));
    await Promise.all([
      db.collection('settings').doc('college').set(firestoreSafe(data.settings) as DocumentData),
      data.telegramBotConfig
        ? db.collection('system').doc('telegramBotConfig').set(firestoreSafe(data.telegramBotConfig) as DocumentData)
        : db.collection('system').doc('telegramBotConfig').delete(),
      db.collection('system').doc('metadata').set({ schemaVersion: 2, updatedAt: new Date().toISOString() }, { merge: true }),
    ]);
  } catch (cause: any) {
    const msg = cause?.message || String(cause);
    if (msg.includes('PERMISSION_DENIED') || msg.includes('NOT_FOUND') || msg.includes('disabled') || cause?.code === 7 || cause?.code === 5) {
      console.warn('⚠️ Firestore API is disabled or permission denied. Disabling cloud sync and using local db.json.');
      firestore = null;
      disabledReason = msg;
      return;
    }
    console.error('Firestore sync failed:', cause);
  }
}

/** Compatible with db.ts: merges the returned values into its local seed data. */
export async function loadFromFirestore(): Promise<Partial<PersistedDatabase> | null> {
  const db = getServerFirestore();
  if (!db) return null;
  try {
    const collectionValues = await Promise.all(COLLECTIONS.map(async collectionName => [collectionName, await readCollection(db, String(collectionName))] as const));
    const [settingsSnapshot, botConfigSnapshot] = await Promise.all([
      db.collection('settings').doc('college').get(),
      db.collection('system').doc('telegramBotConfig').get(),
    ]);
    return {
      ...Object.fromEntries(collectionValues),
      settings: settingsSnapshot.exists ? settingsSnapshot.data() as Record<string, unknown> : undefined,
      telegramBotConfig: botConfigSnapshot.exists ? botConfigSnapshot.data() : undefined,
    } as Partial<PersistedDatabase>;
  } catch (cause: any) {
    const msg = cause?.message || String(cause);
    if (msg.includes('PERMISSION_DENIED') || msg.includes('NOT_FOUND') || msg.includes('disabled') || cause?.code === 7 || cause?.code === 5) {
      console.warn('⚠️ Firestore API is disabled or permission denied. Disabling cloud sync and using local db.json.');
      firestore = null;
      disabledReason = msg;
      return null;
    }
    console.error('Firestore load failed:', cause);
    return null;
  }
}

/** Helps an admin health endpoint show whether cloud persistence is enabled. */
export function getFirestoreStatus(): { enabled: boolean; reason?: string } {
  const db = getServerFirestore();
  return db ? { enabled: true } : { enabled: false, reason: disabledReason ?? 'Firestore is not configured.' };
}

/** Transactional helper to create registration and increment campaign usage. */
export async function registerStudentWithTransaction(
  student: StudentRegistration,
  payment?: PaymentRecord,
  campaignId?: string
): Promise<void> {
  const db = getServerFirestore();
  if (!db) return;

  await db.runTransaction(async (transaction) => {
    // 1. Prevent duplicate applications: check if student already exists for this telegramUserId and status !== 'CANCELLED'
    const studentsRef = db.collection('students');
    if (student.telegramUserId && student.telegramUserId !== 'webapp_guest') {
      const existingSnapshot = await transaction.get(
        studentsRef.where('telegramUserId', '==', student.telegramUserId)
      );
      const hasActive = existingSnapshot.docs.some(doc => {
        const data = doc.data();
        return data && data.status !== 'CANCELLED';
      });
      if (hasActive) {
        throw new Error('DUPLICATE_APPLICATION');
      }
    }

    // 2. Increment referral usage if campaignId exists
    if (campaignId) {
      const campaignRef = db.collection('referralCampaigns').doc(campaignId);
      const campaignDoc = await transaction.get(campaignRef);
      if (campaignDoc.exists) {
        const data = campaignDoc.data();
        if (data) {
          const usageLimit = data.usageLimit || 0;
          const usedCount = data.usedCount || 0;
          if (usageLimit > 0 && usedCount >= usageLimit) {
            throw new Error('REFERRAL_LIMIT_EXCEEDED');
          }
          transaction.update(campaignRef, { usedCount: usedCount + 1, updatedAt: new Date().toISOString() });
        }
      }
    }

    // 3. Write student
    transaction.set(studentsRef.doc(student.id), firestoreSafe(student) as DocumentData);

    // 4. Write payment if any
    if (payment) {
      const paymentsRef = db.collection('payments');
      transaction.set(paymentsRef.doc(payment.id), firestoreSafe(payment) as DocumentData);
    }
  });
}

/** Transactional helper to save payment and update student status. */
export async function submitPaymentWithTransaction(
  payment: PaymentRecord,
  studentId: string
): Promise<void> {
  const db = getServerFirestore();
  if (!db) return;

  await db.runTransaction(async (transaction) => {
    // 1. Prevent duplicate pending payment submissions: check if a pending payment exists for this studentId
    const paymentsRef = db.collection('payments');
    const existingSnapshot = await transaction.get(
      paymentsRef.where('studentId', '==', studentId).where('status', '==', 'PENDING')
    );
    if (!existingSnapshot.empty) {
      throw new Error('DUPLICATE_PENDING_PAYMENT');
    }

    // 2. Fetch student document
    const studentRef = db.collection('students').doc(studentId);
    const studentDoc = await transaction.get(studentRef);
    if (!studentDoc.exists) {
      throw new Error('STUDENT_NOT_FOUND');
    }

    // 3. Save payment
    transaction.set(paymentsRef.doc(payment.id), firestoreSafe(payment) as DocumentData);

    // 4. Update student registration
    transaction.update(studentRef, {
      status: 'PAYMENT_SUBMITTED',
      paymentStatus: 'PENDING',
      updatedAt: new Date().toISOString()
    });
  });
}

