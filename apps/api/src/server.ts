import { academyCatalogStore } from './academy-catalog.ts';
import { discoveryStore } from './discovery.ts';
import { analyticsStore } from './site-analytics.ts';
import { brandCardStore } from './brand-cards.ts';
import { accessManagementStore } from './access-management.ts';
import { holidayCatalogStore } from './holiday-catalog.ts';
import { testPaymentStore } from './test-payments.ts';
import { businessMetricsStore } from './business-metrics.ts';
import { employeeAssignmentStore } from './employee-assignments.ts';
import { operationsStore } from './operations.ts';
import { pricingStore } from './pricing.ts';
import { cancellationDraftStore } from './cancellation-draft.ts';
import { validityTemplateStore } from './validity-templates.ts';
import { workspaceStore } from './workspace.ts';
import { firebaseIdentity } from './authentication.ts';
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { localPhotos } from './local-photos.ts';
import { bookingStore } from './bookings.ts';
import { balanceStore } from './balances.ts';
import { roomStore } from './rooms.ts';
import { houseStore } from './houses.ts';
import { petStore } from './pets.ts';
import { buildApp } from './app.ts';
import { firestoreStore } from './store.ts';
import { linkStore } from './linking.ts';
const emulated = process.env.FAMILY_PAWS_EMULATORS === 'true';
if (emulated) {
  if (
    process.env.GCLOUD_PROJECT !== 'demo-niu-niu' ||
    process.env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:9099' ||
    process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8085'
  )
    throw new Error('Local testing requires isolated demo emulators.');
} else if (process.env.FIREBASE_AUTH_EMULATOR_HOST || process.env.FIRESTORE_EMULATOR_HOST) {
  throw new Error('Emulators require explicit isolated test mode.');
}
initializeApp(
  emulated
    ? { projectId: 'demo-niu-niu' }
    : { credential: applicationDefault(), projectId: 'niu-niu-family-paws' },
);
const auth = getAuth();
const app = buildApp({
  localTesting: emulated,
  discovery: discoveryStore(getFirestore()),
  academyCatalog: academyCatalogStore(getFirestore()),
  analytics: analyticsStore(getFirestore()),
  ...(emulated ? {} : { publicHtmlRoot: new URL('../public-html/', import.meta.url).pathname }),
  brandCards: brandCardStore(getFirestore()),
  holidayCatalog: holidayCatalogStore(getFirestore()),
  businessMetrics: businessMetricsStore(getFirestore()),
  verify: firebaseIdentity(auth, getFirestore()),
  accessManagement: accessManagementStore(getFirestore(), auth),
  houses: houseStore(getFirestore()),
  rooms: roomStore(getFirestore()),
  balances: balanceStore(getFirestore()),
  bookings: bookingStore(getFirestore(), () => Date.now(), emulated),
  ...(emulated ? { testPayments: testPaymentStore(getFirestore()) } : {}),
  employeeAssignments: employeeAssignmentStore(getFirestore(), auth),
  operations: operationsStore(getFirestore()),
  pricing: pricingStore(getFirestore()),
  cancellationDraft: cancellationDraftStore(getFirestore()),
  validityTemplates: validityTemplateStore(getFirestore()),
  workspace: workspaceStore(getFirestore()),
  store: firestoreStore(getFirestore()),
  links: linkStore(getFirestore(), async (uid) => {
    const user = await auth.getUser(uid);
    if (
      user.disabled ||
      !user.emailVerified ||
      !user.email ||
      !user.providerData.some((provider) => provider.providerId === 'google.com')
    )
      throw new Error('Verified Google identity required');
    return { uid: user.uid, email: user.email };
  }),
  pets: petStore(
    getFirestore(),
    emulated
      ? localPhotos()
      : {
          async put(key, bytes) {
            const file = getStorage().bucket('niu-niu-family-paws-pet-photos').file(key);
            try {
              await file.save(bytes, {
                resumable: false,
                preconditionOpts: { ifGenerationMatch: 0 },
                metadata: { contentType: 'image/webp', cacheControl: 'private, no-store' },
              });
            } catch (error) {
              if ((error as { code?: number }).code !== 412) throw error;
            }
          },
          async get(key) {
            return (
              await getStorage().bucket('niu-niu-family-paws-pet-photos').file(key).download()
            )[0];
          },
        },
  ),
});
await app.listen({
  port: Number(process.env.PORT || 8080),
  host: emulated ? '127.0.0.1' : '0.0.0.0',
});
for (const signal of ['SIGTERM', 'SIGINT'])
  process.on(signal, () => {
    void app.close().then(() => process.exit(0));
  });
