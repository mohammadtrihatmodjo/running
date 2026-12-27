import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { buildRaceQuestionIds } from '../data/questions';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AvatarConfig,
  LeaderboardEntry,
  LocationId,
  PlayerAction,
  RacePlayer,
  RaceRoom,
  SubjectId,
  UserProfile,
} from '../types/game';

function sanitizeDisplayName(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  return (trimmed || 'Pelari Hebat').slice(0, 40);
}

function sanitizeColor(hex: string, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : fallback;
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export const DEFAULT_AVATAR: AvatarConfig = {
  displayName: 'Pelari Juara',
  characterType: 'girl',
  primaryColor: '#0EA5E9',
  accentColor: '#F59E0B',
  accessory: 'none',
};

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const fallbackName = sanitizeDisplayName(user.displayName || 'Siswa SMPLB');
    const profile: UserProfile = {
      uid: user.uid,
      displayName: fallbackName,
      characterType: DEFAULT_AVATAR.characterType,
      primaryColor: DEFAULT_AVATAR.primaryColor,
      accentColor: DEFAULT_AVATAR.accentColor,
      accessory: DEFAULT_AVATAR.accessory,
      totalWins: 0,
      totalCoins: 0,
      bestScore: 0,
      gamesPlayed: 0,
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, profile);
    return profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserAvatar(uid: string, avatar: AvatarConfig): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: sanitizeDisplayName(avatar.displayName),
      characterType: avatar.characterType,
      primaryColor: sanitizeColor(avatar.primaryColor, '#0EA5E9'),
      accentColor: sanitizeColor(avatar.accentColor, '#F59E0B'),
      accessory: avatar.accessory,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createRaceRoom(
  user: User,
  avatar: AvatarConfig,
  subject: SubjectId,
  location: LocationId = 'track'
): Promise<string> {
  const roomCode = generateRoomCode();
  const roomPath = `races/${roomCode}`;
  const playerPath = `races/${roomCode}/players/${user.uid}`;

  try {
    const cleanName = sanitizeDisplayName(avatar.displayName);
    const questionIds = buildRaceQuestionIds(subject);

    const roomPayload = {
      roomCode,
      hostUid: user.uid,
      hostName: cleanName,
      playerUids: [user.uid],
      guestUid: null,
      guestName: null,
      subject,
      location,
      status: 'waiting',
      questionIds,
      winnerUid: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const playerPayload = {
      uid: user.uid,
      raceId: roomCode,
      role: 'host',
      slot: 0,
      displayName: cleanName,
      characterType: avatar.characterType,
      primaryColor: sanitizeColor(avatar.primaryColor, '#0EA5E9'),
      accentColor: sanitizeColor(avatar.accentColor, '#F59E0B'),
      accessory: avatar.accessory,
      ready: true,
      questionIndex: 0,
      trackProgress: 0,
      score: 0,
      coins: 0,
      streak: 0,
      boostActive: false,
      lastAction: 'idle',
      finishedAtMs: 0,
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'races', roomCode), roomPayload);
    await setDoc(doc(db, 'races', roomCode, 'players', user.uid), playerPayload);
    return roomCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${roomPath} | ${playerPath}`);
  }
}

export async function joinRaceRoom(
  user: User,
  avatar: AvatarConfig,
  rawCode: string
): Promise<string> {
  const roomCode = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12);
  if (roomCode.length < 4) {
    throw new Error('Kode ruang minimal 4 karakter.');
  }

  const roomPath = `races/${roomCode}`;
  try {
    const cleanName = sanitizeDisplayName(avatar.displayName);
    const roomRef = doc(db, 'races', roomCode);

    const assignedSlot = await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        throw new Error('Ruang lomba tidak ditemukan. Periksa kembali kode ruang.');
      }

      const room = snap.data() as RaceRoom;
      const existingUids =
        Array.isArray(room.playerUids) && room.playerUids.length > 0
          ? room.playerUids
          : room.guestUid
          ? [room.hostUid, room.guestUid]
          : [room.hostUid];

      const existingIdx = existingUids.indexOf(user.uid);
      if (existingIdx >= 0) {
        return existingIdx;
      }

      if (room.status !== 'waiting') {
        throw new Error('Lomba di ruang ini sudah dimulai atau selesai.');
      }

      if (existingUids.length >= 4) {
        throw new Error('Ruang lomba ini sudah penuh (maksimal 4 pemain).');
      }

      const nextUids = [...existingUids, user.uid];
      const patch: Record<string, unknown> = {
        playerUids: nextUids,
        updatedAt: serverTimestamp(),
      };
      if (!room.guestUid) {
        patch.guestUid = user.uid;
        patch.guestName = cleanName;
      }
      tx.update(roomRef, patch);
      return nextUids.length - 1;
    });

    const playerRef = doc(db, 'races', roomCode, 'players', user.uid);
    const playerSnap = await getDoc(playerRef);
    if (!playerSnap.exists()) {
      await setDoc(playerRef, {
        uid: user.uid,
        raceId: roomCode,
        role: assignedSlot === 0 ? 'host' : 'guest',
        slot: assignedSlot,
        displayName: cleanName,
        characterType: avatar.characterType,
        primaryColor: sanitizeColor(avatar.primaryColor, '#0EA5E9'),
        accentColor: sanitizeColor(avatar.accentColor, '#F59E0B'),
        accessory: avatar.accessory,
        ready: true,
        questionIndex: 0,
        trackProgress: 0,
        score: 0,
        coins: 0,
        streak: 0,
        boostActive: false,
        lastAction: 'idle',
        finishedAtMs: 0,
        updatedAt: serverTimestamp(),
      });
    }

    return roomCode;
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('Ruang') ||
        error.message.includes('Kode') ||
        error.message.includes('Lomba'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, roomPath);
  }
}

export function subscribeWaitingRooms(callback: (rooms: RaceRoom[]) => void): () => void {
  const path = 'races';
  const q = query(collection(db, 'races'), where('status', '==', 'waiting'), limit(10));
  return onSnapshot(
    q,
    (snapshot) => {
      const rooms = snapshot.docs
        .map((d) => d.data() as RaceRoom)
        .filter((r) => {
          const count = Array.isArray(r.playerUids)
            ? r.playerUids.length
            : r.guestUid
            ? 2
            : 1;
          return count < 4;
        });
      callback(rooms);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeRaceRoom(
  roomCode: string,
  callback: (room: RaceRoom | null) => void
): () => void {
  const path = `races/${roomCode}`;
  return onSnapshot(
    doc(db, 'races', roomCode),
    (snapshot) => {
      callback(snapshot.exists() ? (snapshot.data() as RaceRoom) : null);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribeRacePlayer(
  roomCode: string,
  playerUid: string,
  callback: (player: RacePlayer | null) => void
): () => void {
  const path = `races/${roomCode}/players/${playerUid}`;
  return onSnapshot(
    doc(db, 'races', roomCode, 'players', playerUid),
    (snapshot) => {
      callback(snapshot.exists() ? (snapshot.data() as RacePlayer) : null);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function updatePlayerAppearanceInRoom(
  roomCode: string,
  uid: string,
  avatar: AvatarConfig,
  ready: boolean
): Promise<void> {
  const path = `races/${roomCode}/players/${uid}`;
  try {
    await updateDoc(doc(db, 'races', roomCode, 'players', uid), {
      displayName: sanitizeDisplayName(avatar.displayName),
      characterType: avatar.characterType,
      primaryColor: sanitizeColor(avatar.primaryColor, '#0EA5E9'),
      accentColor: sanitizeColor(avatar.accentColor, '#F59E0B'),
      accessory: avatar.accessory,
      ready,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function startRaceInRoom(
  roomCode: string,
  status: 'countdown' | 'racing'
): Promise<void> {
  const path = `races/${roomCode}`;
  try {
    await updateDoc(doc(db, 'races', roomCode), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelWaitingRoom(roomCode: string): Promise<void> {
  const path = `races/${roomCode}`;
  try {
    await deleteDoc(doc(db, 'races', roomCode));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncPlayerRaceProgress(
  roomCode: string,
  uid: string,
  patch: {
    questionIndex: number;
    trackProgress: number;
    score: number;
    coins: number;
    streak: number;
    boostActive: boolean;
    lastAction: PlayerAction;
    finishedAtMs: number;
  }
): Promise<void> {
  const path = `races/${roomCode}/players/${uid}`;
  try {
    await updateDoc(doc(db, 'races', roomCode, 'players', uid), {
      questionIndex: Math.min(8, Math.max(0, Math.round(patch.questionIndex))),
      trackProgress: Math.min(100, Math.max(0, Math.round(patch.trackProgress))),
      score: Math.min(50000, Math.max(0, Math.round(patch.score))),
      coins: Math.min(500, Math.max(0, Math.round(patch.coins))),
      streak: Math.min(20, Math.max(0, Math.round(patch.streak))),
      boostActive: patch.boostActive,
      lastAction: patch.lastAction,
      finishedAtMs: Math.min(3600000, Math.max(0, Math.round(patch.finishedAtMs))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function finishDuelRace(
  roomCode: string,
  user: User,
  avatar: AvatarConfig,
  subject: SubjectId,
  finalStats: {
    score: number;
    coins: number;
    correctCount: number;
    elapsedMs: number;
  },
  isFirstFinisher: boolean
): Promise<void> {
  const batch = writeBatch(db);
  const playerRef = doc(db, 'races', roomCode, 'players', user.uid);
  const roomRef = doc(db, 'races', roomCode);
  const entryId = `${roomCode}_${user.uid}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const leaderRef = doc(db, 'leaderboard', entryId);

  batch.update(playerRef, {
    questionIndex: 8,
    trackProgress: 100,
    score: Math.min(50000, Math.max(0, Math.round(finalStats.score))),
    coins: Math.min(500, Math.max(0, Math.round(finalStats.coins))),
    boostActive: false,
    lastAction: 'finished',
    finishedAtMs: Math.min(3600000, Math.max(500, Math.round(finalStats.elapsedMs))),
    updatedAt: serverTimestamp(),
  });

  if (isFirstFinisher) {
    batch.update(roomRef, {
      status: 'finished',
      winnerUid: user.uid,
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(leaderRef, {
    uid: user.uid,
    displayName: sanitizeDisplayName(avatar.displayName),
    characterType: avatar.characterType,
    primaryColor: sanitizeColor(avatar.primaryColor, '#0EA5E9'),
    score: Math.min(50000, Math.max(0, Math.round(finalStats.score))),
    coins: Math.min(500, Math.max(0, Math.round(finalStats.coins))),
    correctCount: Math.min(8, Math.max(0, Math.round(finalStats.correctCount))),
    elapsedMs: Math.min(3600000, Math.max(500, Math.round(finalStats.elapsedMs))),
    subject,
    isWin: isFirstFinisher,
    mode: 'duel',
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    await incrementUserStats(user.uid, finalStats.score, finalStats.coins, isFirstFinisher);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `races/${roomCode}`);
  }
}

export async function recordSoloFinish(
  user: User,
  avatar: AvatarConfig,
  subject: SubjectId,
  finalStats: {
    score: number;
    coins: number;
    correctCount: number;
    elapsedMs: number;
  }
): Promise<void> {
  const entryId = `SOLO_${Date.now()}_${user.uid.slice(0, 12)}`.replace(/[^a-zA-Z0-9_-]/g, '_');
  const path = `leaderboard/${entryId}`;
  try {
    await setDoc(doc(db, 'leaderboard', entryId), {
      uid: user.uid,
      displayName: sanitizeDisplayName(avatar.displayName),
      characterType: avatar.characterType,
      primaryColor: sanitizeColor(avatar.primaryColor, '#0EA5E9'),
      score: Math.min(50000, Math.max(0, Math.round(finalStats.score))),
      coins: Math.min(500, Math.max(0, Math.round(finalStats.coins))),
      correctCount: Math.min(8, Math.max(0, Math.round(finalStats.correctCount))),
      elapsedMs: Math.min(3600000, Math.max(500, Math.round(finalStats.elapsedMs))),
      subject,
      isWin: true,
      mode: 'solo',
      createdAt: serverTimestamp(),
    });
    await incrementUserStats(user.uid, finalStats.score, finalStats.coins, false);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

async function incrementUserStats(
  uid: string,
  score: number,
  coins: number,
  isWin: boolean
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const prev = snap.data() as UserProfile;
    await updateDoc(ref, {
      totalWins: Math.min(100000, (prev.totalWins || 0) + (isWin ? 1 : 0)),
      totalCoins: Math.min(10000000, (prev.totalCoins || 0) + Math.max(0, Math.round(coins))),
      bestScore: Math.min(50000, Math.max(prev.bestScore || 0, Math.round(score))),
      gamesPlayed: Math.min(100000, (prev.gamesPlayed || 0) + 1),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeLeaderboard(
  callback: (entries: LeaderboardEntry[]) => void
): () => void {
  const path = 'leaderboard';
  const q = query(
    collection(db, 'leaderboard'),
    where('score', '>=', 0),
    orderBy('score', 'desc'),
    limit(20)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as LeaderboardEntry),
      }));
      callback(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}
