/**
 * PROTOCOLO AMANDA — Configuração do Projeto Firebase (amanda-protocol)
 */

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCVctFc9qQ3zon4jJ-Irz3_MrILHnh3dLM',
  authDomain: 'amanda-protocol.firebaseapp.com',
  projectId: 'amanda-protocol',
  storageBucket: 'amanda-protocol.firebasestorage.app',
  messagingSenderId: '349413292396',
  appId: '1:349413292396:web:84144e8d3e6a2061995b49',
  measurementId: 'G-PBEL3YC48T',
};

export function isFirebaseConfigured() {
  return (
    Boolean(FIREBASE_CONFIG.apiKey) &&
    !FIREBASE_CONFIG.apiKey.includes('COLE_SUA_') &&
    Boolean(FIREBASE_CONFIG.projectId) &&
    !FIREBASE_CONFIG.projectId.includes('SEU_PROJETO')
  );
}
