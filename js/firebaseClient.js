/**
 * VANCE PROTOCOL — Cliente Firebase (Plano Spark 100% Grátis: Google Auth + Firestore Rules)
 * Valida as 50 chaves diretamente nas Firestore Security Rules contra a coleção privada
 * `phase_secrets/{1..50}` (inacessível ao navegador). Zero Cloud Functions, zero cartão!
 */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  increment,
  onSnapshot,
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';
import { FIREBASE_CONFIG, isFirebaseConfigured } from './firebaseConfig.js';

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

const TOTAL_LEVELS = 50;

function normalizeKey(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

function ensureInitialized() {
  if (!isFirebaseConfigured()) {
    throw new Error(
      'Firebase ainda não configurado! Preencha js/firebaseConfig.js com as credenciais do seu projeto Firebase.'
    );
  }
  if (!app) {
    app = initializeApp(FIREBASE_CONFIG);
    auth = getAuth(app);
    db = getFirestore(app);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });
  }
}

function requireCurrentUser() {
  ensureInitialized();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Operador não autenticado. Faça login com Google.');
  }
  return user;
}

export function isAuthReady() {
  return isFirebaseConfigured();
}

export function onOperatorAuthChange(callback) {
  if (!isFirebaseConfigured()) {
    callback(null);
    return () => {};
  }
  ensureInitialized();
  return onAuthStateChanged(auth, (user) => callback(user));
}

export async function loginWithGoogle() {
  ensureInitialized();
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function logoutOperator() {
  if (!auth) return;
  await signOut(auth);
}

/**
 * Inicializa ou retoma a sessão do operador autenticado em `players/{uid}`.
 */
export async function initRemoteSession() {
  const user = requireCurrentUser();
  const ref = doc(db, 'players', user.uid);
  const snap = await getDoc(ref);
  const now = Date.now();

  const profile = {
    displayName: user.displayName || 'Operador',
    email: user.email || '',
    photoURL: user.photoURL || '',
  };

  if (!snap.exists()) {
    const initial = {
      ...profile,
      nickname: '',
      currentLevel: 1,
      solvedLevels: [],
      prologueDone: false,
      act5Completed: false,
      hintCredits: 5,
      unlimitedHints: false,
      attempts: 0,
      visits: 1,
      startedAt: now,
      lastVisitAt: now,
      completedAt: null,
      lastSubmittedKey: '',
    };
    await setDoc(ref, initial);
    return {
      ...initial,
      returning: false,
      prevVisitTime: null,
    };
  }

  const data = snap.data();
  const prevVisitTime = data.lastVisitAt || now;
  const returning = Boolean(data.prologueDone && (data.visits || 0) >= 1);

  await updateDoc(ref, {
    ...profile,
    visits: increment(1),
    lastVisitAt: now,
  });

  return {
    ...data,
    ...profile,
    nickname: String(data.nickname || '').trim(),
    hintCredits: typeof data.hintCredits === 'number' ? data.hintCredits : 5,
    unlimitedHints: Boolean(data.unlimitedHints),
    visits: (data.visits || 0) + 1,
    lastVisitAt: now,
    returning,
    prevVisitTime,
  };
}

/**
 * Retorna o ID Token JWT do operador autenticado para chamadas seguras à API Vercel/Asaas.
 */
export async function getOperatorIdToken() {
  const user = requireCurrentUser();
  return user.getIdToken();
}

/**
 * Lê o saldo atual de dicas direto do Firestore.
 */
export async function getRemoteHintBalance() {
  const user = requireCurrentUser();
  const ref = doc(db, 'players', user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return { hintCredits: 5, unlimitedHints: false };
  const data = snap.data();
  return {
    hintCredits: typeof data.hintCredits === 'number' ? data.hintCredits : 5,
    unlimitedHints: Boolean(data.unlimitedHints),
  };
}

/**
 * Escuta atualizações em tempo real do saldo de dicas (ex: Pix confirmado via webhook Asaas).
 */
export function subscribeHintBalance(callback) {
  const user = requireCurrentUser();
  const ref = doc(db, 'players', user.uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      callback({
        hintCredits: typeof data.hintCredits === 'number' ? data.hintCredits : 5,
        unlimitedHints: Boolean(data.unlimitedHints),
      });
    },
    () => {}
  );
}

/**
 * Consome 1 crédito de dica diretamente no Firestore (validado pelas Security Rules).
 * Se o operador possuir Passe Ilimitado, retorna ok sem descontar.
 */
export async function consumeHintCreditOnServer() {
  const user = requireCurrentUser();
  const ref = doc(db, 'players', user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    throw new Error('Sessão do operador não encontrada.');
  }
  const data = snap.data();
  const unlimitedHints = Boolean(data.unlimitedHints);
  const currentCredits = typeof data.hintCredits === 'number' ? data.hintCredits : 5;

  if (unlimitedHints) {
    return { ok: true, hintCredits: currentCredits, unlimitedHints: true };
  }

  if (currentCredits <= 0) {
    return { ok: false, hintCredits: 0, unlimitedHints: false };
  }

  const nextCredits = currentCredits - 1;
  await updateDoc(ref, {
    hintCredits: nextCredits,
    lastVisitAt: Date.now(),
  });

  return { ok: true, hintCredits: nextCredits, unlimitedHints: false };
}

/**
 * Marca o prólogo como concluído sem alterar `currentLevel`.
 */
export async function markRemotePrologueDone() {
  const user = requireCurrentUser();
  const ref = doc(db, 'players', user.uid);
  await updateDoc(ref, {
    prologueDone: true,
    lastVisitAt: Date.now(),
  });
  return { ok: true };
}

/**
 * Valida a chave submetida diretamente nas Security Rules do Firestore!
 * Se a chave bater com `phase_secrets/{level}`, o Firestore autoriza `currentLevel + 1`.
 * Se estiver errada, o Firestore rejeita com `permission-denied` (zero vazamento no F12).
 */
export async function validateKeyOnServer(level, rawKey, activeSeconds = null) {
  const user = requireCurrentUser();
  const ref = doc(db, 'players', user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    throw new Error('Sessão do operador não encontrada.');
  }

  const player = snap.data();
  const serverLevel = Number(player.currentLevel) || 1;
  const normalized = normalizeKey(rawKey);
  const nextAttempts = (Number(player.attempts) || 0) + 1;
  const now = Date.now();

  if (Number(level) !== serverLevel) {
    throw new Error(`Dessincronia de fase: seu progresso oficial está na Fase ${serverLevel}.`);
  }

  const solvedSet = new Set(player.solvedLevels || []);
  solvedSet.add(serverLevel);
  const solvedLevels = Array.from(solvedSet).sort((a, b) => a - b);
  const isFinal = serverLevel >= TOTAL_LEVELS;
  const nextLevel = serverLevel + 1;

  try {
    await updateDoc(ref, {
      currentLevel: nextLevel,
      solvedLevels,
      attempts: nextAttempts,
      lastSubmittedKey: normalized,
      act5Completed: isFinal,
      completedAt: isFinal ? now : null,
      lastVisitAt: now,
    });

    // Se concluiu a Fase 50 (LIVRE), grava no Hall da Fama (autorizado pela Rule `currentLevel == 51`)
    if (isFinal) {
      const computedSec =
        typeof activeSeconds === 'number' && activeSeconds > 0
          ? Math.floor(activeSeconds)
          : Math.max(1, Math.floor((now - (player.startedAt || now)) / 1000));
      const lbRef = doc(db, 'leaderboard', user.uid);
      let prevCompletions = 0;
      let bestDuration = computedSec;
      try {
        const lbSnap = await getDoc(lbRef);
        if (lbSnap.exists()) {
          const prev = lbSnap.data();
          prevCompletions = Number(prev.completionsCount) || 1;
          if (typeof prev.durationSec === 'number' && prev.durationSec > 0) {
            bestDuration = Math.min(prev.durationSec, computedSec);
          }
        }
      } catch {}

      const safeNick = String(player.nickname || '').trim() || `OPERADOR_${user.uid.slice(0, 4).toUpperCase()}`;
      await setDoc(lbRef, {
        nickname: safeNick,
        displayName: safeNick,
        photoURL: '',
        attempts: nextAttempts,
        durationSec: bestDuration,
        completionsCount: prevCompletions + 1,
        completedAt: now,
      });
    }

    return {
      ok: true,
      solvedLevel: serverLevel,
      nextLevel,
      completed: isFinal,
      attempts: nextAttempts,
      startedAt: player.startedAt || now,
      completedAt: isFinal ? now : null,
    };
  } catch (err) {
    // Firestore Security Rules rejeitaram a chave incorreta!
    if (err?.code === 'permission-denied') {
      try {
        await updateDoc(ref, {
          attempts: nextAttempts,
          lastVisitAt: now,
        });
      } catch {}
      return {
        ok: false,
        attempts: nextAttempts,
        currentLevel: serverLevel,
      };
    }
    throw err;
  }
}

/**
 * Salva ou atualiza o codinome (nick) público do operador via backend seguro.
 */
export async function saveRemoteNickname(nickname) {
  const token = await getOperatorIdToken();
  const resp = await fetch('/api/update-nickname', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ nickname }),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Não foi possível salvar o codinome.');
  }
  return data.nickname;
}

/**
 * Sincroniza o estado do timer de sobrevivência em `players/{uid}` (metadados).
 */
export async function syncRemoteSurvivalState(survival) {
  const user = requireCurrentUser();
  const ref = doc(db, 'players', user.uid);
  await updateDoc(ref, {
    survival: {
      v: 2,
      secondsRemaining: Math.max(0, Math.floor(Number(survival.secondsRemaining) || 0)),
      timerMode: String(survival.timerMode || 'oxygen'),
      totalActiveSeconds: Math.max(0, Math.floor(Number(survival.totalActiveSeconds) || 0)),
      actCheckpoint: survival.actCheckpoint || null,
    },
    lastVisitAt: Date.now(),
  });
  return { ok: true };
}

/**
 * Restaura o progresso remoto para o início de um Ato (checkpoint de Game Over).
 */
export async function restoreRemoteActCheckpoint(targetLevel) {
  const user = requireCurrentUser();
  const ref = doc(db, 'players', user.uid);
  const now = Date.now();
  await updateDoc(ref, {
    currentLevel: Number(targetLevel),
    act5Completed: false,
    lastVisitAt: now,
  });
  return { ok: true, currentLevel: Number(targetLevel) };
}

/**
 * Reinicia a jornada do operador de volta para a Fase 1 (permitido pela Rule Case 3).
 */
export async function resetRemoteProgress() {
  const user = requireCurrentUser();
  const ref = doc(db, 'players', user.uid);
  const now = Date.now();
  await updateDoc(ref, {
    currentLevel: 1,
    solvedLevels: [],
    prologueDone: false,
    act5Completed: false,
    attempts: 0,
    startedAt: now,
    lastVisitAt: now,
    completedAt: null,
    lastSubmittedKey: '',
    survival: null,
  });
  return { ok: true };
}
