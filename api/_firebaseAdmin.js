/**
 * VANCE PROTOCOL — Inicialização do Firebase Admin SDK (Vercel Serverless)
 * Configure na Vercel a env var FIREBASE_SERVICE_ACCOUNT_JSON (JSON inteiro da chave privada)
 * OU as 3 env vars individuais: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY.
 */
const admin = require('firebase-admin');

function getFirebaseAdmin() {
  if (!admin.apps.length) {
    let credential;

    if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
      const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
      if (parsed.private_key) {
        parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
      }
      credential = admin.credential.cert(parsed);
    } else if (
      process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY
    ) {
      credential = admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      });
    } else {
      throw new Error(
        'Credenciais Firebase Admin ausentes. Configure FIREBASE_SERVICE_ACCOUNT_JSON na Vercel.'
      );
    }

    admin.initializeApp({ credential });
  }

  return {
    admin,
    auth: admin.auth(),
    db: admin.firestore(),
    FieldValue: admin.firestore.FieldValue,
  };
}

module.exports = { getFirebaseAdmin };
