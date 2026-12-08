// Local development supervisor only; never imported by the application or production API.
import { spawn } from 'node:child_process';
import { maintainLocalOwner, localDemoEnvironment } from './local-owner-admin.mjs';
const mode = process.argv[2];
const commands = {
  owner: null,
  web: [
    'node_modules/vite/bin/vite.js',
    '--mode',
    'test',
    '--host',
    'localhost',
    '--port',
    '4180',
    '--strictPort',
  ],
  api: ['--watch', 'apps/api/src/server.ts'],
  emulators: [
    'node_modules/firebase-tools/lib/bin/firebase.js',
    'emulators:start',
    '--only',
    'auth,firestore',
    '--project',
    'demo-niu-niu',
    '--config',
    'firebase.test.json',
  ],
};
if (!Object.hasOwn(commands, mode))
  throw Error('Choose a local demo process: web, api or emulators.');
Object.assign(process.env, localDemoEnvironment);
if (mode === 'web') process.env.FAMILY_PAWS_LOCAL_DEMO = 'true';
if (mode === 'api') process.env.PORT = '8081';
const child = commands[mode]
  ? spawn(process.execPath, commands[mode], { stdio: 'inherit', env: process.env })
  : null;
let stopping = false,
  ready = false,
  reported = false;
async function restore() {
  if (stopping) return;
  try {
    const result = await maintainLocalOwner();
    if (!ready || result.changed)
      console.log('Local owner administrator ready: magicoder10@gmail.com');
    ready = true;
    reported = false;
  } catch {
    if (!reported)
      console.log('Waiting for local demo emulators to restore the owner administrator.');
    ready = false;
    reported = true;
  }
  if (!stopping) timer = setTimeout(restore, 5000);
}
let timer;
void restore();
for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, () => {
    stopping = true;
    clearTimeout(timer);
    if (child) child.kill(signal);
    else process.exit(0);
  });
child?.once('exit', (code, signal) => {
  stopping = true;
  clearTimeout(timer);
  process.exit(signal ? 0 : (code ?? 1));
});
