import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assertLocalOwnerEnvironment,
  localDemoEnvironment,
  localOwnerEmail,
  restoreLocalOwner,
} from '../scripts/local-owner-admin.mjs';

test('local owner bootstrap rejects missing or non-loopback demo settings', () => {
  assert.doesNotThrow(() => assertLocalOwnerEnvironment(localDemoEnvironment));
  for (const key of Object.keys(localDemoEnvironment)) {
    assert.throws(
      () => assertLocalOwnerEnvironment({ ...localDemoEnvironment, [key]: 'production' }),
      /isolated demo/,
    );
  }
});
function fixture(initial, initialPolicy) {
  let user = initial,
    policy = initialPolicy,
    writes = 0;
  const auth = {
    async getUserByEmail(email) {
      assert.equal(email, localOwnerEmail);
      if (!user) throw { code: 'auth/user-not-found' };
      return user;
    },
    async importUsers(users) {
      user = users[0];
      writes++;
      return { failureCount: 0 };
    },
    async updateUser(uid, values) {
      assert.equal(uid, user.uid);
      user = { ...user, ...values };
      writes++;
    },
    async setCustomUserClaims(uid, claims) {
      assert.equal(uid, user.uid);
      user = { ...user, customClaims: claims };
      writes++;
    },
  };
  const db = {
    doc(path) {
      return path;
    },
    async runTransaction(callback) {
      return callback({
        async get(path) {
          return { data: () => (path.startsWith('accountAccess/') ? policy : { version: 4 }) };
        },
        set(path, value) {
          if (path.startsWith('accountAccess/')) policy = value;
          writes++;
        },
      });
    },
  };
  return { auth, db, user: () => user, policy: () => policy, writes: () => writes };
}
test('local owner is recreated after reset and healthy access is idempotent', async () => {
  const f = fixture();
  await assert.rejects(restoreLocalOwner(f.auth, f.db, {}), /isolated demo/);
  assert.equal(f.writes(), 0);
  const first = await restoreLocalOwner(f.auth, f.db, localDemoEnvironment);
  assert.equal(first.changed, true);
  assert.equal(f.user().email, localOwnerEmail);
  assert.equal(f.user().customClaims.admin, true);
  assert.equal(f.user().providerData[0].providerId, 'google.com');
  const writes = f.writes();
  assert.equal((await restoreLocalOwner(f.auth, f.db, localDemoEnvironment)).changed, false);
  assert.equal(f.writes(), writes);
});
test('local owner restoration preserves other claims and managed assignments', async () => {
  const f = fixture(
    {
      uid: 'existing-owner',
      disabled: true,
      emailVerified: false,
      customClaims: { employee: true, other: 'keep' },
    },
    { uid: 'existing-owner', admin: false, employee: true, status: 'suspended', version: 7 },
  );
  await restoreLocalOwner(f.auth, f.db, localDemoEnvironment);
  assert.equal(f.user().disabled, false);
  assert.equal(f.user().emailVerified, true);
  assert.deepEqual(f.user().customClaims, { employee: true, other: 'keep', admin: true });
  assert.equal(f.policy().admin, true);
  assert.equal(f.policy().status, 'active');
  assert.equal(f.policy().employee, true);
  assert.equal(f.policy().version, 8);
});
