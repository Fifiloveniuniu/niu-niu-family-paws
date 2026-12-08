import { createHash } from 'node:crypto';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { pathToFileURL } from 'node:url';

export const localOwnerEmail = 'magicoder10@gmail.com';
export const localDemoEnvironment = {
  FAMILY_PAWS_EMULATORS: 'true',
  GCLOUD_PROJECT: 'demo-niu-niu',
  FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099',
  FIRESTORE_EMULATOR_HOST: '127.0.0.1:8085',
};
export function assertLocalOwnerEnvironment(environment) {
  for (const [key, value] of Object.entries(localDemoEnvironment))
    if (environment[key] !== value)
      throw Error('Local owner administrator requires isolated demo emulators.');
}
export async function restoreLocalOwner(auth, db, environment = process.env) {
  assertLocalOwnerEnvironment(environment);
  let user,
    changed = false;
  try {
    user = await auth.getUserByEmail(localOwnerEmail);
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
    const result = await auth.importUsers([
      {
        uid: 'local-owner-magicoder10',
        email: localOwnerEmail,
        emailVerified: true,
        customClaims: { admin: true },
        providerData: [{ providerId: 'google.com', uid: localOwnerEmail, email: localOwnerEmail }],
      },
    ]);
    if (result.failureCount) throw Error('Could not restore local owner identity.');
    user = await auth.getUserByEmail(localOwnerEmail);
    changed = true;
  }
  if (user.disabled || !user.emailVerified) {
    await auth.updateUser(user.uid, { disabled: false, emailVerified: true });
    changed = true;
  }
  if (user.customClaims?.admin !== true) {
    await auth.setCustomUserClaims(user.uid, { ...user.customClaims, admin: true });
    changed = true;
  }
  const key = createHash('sha256').update(user.uid).digest('hex');
  const policyRef = db.doc('accountAccess/' + key);
  const lockRef = db.doc('accessControl/serialization');
  const restored = await db.runTransaction(async (tx) => {
    const policy = await tx.get(policyRef);
    const data = policy.data();
    // Leave unmanaged bootstrap accounts and healthy managed records untouched.
    if (!data || (data.admin === true && data.status === 'active')) return false;
    const lock = await tx.get(lockRef);
    tx.set(policyRef, {
      ...data,
      uid: user.uid,
      admin: true,
      status: 'active',
      version: (data.version ?? 0) + 1,
    });
    tx.set(lockRef, { version: (lock.data()?.version ?? 0) + 1 });
    return true;
  });
  return { uid: user.uid, changed: changed || restored };
}
export async function maintainLocalOwner(environment = process.env) {
  assertLocalOwnerEnvironment(environment);
  const app = initializeApp({ projectId: 'demo-niu-niu' }, 'local-owner-admin');
  try {
    return await restoreLocalOwner(getAuth(app), getFirestore(app), environment);
  } finally {
    await deleteApp(app);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await maintainLocalOwner();
  console.log(
    'Local owner administrator ready: ' + localOwnerEmail + (result.changed ? ' (restored)' : ''),
  );
}
