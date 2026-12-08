# Persistent local owner administrator

Owner instruction: keep `magicoder10@gmail.com` an administrator locally. This is not a production access grant.

`scripts/local-owner-admin.mjs` strictly requires the demo project and exact loopback Auth/Firestore emulator addresses before any operation. It finds the owner by email, creates a stable local Google emulator identity only if missing, restores verification/enabled status and an exact-boolean admin claim while preserving other claims. A managed `accountAccess` policy is restored to active/admin with an incremented version and the shared serialization lock; employee role/assignments and other fields remain intact. Healthy records cause no writes. Customer, pet and financial records are untouched.

All three `dev:local*` entry points run through `scripts/local-demo.mjs`, which starts the original local process and checks the owner every five seconds. It waits for missing emulators and recovers when they return. This makes emulator resets and local demotions temporary while a supervisor runs. Run `npm run local:owner-admin` for a guarded one-time repair; `node scripts/local-demo.mjs owner` runs only the local maintenance loop. Production commands and API authorization do not import this code or recognize an email-based role exception.

Never use the production Google sign-in flow to seed this account. Local tests use only the Google Auth emulator and demo Firestore. Existing owner identity UIDs are retained when found; do not delete emulator records to resolve access issues. Local startup should use Node 24 as required by the project.
