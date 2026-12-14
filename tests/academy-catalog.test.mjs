import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { buildApp } from '../apps/api/src/app.ts';
import { validAcademyCourses } from '../apps/api/src/academy-catalog.ts';

test('academy drafts require an administrator and reject unsafe or unexpected course fields', async (t) => {
  let catalog = { version: 0, courses: [] };
  const app = buildApp({
    store: {},
    verify: async (token) => ({
      uid: token,
      admin: token === 'admin',
      google: true,
      email_verified: true,
    }),
    academyCatalog: {
      read: async () => catalog,
      save: async (input) => (catalog = { version: input.version + 1, courses: input.courses }),
    },
  });
  t.after(() => app.close());
  assert.equal((await app.inject({ url: '/api/academy/catalog' })).statusCode, 401);
  assert.equal(
    (
      await app.inject({
        url: '/api/academy/catalog',
        headers: { authorization: 'Bearer customer' },
      })
    ).statusCode,
    403,
  );
  const course = {
    title: 'Draft',
    description: '',
    lessons: [{ title: 'Lesson', videoUrl: 'https://example.com/video' }],
  };
  assert.ok(validAcademyCourses([course]));
  assert.ok(!validAcademyCourses([{ ...course, published: true }]));
  assert.ok(
    !validAcademyCourses([
      { ...course, lessons: [{ title: 'Lesson', videoUrl: 'javascript:alert(1)' }] },
    ]),
  );
  const request = {
    method: 'PUT',
    url: '/api/academy/catalog',
    headers: { authorization: 'Bearer admin' },
    payload: { version: 0, operationId: randomUUID(), courses: [course] },
  };
  assert.equal((await app.inject(request)).statusCode, 200);
  assert.deepEqual(
    (await app.inject({ url: '/api/academy/catalog', headers: request.headers })).json(),
    { version: 1, courses: [course] },
  );
  assert.equal(
    (
      await app.inject({
        ...request,
        payload: { ...request.payload, courses: [{ ...course, published: true }] },
      })
    ).statusCode,
    400,
  );
  assert.equal((await app.inject({ url: '/api/public/academy/catalog' })).statusCode, 404);
});
