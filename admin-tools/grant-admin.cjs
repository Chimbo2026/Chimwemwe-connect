const { initializeApp, applicationDefault } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

async function main() {
  const email = process.argv[2];
  if (!email) throw new Error('Provide the email of an existing Firebase Authentication user.');
  initializeApp({ credential: applicationDefault(), projectId: 'chimwemwe-connect-e9ac7' });
  const auth = getAuth();
  const user = await auth.getUserByEmail(email);
  await auth.setCustomUserClaims(user.uid, { ...user.customClaims, admin: true });
  console.log('Administrator access granted. Sign out and sign in again to refresh the token.');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
