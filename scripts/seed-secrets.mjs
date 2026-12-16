/**
 * Script único para popular a coleção privada `phase_secrets/1..50` no Firestore.
 *
 * Como usar:
 * 1. No Firebase Console -> Configurações do Projeto -> Contas de serviço -> "Gerar nova chave privada"
 * 2. Salve o arquivo baixado como `serviceAccountKey.json` na raiz de VanceProtocol (já está no .gitignore!)
 * 3. Rode:
 *    cd functions && npm install && cd ..
 *    node scripts/seed-secrets.mjs
 */

import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const admin = require('../functions/node_modules/firebase-admin');
const { PHASE_ANSWERS, normalizeKey } = require('../functions/answers.js');

const autoKey = fs
  .readdirSync(process.cwd())
  .find((f) => f === 'serviceAccountKey.json' || /firebase-adminsdk.*\.json$/i.test(f));

if (!autoKey) {
  console.error('ERRO: Nenhuma chave de conta de serviço (*firebase-adminsdk*.json ou serviceAccountKey.json) encontrada na raiz de VanceProtocol.');
  console.error('Baixe em: Firebase Console -> Configurações do Projeto -> Contas de serviço -> Gerar nova chave privada.');
  process.exit(1);
}

const serviceAccount = JSON.parse(fs.readFileSync(path.resolve(autoKey), 'utf8'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

async function seed() {
  const batch = db.batch();
  let count = 0;

  for (const [levelStr, rawList] of Object.entries(PHASE_ANSWERS)) {
    const normalized = Array.from(new Set(rawList.map(normalizeKey)));
    const ref = db.collection('phase_secrets').doc(String(levelStr));
    batch.set(ref, {
      level: Number(levelStr),
      answers: normalized,
      updatedAt: Date.now(),
    });
    count++;
  }

  await batch.commit();
  console.log(`✔ ${count} documentos gravados com sucesso em Firestore (coleção phase_secrets/1..50)!`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Falha ao popular phase_secrets:', err);
  process.exit(1);
});
