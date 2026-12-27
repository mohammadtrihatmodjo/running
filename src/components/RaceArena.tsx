import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Coins,
  Copy,
  Flag,
  Play,
  RefreshCw,
  Sparkles,
  Trophy,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  buildDualQuestionDecks,
  buildRaceQuestionIds,
  LOCATION_OPTIONS,
  pickNextUnseenQuestion,
} from '../data/questions';
import {
  cancelWaitingRoom,
  finishDuelRace,
  recordSoloFinish,
  startRaceInRoom,
  subscribeRacePlayer,
  subscribeRaceRoom,
  syncPlayerRaceProgress,
} from '../services/raceService';
import { CHARACTER_OPTIONS } from '../three/characterBuilder';
import RaceTrackCanvas, { PlayerSimControl } from '../three/RaceTrackCanvas';
import {
  AccessibilitySettings,
  AvatarConfig,
  LocationId,
  PlayerAction,
  Question,
  RacePlayer,
  RaceRoom,
  SubjectId,
} from '../types/game';
import { triggerHaptic } from '../utils/haptics';
import {
  playBoostSound,
  playCoinSound,
  playCorrectSound,
  playFinishSound,
  playTrapSound,
  playWrongSound,
  unlockAudio,
} from '../utils/soundEffects';

interface RaceArenaProps {
  mode: 'duel' | 'local2p' | 'solo';
  roomCode?: string;
  soloSubject?: SubjectId;
  selectedLocation?: LocationId;
  user: User;
  avatar: AvatarConfig;
  p2Avatar?: AvatarConfig;
  accessibility: AccessibilitySettings;
  onExit: () => void;
  onOpenLeaderboard: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface RunnerRuntime {
  lane: -1 | 0 | 1;
  jumpTrigger: number;
  resetSignal: number;
  trackProgress: number;
  isAtGate: boolean;
  isFallen: boolean;
  questionIndex: number;
  replacementOffset: number;
  isReplacement: boolean;
  score: number;
  coins: number;
  streak: number;
  boostActive: boolean;
  stumbling: boolean;
  finished: boolean;
  elapsedMs: number;
  feedback: {
    type: 'correct' | 'wrong' | 'boost';
    message: string;
    detail?: string;
  } | null;
}

function initialRunner(): RunnerRuntime {
  return {
    lane: 0,
    jumpTrigger: 0,
    resetSignal: 0,
    trackProgress: 0,
    isAtGate: false,
    isFallen: false,
    questionIndex: 0,
    replacementOffset: 0,
    isReplacement: false,
    score: 0,
    coins: 0,
    streak: 0,
    boostActive: false,
    stumbling: false,
    finished: false,
    elapsedMs: 0,
    feedback: null,
  };
}

export default function RaceArena({
  mode,
  roomCode,
  soloSubject = 'all',
  selectedLocation = 'track',
  user,
  avatar,
  p2Avatar,
  accessibility,
  onExit,
  onOpenLeaderboard,
}: RaceArenaProps) {
  const [room, setRoom] = useState<RaceRoom | null>(null);
  const [onlinePlayers, setOnlinePlayers] = useState<Record<string, RacePlayer>>({});
  const [copiedCode, setCopiedCode] = useState(false);

  const [localDecks] = useState(() => buildDualQuestionDecks(soloSubject));
  const [soloQuestionIds] = useState<string[]>(() =>
    mode === 'solo' ? buildRaceQuestionIds(soloSubject).slice(0, 16) : []
  );

  const [countdownNum, setCountdownNum] = useState<number | null>(
    mode === 'solo' || mode === 'local2p' ? 3 : null
  );
  const [raceStartedAt, setRaceStartedAt] = useState<number | null>(null);
  const [globalElapsedMs, setGlobalElapsedMs] = useState<number>(0);

  const [p1State, setP1State] = useState<RunnerRuntime>(initialRunner);
  const [p2State, setP2State] = useState<RunnerRuntime>(initialRunner);
  const [p1Question, setP1Question] = useState<Question | null>(null);
  const [p2Question, setP2Question] = useState<Question | null>(null);

  const [runToast, setRunToast] = useState<{
    id: number;
    tone: 'gold' | 'blue' | 'cyan' | 'trap';
    text: string;
  } | null>(null);

  const [winnerLabel, setWinnerLabel] = useState<string | null>(null);
  const [finishSaved, setFinishSaved] = useState<boolean>(false);

  const p1Ref = useRef(p1State);
  p1Ref.current = p1State;
  const p2Ref = useRef(p2State);
  p2Ref.current = p2State;
  const raceStartRef = useRef(raceStartedAt);
  raceStartRef.current = raceStartedAt;

  const p1ShownAtRef = useRef<number>(Date.now());
  const p2ShownAtRef = useRef<number>(Date.now());
  const p1UsedIdsRef = useRef<Set<string>>(new Set());
  const p2UsedIdsRef = useRef<Set<string>>(new Set());
  const timersRef = useRef<{
    p1Boost?: number;
    p1Stumble?: number;
    p1Fall?: number;
    p2Boost?: number;
    p2Stumble?: number;
    p2Fall?: number;
    toast?: number;
  }>({});
  const lastSyncMsRef = useRef<number>(0);
  const prevOppIdxMapRef = useRef<Record<string, number>>({});

  // Subscribe to Firestore room in online mode (up to 4 players)
  useEffect(() => {
    if (mode !== 'duel' || !roomCode) return;
    const unsubRoom = subscribeRaceRoom(roomCode, setRoom);
    return () => unsubRoom();
  }, [mode, roomCode]);

  const roomPlayerUids = useMemo(() => {
    if (mode !== 'duel' || !room) return [] as string[];
    if (Array.isArray(room.playerUids) && room.playerUids.length > 0) {
      return room.playerUids.slice(0, 4);
    }
    return [room.hostUid, ...(room.guestUid ? [room.guestUid] : [])];
  }, [mode, room]);

  const roomPlayerUidsKey = roomPlayerUids.join('|');

  useEffect(() => {
    if (mode !== 'duel' || !roomCode || roomPlayerUids.length === 0) return;
    const unsubs = roomPlayerUids.map((uid) =>
      subscribeRacePlayer(roomCode, uid, (p) => {
        if (!p) return;
        setOnlinePlayers((prev) => ({ ...prev, [uid]: p }));
      })
    );
    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [mode, roomCode, roomPlayerUidsKey]);

  const isHost = mode !== 'duel' || room?.hostUid === user.uid;
  const mySlot = useMemo(() => {
    if (mode !== 'duel') return 0;
    const idx = roomPlayerUids.indexOf(user.uid);
    return idx >= 0 ? idx : 0;
  }, [mode, roomPlayerUids, user.uid]);

  const remoteOpponents = useMemo(() => {
    if (mode !== 'duel') return [] as RacePlayer[];
    return roomPlayerUids
      .filter((uid) => uid !== user.uid)
      .map((uid, idx) => {
        const p = onlinePlayers[uid];
        if (!p) return null;
        return typeof p.slot === 'number' ? p : { ...p, slot: roomPlayerUids.indexOf(uid) >= 0 ? roomPlayerUids.indexOf(uid) : idx + 1 };
      })
      .filter((p): p is RacePlayer => p !== null);
  }, [mode, roomPlayerUids, onlinePlayers, user.uid]);

  const opponentPlayer = remoteOpponents[0] ?? null;

  useEffect(() => {
    if (mode !== 'duel' || remoteOpponents.length === 0) return;
    remoteOpponents.forEach((opp) => {
      const prevIdx = prevOppIdxMapRef.current[opp.uid] ?? 0;
      if (opp.questionIndex > prevIdx && opp.questionIndex > p1State.questionIndex && opp.questionIndex < 8) {
        triggerHaptic(
          'opponent',
          accessibility.vibrationEnabled,
          `${opp.displayName} melewati Gerbang ${opp.questionIndex}!`
        );
      }
      prevOppIdxMapRef.current[opp.uid] = opp.questionIndex;
    });
  }, [mode, remoteOpponents, p1State.questionIndex, accessibility.vibrationEnabled]);

  // Countdown handling
  useEffect(() => {
    if (mode === 'duel') {
      if (room?.status === 'countdown') {
        setCountdownNum(3);
      } else if (room?.status === 'racing' && raceStartedAt === null) {
        setCountdownNum(null);
        setRaceStartedAt(Date.now());
        triggerHaptic('start', accessibility.vibrationEnabled);
      }
    }
  }, [mode, room?.status, raceStartedAt, accessibility.vibrationEnabled]);

  useEffect(() => {
    if (countdownNum === null) return;
    if (countdownNum > 0) {
      triggerHaptic('tap', accessibility.vibrationEnabled, `Bersiap: ${countdownNum}`);
      const t = window.setTimeout(() => setCountdownNum((n) => (n !== null ? n - 1 : null)), 850);
      return () => window.clearTimeout(t);
    } else {
      setCountdownNum(null);
      setRaceStartedAt(Date.now());
      triggerHaptic('start', accessibility.vibrationEnabled);
      if (mode === 'duel' && isHost && roomCode && room?.status === 'countdown') {
        void startRaceInRoom(roomCode, 'racing');
      }
    }
  }, [countdownNum, mode, isHost, roomCode, room?.status, accessibility.vibrationEnabled]);

  const anyFinished =
    mode === 'local2p' ? p1State.finished || p2State.finished : p1State.finished;

  useEffect(() => {
    if (!raceStartedAt || anyFinished) return;
    const id = window.setInterval(() => {
      setGlobalElapsedMs(Date.now() - raceStartedAt);
    }, 100);
    return () => window.clearInterval(id);
  }, [raceStartedAt, anyFinished]);

  useEffect(() => {
    return () => {
      Object.values(timersRef.current).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const showRunToast = useCallback(
    (tone: 'gold' | 'blue' | 'cyan' | 'trap', text: string) => {
      setRunToast({ id: Date.now() + Math.random(), tone, text });
      window.clearTimeout(timersRef.current.toast);
      timersRef.current.toast = window.setTimeout(() => setRunToast(null), 1500);
    },
    []
  );

  // Distinct Question Decks so up to 4 players NEVER get identical questions!
  const p1DeckIds = useMemo(() => {
    if (mode === 'duel') {
      const ids = room?.questionIds ?? [];
      if (ids.length >= 48) {
        const start = mySlot * 12;
        return ids.slice(start, start + 12);
      }
      return isHost ? ids.slice(0, 16) : ids.slice(16, 32);
    }
    if (mode === 'local2p') return localDecks.p1Ids;
    return soloQuestionIds;
  }, [mode, room?.questionIds, mySlot, isHost, localDecks.p1Ids, soloQuestionIds]);

  const p2DeckIds = useMemo(() => {
    if (mode === 'duel') {
      const ids = room?.questionIds ?? [];
      if (ids.length >= 48) {
        const myStart = mySlot * 12;
        return [...ids.slice(0, myStart), ...ids.slice(myStart + 12)];
      }
      return isHost ? ids.slice(16, 32) : ids.slice(0, 16);
    }
    return localDecks.p2Ids;
  }, [mode, room?.questionIds, mySlot, isHost, localDecks.p2Ids]);

  const activeSubject: SubjectId = mode === 'duel' ? room?.subject ?? 'all' : soloSubject;

  const isRacing =
    (mode === 'duel' && room?.status === 'racing' && !p1State.finished) ||
    ((mode === 'solo' || mode === 'local2p') && countdownNum === null && !anyFinished);

  const pushDuelSync = useCallback(
    (patch: {
      questionIndex: number;
      trackProgress: number;
      score: number;
      coins: number;
      streak: number;
      boostActive: boolean;
      lastAction: PlayerAction;
      finishedAtMs?: number;
    }) => {
      if (mode !== 'duel' || !roomCode) return;
      void syncPlayerRaceProgress(roomCode, user.uid, {
        questionIndex: patch.questionIndex,
        trackProgress: patch.trackProgress,
        score: patch.score,
        coins: patch.coins,
        streak: patch.streak,
        boostActive: patch.boostActive,
        lastAction: patch.lastAction,
        finishedAtMs: patch.finishedAtMs ?? 0,
      });
    },
    [mode, roomCode, user.uid]
  );

  const makePlayerActions = useCallback(
    (playerTag: 'p1' | 'p2') => {
      const isP1 = playerTag === 'p1';
      const setSt = isP1 ? setP1State : setP2State;
      const getRef = () => (isP1 ? p1Ref.current : p2Ref.current);
      const shownAtRef = isP1 ? p1ShownAtRef : p2ShownAtRef;
      const label = isP1
        ? mode === 'local2p'
          ? avatar.displayName || 'Pemain 1'
          : 'Kamu'
        : p2Avatar?.displayName || 'Pemain 2';

      const setQuestionState = isP1 ? setP1Question : setP2Question;
      const usedIdsRef = isP1 ? p1UsedIdsRef : p2UsedIdsRef;
      const myDeck = isP1 ? p1DeckIds : p2DeckIds;
      const otherDeckSet = new Set(isP1 ? p2DeckIds : p1DeckIds);

      const dealFreshQuestion = (gateIdx: number) => {
        const prefDiff: 1 | 2 | 3 = gateIdx < 3 ? 1 : gateIdx < 6 ? 2 : 3;
        const nextQ = pickNextUnseenQuestion(
          activeSubject,
          myDeck,
          usedIdsRef.current,
          prefDiff,
          otherDeckSet
        );
        setQuestionState(nextQ);
      };

      const activateBoost = (ms = 3200) => {
        setSt((s) => ({ ...s, boostActive: true }));
        const key = isP1 ? 'p1Boost' : 'p2Boost';
        window.clearTimeout(timersRef.current[key]);
        timersRef.current[key] = window.setTimeout(() => {
          setSt((s) => ({ ...s, boostActive: false }));
        }, ms);
      };

      const onProgressTick = (pct: number) => {
        setSt((s) => ({ ...s, trackProgress: pct }));
        if (isP1 && mode === 'duel') {
          const now = Date.now();
          if (now - lastSyncMsRef.current >= 700) {
            lastSyncMsRef.current = now;
            const cur = getRef();
            pushDuelSync({
              questionIndex: cur.questionIndex,
              trackProgress: pct,
              score: cur.score,
              coins: cur.coins,
              streak: cur.streak,
              boostActive: cur.boostActive,
              lastAction: 'idle',
            });
          }
        }
      };

      const onEnterGate = (gateIdx: number) => {
        const cur = getRef();
        if (cur.isAtGate || cur.isFallen) return;
        shownAtRef.current = Date.now();
        dealFreshQuestion(gateIdx);
        setSt((s) => ({ ...s, isAtGate: true, feedback: null }));
        triggerHaptic(
          'gate',
          accessibility.vibrationEnabled,
          `${label}: Memasuki Gerbang Soal ${gateIdx + 1}!`
        );
      };

      const onReachFinish = () => {
        const cur = getRef();
        if (cur.finished) return;
        const finalElapsed = Math.max(500, Date.now() - (raceStartRef.current ?? Date.now()));

        if (mode === 'local2p') {
          const otherFinished = isP1 ? p2Ref.current.finished : p1Ref.current.finished;
          const won = !otherFinished;
          const totalFinalScore = cur.score + cur.coins * 10 + (won ? 200 : 80);
          setSt((s) => ({
            ...s,
            trackProgress: 100,
            finished: true,
            elapsedMs: finalElapsed,
            score: totalFinalScore,
          }));
          if (won) {
            setWinnerLabel(`${label} Menang Duel 1 Layar! 🏆`);
            playFinishSound(accessibility.soundEnabled);
            triggerHaptic('finish', accessibility.vibrationEnabled);
            const winAvatar = isP1 ? avatar : p2Avatar ?? avatar;
            void recordSoloFinish(user, winAvatar, soloSubject, {
              score: totalFinalScore,
              coins: cur.coins,
              correctCount: 8,
              elapsedMs: finalElapsed,
            }).then(() => setFinishSaved(true));
          }
          return;
        }

        const alreadyFinishedCount =
          mode === 'duel'
            ? remoteOpponents.filter(
                (o) => o.lastAction === 'finished' || o.trackProgress >= 100
              ).length
            : 0;
        const firstFinisher = mode === 'solo' || (!room?.winnerUid && alreadyFinishedCount === 0);
        const rank = firstFinisher ? 1 : alreadyFinishedCount + 1;
        const bonusByRank = rank === 1 ? 200 : rank === 2 ? 120 : rank === 3 ? 80 : 50;
        const totalFinalScore = cur.score + cur.coins * 10 + bonusByRank;
        setSt((s) => ({
          ...s,
          trackProgress: 100,
          finished: true,
          elapsedMs: finalElapsed,
          score: totalFinalScore,
        }));
        setWinnerLabel(
          mode === 'solo'
            ? 'Garis Finis Tercapai!'
            : rank === 1
            ? 'Juara 1! Kamu Menang! 🏆'
            : rank === 2
            ? 'Finis Ke-2! Hebat! 🥈'
            : rank === 3
            ? 'Finis Ke-3! Mantap! 🥉'
            : `Finis Ke-${rank}! Keren!`
        );
        playFinishSound(accessibility.soundEnabled);
        triggerHaptic('finish', accessibility.vibrationEnabled);

        if (mode === 'duel' && roomCode) {
          void finishDuelRace(
            roomCode,
            user,
            avatar,
            room?.subject ?? 'all',
            {
              score: totalFinalScore,
              coins: cur.coins,
              correctCount: 8,
              elapsedMs: finalElapsed,
            },
            firstFinisher
          ).then(() => setFinishSaved(true));
        } else {
          void recordSoloFinish(user, avatar, soloSubject, {
            score: totalFinalScore,
            coins: cur.coins,
            correctCount: 8,
            elapsedMs: finalElapsed,
          }).then(() => setFinishSaved(true));
        }
      };

      const onCollectCoin = () => {
        setSt((s) => {
          const nextC = s.coins + 1;
          const nextS = s.score + 25;
          if (isP1 && mode === 'duel') {
            pushDuelSync({
              questionIndex: s.questionIndex,
              trackProgress: s.trackProgress,
              score: nextS,
              coins: nextC,
              streak: s.streak,
              boostActive: s.boostActive,
              lastAction: 'coin',
            });
          }
          return { ...s, coins: nextC, score: nextS };
        });
        playCoinSound(accessibility.soundEnabled);
        showRunToast('gold', `🪙 ${label}: +1 Koin & +25 Poin!`);
        triggerHaptic('coin', accessibility.vibrationEnabled);
      };

      const onCollectPointOrb = () => {
        setSt((s) => {
          const nextS = s.score + 50;
          if (isP1 && mode === 'duel') {
            pushDuelSync({
              questionIndex: s.questionIndex,
              trackProgress: s.trackProgress,
              score: nextS,
              coins: s.coins,
              streak: s.streak,
              boostActive: s.boostActive,
              lastAction: 'coin',
            });
          }
          return { ...s, score: nextS };
        });
        playCoinSound(accessibility.soundEnabled);
        showRunToast('blue', `💎 ${label}: +50 Poin!`);
        triggerHaptic('coin', accessibility.vibrationEnabled);
      };

      const onCollectTrackBoost = () => {
        activateBoost(3200);
        setSt((s) => {
          const nextS = s.score + 40;
          if (isP1 && mode === 'duel') {
            pushDuelSync({
              questionIndex: s.questionIndex,
              trackProgress: s.trackProgress,
              score: nextS,
              coins: s.coins,
              streak: s.streak,
              boostActive: true,
              lastAction: 'boost',
            });
          }
          return { ...s, score: nextS };
        });
        playBoostSound(accessibility.soundEnabled);
        showRunToast('cyan', `⚡ ${label}: Booster Kecepatan!`);
        triggerHaptic('boost', accessibility.vibrationEnabled);
      };

      const onHitTrap = (trapType: 'banana' | 'mousetrap' | 'log' | 'rock') => {
        const cur = getRef();
        if (cur.isFallen || cur.finished) return;
        setQuestionState(null);
        setSt((s) => ({
          ...s,
          isFallen: true,
          boostActive: false,
          streak: 0,
          isAtGate: false,
        }));
        const msg =
          trapType === 'banana'
            ? `🍌 ${label} Terpeleset Kulit Pisang! Ulang dari Awal!`
            : trapType === 'mousetrap'
            ? `🪤 ${label} Kena Jebakan Tikus! Ulang dari Awal!`
            : trapType === 'log'
            ? `🪵 ${label} Tersandung Batang Kayu! Ulang dari Awal!`
            : `🪨 ${label} Menabrak Batu Besar! Ulang dari Awal!`;
        playTrapSound(accessibility.soundEnabled);
        showRunToast('trap', msg);
        triggerHaptic('slipped', accessibility.vibrationEnabled, msg);

        if (isP1 && mode === 'duel') {
          pushDuelSync({
            questionIndex: 0,
            trackProgress: 0,
            score: cur.score,
            coins: cur.coins,
            streak: 0,
            boostActive: false,
            lastAction: 'slipped',
          });
        }

        const fallKey = isP1 ? 'p1Fall' : 'p2Fall';
        window.clearTimeout(timersRef.current[fallKey]);
        timersRef.current[fallKey] = window.setTimeout(() => {
          setSt((s) => ({
            ...s,
            isFallen: false,
            questionIndex: 0,
            trackProgress: 0,
            lane: 0,
            isReplacement: false,
            feedback: null,
            resetSignal: s.resetSignal + 1,
          }));
          triggerHaptic('start', accessibility.vibrationEnabled, `${label} Lari Lagi dari Start!`);
        }, 1350);
      };

      const steerLeft = () => {
        unlockAudio();
        const cur = getRef();
        if (!isRacing || cur.isAtGate || cur.isFallen) return;
        setSt((s) => ({ ...s, lane: s.lane > -1 ? ((s.lane - 1) as -1 | 0 | 1) : -1 }));
        triggerHaptic('tap', accessibility.vibrationEnabled);
      };

      const steerRight = () => {
        unlockAudio();
        const cur = getRef();
        if (!isRacing || cur.isAtGate || cur.isFallen) return;
        setSt((s) => ({ ...s, lane: s.lane < 1 ? ((s.lane + 1) as -1 | 0 | 1) : 1 }));
        triggerHaptic('tap', accessibility.vibrationEnabled);
      };

      const jump = () => {
        unlockAudio();
        const cur = getRef();
        if (!isRacing || cur.isAtGate || cur.isFallen) return;
        setSt((s) => ({ ...s, jumpTrigger: s.jumpTrigger + 1 }));
        triggerHaptic('tap', accessibility.vibrationEnabled);
      };

      const manualTurbo = () => {
        unlockAudio();
        const cur = getRef();
        if (!isRacing || cur.isAtGate || cur.isFallen || cur.coins < 3 || cur.boostActive) return;
        const nextCoins = cur.coins - 3;
        const nextScore = cur.score + 75;
        setSt((s) => ({ ...s, coins: nextCoins, score: nextScore }));
        activateBoost(3600);
        playBoostSound(accessibility.soundEnabled);
        showRunToast('cyan', `⚡ ${label}: Turbo Aktif! +75 Poin`);
        triggerHaptic('boost', accessibility.vibrationEnabled);
        if (isP1 && mode === 'duel') {
          pushDuelSync({
            questionIndex: cur.questionIndex,
            trackProgress: cur.trackProgress,
            score: nextScore,
            coins: nextCoins,
            streak: cur.streak,
            boostActive: true,
            lastAction: 'boost',
          });
        }
      };

      const swapQuestion = () => {
        unlockAudio();
        const cur = getRef();
        if (!isRacing || !cur.isAtGate || cur.finished) return;
        shownAtRef.current = Date.now();
        dealFreshQuestion(cur.questionIndex);
        setSt((s) => ({
          ...s,
          isReplacement: true,
          replacementOffset: s.replacementOffset + 1,
          feedback: {
            type: 'wrong',
            message: '🔄 Soal Diganti! Jawab soal baru ini dengan benar.',
          },
        }));
        triggerHaptic('tap', accessibility.vibrationEnabled, 'Soal Diganti!');
      };

      const answerOption = (optIndex: number, q: Question | null) => {
        unlockAudio();
        const cur = getRef();
        if (!isRacing || !cur.isAtGate || cur.finished || !q) return;

        if (optIndex === q.correctIndex) {
          const answerTimeMs = Date.now() - shownAtRef.current;
          const speedBonus = answerTimeMs <= 6000 ? 50 : 20;
          const boostMult = cur.boostActive ? 30 : 0;
          const nextStreak = cur.streak + 1;
          const earnedCoins = answerTimeMs <= 6000 ? 2 : 1;
          const nextCoins = cur.coins + earnedCoins;
          const nextScore = cur.score + 100 + speedBonus + boostMult;
          const nextIdx = cur.questionIndex + 1;
          const streakBoost = nextStreak >= 2 && nextStreak % 2 === 0;

          if (streakBoost) activateBoost(3200);
          setQuestionState(null);

          setSt((s) => ({
            ...s,
            streak: nextStreak,
            coins: nextCoins,
            score: nextScore,
            questionIndex: nextIdx,
            isReplacement: false,
            isAtGate: false,
            feedback: null,
          }));

          playCorrectSound(accessibility.soundEnabled);
          if (streakBoost) playBoostSound(accessibility.soundEnabled);

          showRunToast(
            streakBoost ? 'cyan' : 'gold',
            streakBoost
              ? `✓ ${label} Buka Gerbang ${nextIdx}! ⚡ Turbo Streak!`
              : `✓ ${label} Buka Gerbang ${nextIdx}! +${earnedCoins} Koin`
          );
          triggerHaptic(streakBoost ? 'boost' : 'correct', accessibility.vibrationEnabled);

          if (isP1 && mode === 'duel') {
            pushDuelSync({
              questionIndex: nextIdx,
              trackProgress: cur.trackProgress,
              score: nextScore,
              coins: nextCoins,
              streak: nextStreak,
              boostActive: streakBoost || cur.boostActive,
              lastAction: 'correct',
            });
          }
        } else {
          const stKey = isP1 ? 'p1Stumble' : 'p2Stumble';
          dealFreshQuestion(cur.questionIndex);
          setSt((s) => ({
            ...s,
            streak: 0,
            stumbling: true,
            isReplacement: true,
            replacementOffset: s.replacementOffset + 1,
            feedback: {
              type: 'wrong',
              message: '✕ Kurang Tepat! Soal diganti — jawab benar untuk melaju.',
              detail: q.visualExplanation,
            },
          }));
          shownAtRef.current = Date.now();
          window.clearTimeout(timersRef.current[stKey]);
          timersRef.current[stKey] = window.setTimeout(() => {
            setSt((s) => ({ ...s, stumbling: false }));
          }, 650);
          playWrongSound(accessibility.soundEnabled);
          triggerHaptic('wrong', accessibility.vibrationEnabled);

          if (isP1 && mode === 'duel') {
            pushDuelSync({
              questionIndex: cur.questionIndex,
              trackProgress: cur.trackProgress,
              score: cur.score,
              coins: cur.coins,
              streak: 0,
              boostActive: false,
              lastAction: 'wrong',
            });
          }
        }
      };

      return {
        onProgressTick,
        onEnterGate,
        onReachFinish,
        onCollectCoin,
        onCollectPointOrb,
        onCollectTrackBoost,
        onHitTrap,
        steerLeft,
        steerRight,
        jump,
        manualTurbo,
        swapQuestion,
        answerOption,
      };
    },
    [
      accessibility.soundEnabled,
      accessibility.vibrationEnabled,
      activeSubject,
      avatar,
      mode,
      p1DeckIds,
      p2Avatar,
      p2DeckIds,
      pushDuelSync,
      remoteOpponents,
      room?.subject,
      room?.winnerUid,
      roomCode,
      showRunToast,
      soloSubject,
      user,
      isRacing,
    ]
  );

  const p1Actions = useMemo(() => makePlayerActions('p1'), [makePlayerActions]);
  const p2Actions = useMemo(() => makePlayerActions('p2'), [makePlayerActions]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isRacing || anyFinished) return;
      const k = e.key;

      if (mode === 'local2p') {
        // Player 1: A / D / W
        if (k.toLowerCase() === 'a') p1Actions.steerLeft();
        else if (k.toLowerCase() === 'd') p1Actions.steerRight();
        else if (k.toLowerCase() === 'w') p1Actions.jump();
        else if (k === '1') p1Actions.answerOption(0, p1Question);
        else if (k === '2') p1Actions.answerOption(1, p1Question);
        else if (k === '3') p1Actions.answerOption(2, p1Question);
        else if (k === '4') p1Actions.answerOption(3, p1Question);
        // Player 2: Arrows
        else if (k === 'ArrowLeft') {
          e.preventDefault();
          p2Actions.steerLeft();
        } else if (k === 'ArrowRight') {
          e.preventDefault();
          p2Actions.steerRight();
        } else if (k === 'ArrowUp') {
          e.preventDefault();
          p2Actions.jump();
        }
        return;
      }

      // Single player / online duel
      if (p1Ref.current.isAtGate) {
        const up = k.toUpperCase();
        if (up === 'A' || up === '1') p1Actions.answerOption(0, p1Question);
        else if (up === 'B' || up === '2') p1Actions.answerOption(1, p1Question);
        else if (up === 'C' || up === '3') p1Actions.answerOption(2, p1Question);
        else if (up === 'D' || up === '4') p1Actions.answerOption(3, p1Question);
      } else {
        if (k === 'ArrowLeft' || k.toLowerCase() === 'a') {
          e.preventDefault();
          p1Actions.steerLeft();
        } else if (k === 'ArrowRight' || k.toLowerCase() === 'd') {
          e.preventDefault();
          p1Actions.steerRight();
        } else if (k === 'ArrowUp' || k === ' ' || k.toLowerCase() === 'w') {
          e.preventDefault();
          p1Actions.jump();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isRacing, anyFinished, mode, p1Actions, p2Actions, p1Question]);

  const handleCopyCode = async () => {
    if (!roomCode) return;
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopiedCode(true);
      triggerHaptic('tap', accessibility.vibrationEnabled, 'Kode Ruang Disalin');
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleLeave = async () => {
    if (mode === 'duel' && isHost && roomCode && room?.status === 'waiting') {
      await cancelWaitingRoom(roomCode);
    }
    onExit();
  };

  const p1Sim: PlayerSimControl = {
    lane: p1State.lane,
    jumpTrigger: p1State.jumpTrigger,
    resetSignal: p1State.resetSignal,
    targetGateIndex: p1State.questionIndex,
    isAtGate: p1State.isAtGate,
    isFallen: p1State.isFallen,
    boosting: p1State.boostActive,
    stumbling: p1State.stumbling,
    onProgressTick: p1Actions.onProgressTick,
    onEnterGate: p1Actions.onEnterGate,
    onReachFinish: p1Actions.onReachFinish,
    onCollectCoin: p1Actions.onCollectCoin,
    onCollectPointOrb: p1Actions.onCollectPointOrb,
    onCollectTrackBoost: p1Actions.onCollectTrackBoost,
    onHitTrap: p1Actions.onHitTrap,
  };

  const p2Sim: PlayerSimControl = {
    lane: p2State.lane,
    jumpTrigger: p2State.jumpTrigger,
    resetSignal: p2State.resetSignal,
    targetGateIndex: p2State.questionIndex,
    isAtGate: p2State.isAtGate,
    isFallen: p2State.isFallen,
    boosting: p2State.boostActive,
    stumbling: p2State.stumbling,
    onProgressTick: p2Actions.onProgressTick,
    onEnterGate: p2Actions.onEnterGate,
    onReachFinish: p2Actions.onReachFinish,
    onCollectCoin: p2Actions.onCollectCoin,
    onCollectPointOrb: p2Actions.onCollectPointOrb,
    onCollectTrackBoost: p2Actions.onCollectTrackBoost,
    onHitTrap: p2Actions.onHitTrap,
  };

  const activeLocation: LocationId =
    mode === 'duel' ? room?.location ?? selectedLocation : selectedLocation;
  const locationLabel =
    LOCATION_OPTIONS.find((l) => l.id === activeLocation)?.label ?? 'Track Lari';

  const hc = accessibility.highContrast;
  const lt = accessibility.largeText;
  const opponentProgress = opponentPlayer?.trackProgress ?? 0;

  const renderGateQuestionCard = (
    st: RunnerRuntime,
    question: Question,
    actions: ReturnType<typeof makePlayerActions>,
    playerName: string,
    compact: boolean
  ) => (
    <div
      className={`pointer-events-auto rounded-2xl border-2 p-3.5 sm:p-4 shadow-2xl ${
        hc
          ? 'bg-slate-950/95 text-white border-amber-400'
          : 'bg-white/95 text-slate-900 border-sky-500'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-sky-600 text-white text-xs font-extrabold">
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            {compact ? `${playerName} · ` : ''}Gerbang {st.questionIndex + 1}/8
          </span>
          <span className="text-xl" aria-hidden="true">
            {question.visualEmoji}
          </span>
          <span className="text-xs font-bold text-sky-600">{question.subjectLabel}</span>
          {question.difficulty === 3 && (
            <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-xs font-bold">
              Tantangan Fokus
            </span>
          )}
          {st.isReplacement && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-xs font-bold">
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              Soal Pengganti
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={actions.swapQuestion}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
            hc
              ? 'border-slate-700 bg-slate-900 text-amber-300'
              : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <RefreshCw className="w-3 h-3" aria-hidden="true" />
          <span>Ganti Soal</span>
        </button>
      </div>

      {st.feedback && (
        <div
          role="status"
          aria-live="polite"
          className="mb-2 px-3 py-1.5 rounded-xl border bg-rose-50 border-rose-300 text-rose-900 flex items-center gap-2 text-xs font-semibold"
        >
          <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
          <span>{st.feedback.message}</span>
        </div>
      )}

      <h3
        className={`font-display font-bold leading-snug mb-2.5 ${
          compact
            ? lt
              ? 'text-base'
              : 'text-sm'
            : lt
            ? 'text-xl sm:text-2xl'
            : 'text-base sm:text-xl'
        }`}
      >
        {st.questionIndex + 1}. {question.prompt}
      </h3>

      <div className={`grid gap-2 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {question.options.map((opt, idx) => (
          <button
            key={`${question.id}_${idx}`}
            type="button"
            onClick={() => actions.answerOption(idx, question)}
            className={`flex items-center gap-2.5 text-left px-3 py-2.5 rounded-xl border font-semibold transition-colors cursor-pointer min-h-[44px] ${
              compact ? 'text-xs sm:text-sm' : lt ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
            } ${
              hc
                ? 'bg-slate-900 border-amber-400 text-white hover:bg-sky-800'
                : 'bg-slate-50 border-slate-300 text-slate-900 hover:bg-sky-50 hover:border-sky-500'
            }`}
          >
            <span className="w-7 h-7 rounded-lg bg-sky-600 text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
              {OPTION_LETTERS[idx]}
            </span>
            <span className="leading-snug">{opt}</span>
          </button>
        ))}
      </div>
    </div>
  );

  const renderSteerDeck = (
    st: RunnerRuntime,
    actions: ReturnType<typeof makePlayerActions>,
    playerTag: string,
    keyHint: string,
    compact: boolean
  ) => (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={`px-3 py-1 rounded-lg border text-xs font-semibold shadow-sm ${
          hc
            ? 'bg-slate-950/90 text-amber-300 border-amber-400'
            : 'bg-white/90 text-slate-700 border-slate-200'
        }`}
      >
        {compact ? `${playerTag} (${keyHint})` : `Hindari 🍌 & 🪤 · Menuju Gerbang ${Math.min(8, st.questionIndex + 1)}`}
      </div>
      <div
        className={`pointer-events-auto flex items-center gap-1.5 sm:gap-2 p-2 rounded-2xl border shadow-xl ${
          hc
            ? 'bg-slate-950/95 text-white border-amber-400'
            : 'bg-white/95 text-slate-900 border-slate-200'
        }`}
      >
        <button
          type="button"
          onClick={actions.steerLeft}
          aria-label={`${playerTag} Geser Kiri`}
          className="inline-flex items-center gap-1 px-3 sm:px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-95 text-white font-bold text-xs sm:text-sm cursor-pointer min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          <span>Kiri</span>
        </button>

        <button
          type="button"
          onClick={actions.jump}
          aria-label={`${playerTag} Lompat`}
          className="inline-flex items-center gap-1 px-3 sm:px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-extrabold text-xs sm:text-sm cursor-pointer min-h-[44px]"
        >
          <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          <span>Lompat</span>
        </button>

        <button
          type="button"
          onClick={actions.steerRight}
          aria-label={`${playerTag} Geser Kanan`}
          className="inline-flex items-center gap-1 px-3 sm:px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-95 text-white font-bold text-xs sm:text-sm cursor-pointer min-h-[44px]"
        >
          <span>Kanan</span>
          <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
        </button>

        {!compact && (
          <button
            type="button"
            onClick={actions.manualTurbo}
            disabled={st.coins < 3 || st.boostActive}
            className={`hidden sm:inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border font-bold text-xs min-h-[44px] ${
              st.coins >= 3 && !st.boostActive
                ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 border-cyan-600 cursor-pointer'
                : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
            }`}
          >
            <Zap className="w-4 h-4" aria-hidden="true" />
            <span>{st.boostActive ? 'Turbo Aktif' : 'Turbo (3 Koin)'}</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="relative w-full h-[calc(100vh-64px)] min-h-[640px] overflow-hidden select-none">
      {/* 3D Running Arena (Single or Split-Screen Dual Viewport!) */}
      <RaceTrackCanvas
        location={activeLocation}
        splitScreen={mode === 'local2p'}
        onlineFourPlayer={mode === 'duel'}
        mySlot={mySlot}
        isRacing={isRacing}
        p1Appearance={avatar}
        p1={p1Sim}
        p2Appearance={p2Avatar}
        p2={mode === 'local2p' ? p2Sim : undefined}
        opponentPlayer={opponentPlayer}
        opponentProgress={opponentProgress}
        opponentBoosting={opponentPlayer?.boostActive ?? false}
        remoteOpponents={remoteOpponents}
      />

      {/* Top Race HUD */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 z-20">
        <div
          className={`pointer-events-auto flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border shadow-md ${
            hc
              ? 'bg-slate-950/95 text-white border-amber-400'
              : 'bg-white/95 text-slate-900 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleLeave}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                hc
                  ? 'border-slate-700 hover:bg-slate-800 text-white'
                  : 'border-slate-200 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>

            <div className="text-xs sm:text-sm font-semibold">
              <span className="text-sky-600 font-bold">{locationLabel}</span>
              <span className="mx-2 opacity-40">·</span>
              <span className="font-mono-num">{(globalElapsedMs / 1000).toFixed(1)}d</span>
            </div>
          </div>

          {/* Progress Bars (1, 2, or up to 4 online players) */}
          <div className="flex-1 min-w-[210px] max-w-md flex flex-col gap-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold truncate w-24 text-sky-600">
                {avatar.displayName || 'Pemain 1'}
              </span>
              <div className="flex-1 h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-sky-600 transition-all duration-200"
                  style={{ width: `${p1State.trackProgress}%` }}
                />
              </div>
              <span className="font-mono-num font-bold w-12 text-right">
                {p1State.questionIndex}/8
              </span>
            </div>

            {mode === 'local2p' && (
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold truncate w-24 text-amber-600">
                  {p2Avatar?.displayName || 'Pemain 2'}
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-amber-500 transition-all duration-200"
                    style={{ width: `${p2State.trackProgress}%` }}
                  />
                </div>
                <span className="font-mono-num font-bold w-12 text-right">
                  {p2State.questionIndex}/8
                </span>
              </div>
            )}

            {mode === 'duel' &&
              remoteOpponents.map((opp, idx) => {
                const barCls =
                  idx === 0
                    ? { text: 'text-amber-600', fill: 'bg-amber-500' }
                    : idx === 1
                    ? { text: 'text-emerald-600', fill: 'bg-emerald-500' }
                    : { text: 'text-pink-600', fill: 'bg-pink-500' };
                return (
                  <div key={opp.uid} className="flex items-center gap-2 text-xs">
                    <span className={`font-bold truncate w-24 ${barCls.text}`}>
                      {opp.displayName}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full ${barCls.fill} transition-all duration-200`}
                        style={{ width: `${opp.trackProgress}%` }}
                      />
                    </div>
                    <span className="font-mono-num font-bold w-12 text-right">
                      {opp.questionIndex}/8
                    </span>
                  </div>
                );
              })}
          </div>

          {/* Scores */}
          <div className="flex items-center gap-3 text-xs sm:text-sm font-bold font-mono-num">
            <span className="inline-flex items-center gap-1 text-amber-600">
              <Coins className="w-4 h-4" aria-hidden="true" />
              {p1State.coins}
            </span>
            <span className="text-sky-600">
              {mode === 'local2p' ? 'P1: ' : ''}
              {p1State.score.toLocaleString('id-ID')}
            </span>
            {mode === 'local2p' && (
              <span className="text-amber-600">
                P2: {p2State.score.toLocaleString('id-ID')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Floating Pickups & Trap Toast */}
      {runToast && (
        <div
          key={runToast.id}
          role="status"
          aria-live="polite"
          className={`pointer-events-none fixed top-32 left-1/2 -translate-x-1/2 z-30 px-5 py-2.5 rounded-2xl border font-display font-extrabold text-sm sm:text-base shadow-lg ${
            runToast.tone === 'trap'
              ? 'bg-rose-600 text-white border-rose-700 animate-haptic-shake'
              : runToast.tone === 'cyan'
              ? 'bg-cyan-500 text-slate-950 border-cyan-600'
              : runToast.tone === 'blue'
              ? 'bg-blue-600 text-white border-blue-700'
              : 'bg-amber-400 text-slate-950 border-amber-500'
          }`}
        >
          {runToast.text}
        </div>
      )}

      {/* Waiting Room Overlay (Online 4-Player Mode) */}
      {mode === 'duel' && room?.status === 'waiting' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/65">
          <div
            className={`w-full max-w-xl rounded-3xl border-[3px] p-6 shadow-2xl ${
              hc
                ? 'bg-slate-950 text-white border-amber-400'
                : 'game-panel-gold text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-6 h-6 text-sky-600" aria-hidden="true" />
                <h2 className="font-display text-xl font-extrabold">
                  Ruang Online ({roomPlayerUids.length}/4 Pemain)
                </h2>
              </div>
              <span className="text-xs font-extrabold text-sky-700 bg-sky-100 px-2.5 py-1 rounded-lg">
                {locationLabel}
              </span>
            </div>

            <div
              className={`rounded-2xl border-2 p-4 mb-5 flex items-center justify-between gap-3 ${
                hc ? 'bg-slate-900 border-slate-700' : 'bg-sky-50 border-sky-300'
              }`}
            >
              <div>
                <p className="text-xs font-bold opacity-75">Bagikan Kode Ruang ini (maks. 4 pemain):</p>
                <p className="font-mono-num text-3xl font-extrabold tracking-widest text-sky-600 mt-0.5">
                  {roomCode}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="btn-3d-blue inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>{copiedCode ? 'Tersalin!' : 'Salin Kode'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {[0, 1, 2, 3].map((slotIdx) => {
                const uid = roomPlayerUids[slotIdx];
                const player = uid ? onlinePlayers[uid] : undefined;
                const slotColors = [
                  'text-sky-600 border-sky-300',
                  'text-amber-600 border-amber-300',
                  'text-emerald-600 border-emerald-300',
                  'text-pink-600 border-pink-300',
                ];
                return (
                  <div
                    key={slotIdx}
                    className={`p-3.5 rounded-2xl border-2 ${
                      uid
                        ? hc
                          ? 'bg-slate-900 border-emerald-400'
                          : `bg-white/95 ${slotColors[slotIdx]}`
                        : hc
                        ? 'bg-slate-900 border-dashed border-slate-700'
                        : 'bg-white/55 border-dashed border-slate-300'
                    }`}
                  >
                    <p className={`text-xs font-extrabold ${uid ? slotColors[slotIdx].split(' ')[0] : 'opacity-60'}`}>
                      {slotIdx === 0 ? 'Pemain 1 (Host)' : `Pemain ${slotIdx + 1}`}
                    </p>
                    {uid ? (
                      <>
                        <p className="font-bold text-sm sm:text-base truncate mt-1 text-slate-900">
                          {player?.displayName ?? (slotIdx === 0 ? room.hostName : 'Pemain Baru')}
                        </p>
                        <p className="text-xs text-emerald-600 font-bold mt-0.5">
                          {CHARACTER_OPTIONS.find((c) => c.id === player?.characterType)?.emoji ?? '🏃'}{' '}
                          Siap Berlari
                        </p>
                      </>
                    ) : (
                      <p className="text-xs opacity-65 mt-2">Slot kosong...</p>
                    )}
                  </div>
                );
              })}
            </div>

            {isHost ? (
              <button
                type="button"
                disabled={roomPlayerUids.length < 2}
                onClick={() => roomCode && startRaceInRoom(roomCode, 'countdown')}
                className="btn-3d-green w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl font-extrabold text-base cursor-pointer disabled:opacity-50"
              >
                <Play className="w-5 h-5" aria-hidden="true" />
                <span>
                  {roomPlayerUids.length >= 2
                    ? `Mulai Lomba (${roomPlayerUids.length} Pemain)!`
                    : 'Menunggu Minimal 1 Teman Masuk...'}
                </span>
              </button>
            ) : (
              <div className="text-center py-3 px-4 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 font-bold text-sm">
                Sudah masuk ruang ({roomPlayerUids.length}/4)! Menunggu Pemain 1 memulai lomba...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Countdown Overlay */}
      {countdownNum !== null && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-slate-950/35">
          <div className="px-10 py-8 rounded-3xl bg-slate-950 text-white border-4 border-amber-400 text-center shadow-2xl">
            <p className="text-sm font-bold tracking-wide text-amber-300 mb-1">
              SIAP-SIAP BERLARI!
            </p>
            <p className="font-display font-extrabold text-7xl text-white font-mono-num">
              {countdownNum === 0 ? 'LARI!' : countdownNum}
            </p>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SAME-SCREEN 2-PLAYER SPLIT OVERLAYS (Pemain 1 Kiri | Pemain 2 Kanan) */}
      {/* ================================================================= */}
      {isRacing && mode === 'local2p' && (
        <div className="pointer-events-none absolute inset-x-2 bottom-3 z-20 grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
          {/* LEFT HALF: PLAYER 1 */}
          <div className="flex flex-col items-center">
            {p1State.isAtGate && p1Question
              ? renderGateQuestionCard(
                  p1State,
                  p1Question,
                  p1Actions,
                  avatar.displayName || 'Pemain 1',
                  true
                )
              : renderSteerDeck(
                  p1State,
                  p1Actions,
                  avatar.displayName || 'Pemain 1',
                  'A / W / D',
                  true
                )}
          </div>

          {/* RIGHT HALF: PLAYER 2 */}
          <div className="flex flex-col items-center">
            {p2State.isAtGate && p2Question
              ? renderGateQuestionCard(
                  p2State,
                  p2Question,
                  p2Actions,
                  p2Avatar?.displayName || 'Pemain 2',
                  true
                )
              : renderSteerDeck(
                  p2State,
                  p2Actions,
                  p2Avatar?.displayName || 'Pemain 2',
                  '◀ / ▲ / ▶',
                  true
                )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SINGLE-VIEWPORT CONTROLS (Online Duel & Solo Mode) */}
      {/* ================================================================= */}
      {isRacing && mode !== 'local2p' && (
        <>
          {!p1State.isAtGate && (
            <div className="pointer-events-none absolute bottom-4 left-3 right-3 z-20 flex justify-center">
              {renderSteerDeck(
                p1State,
                p1Actions,
                avatar.displayName || 'Kamu',
                'A / W / D atau Panah',
                false
              )}
            </div>
          )}

          {p1State.isAtGate && p1Question && (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 z-30 flex justify-center">
              <div className="w-full max-w-4xl">
                {renderGateQuestionCard(
                  p1State,
                  p1Question,
                  p1Actions,
                  avatar.displayName || 'Kamu',
                  false
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Finish Podium Modal */}
      {anyFinished && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/75"
        >
          <div
            className={`w-full max-w-md rounded-2xl border p-6 text-center shadow-2xl ${
              hc
                ? 'bg-slate-950 text-white border-amber-400'
                : 'bg-white text-slate-900 border-slate-200'
            }`}
          >
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Trophy className="w-9 h-9" aria-hidden="true" />
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
              {winnerLabel ?? 'Garis Finis Tercapai!'}
            </h2>
            <p className={`text-sm mt-1 mb-5 ${hc ? 'text-slate-300' : 'text-slate-600'}`}>
              8 gerbang soal berhasil ditaklukkan &amp; garis finis tercapai!
            </p>

            {mode === 'duel' ? (
              <div className="space-y-2 mb-5 text-left">
                {[
                  {
                    uid: user.uid,
                    displayName: avatar.displayName || 'Kamu',
                    score: p1State.score,
                    coins: p1State.coins,
                    progress: 100,
                    finished: true,
                    isMe: true,
                  },
                  ...remoteOpponents.map((o) => ({
                    uid: o.uid,
                    displayName: o.displayName,
                    score: o.score,
                    coins: o.coins,
                    progress: o.trackProgress,
                    finished: o.lastAction === 'finished' || o.trackProgress >= 100,
                    isMe: false,
                  })),
                ]
                  .sort((a, b) => {
                    if (a.finished !== b.finished) return a.finished ? -1 : 1;
                    if (a.progress !== b.progress) return b.progress - a.progress;
                    return b.score - a.score;
                  })
                  .map((r, idx) => (
                    <div
                      key={r.uid}
                      className={`px-3.5 py-2.5 rounded-xl border-2 flex items-center justify-between gap-2 ${
                        r.isMe
                          ? 'border-sky-400 bg-sky-50 text-slate-900'
                          : 'border-slate-200 bg-slate-50 text-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono-num font-extrabold text-sm w-7 text-amber-600">
                          #{idx + 1}
                        </span>
                        <span className="font-bold text-sm truncate">
                          {r.displayName} {r.isMe ? '(Kamu)' : ''}
                        </span>
                      </div>
                      <span className="font-mono-num text-xs font-extrabold text-sky-700 shrink-0">
                        {r.score.toLocaleString('id-ID')} pts · {r.coins}🪙
                      </span>
                    </div>
                  ))}
              </div>
            ) : mode === 'local2p' ? (
              <div className="grid grid-cols-2 gap-3 mb-5 text-left">
                <div
                  className={`p-3.5 rounded-xl border ${
                    p1State.finished ? 'border-emerald-400 bg-emerald-50 text-slate-900' : 'border-slate-200 bg-slate-50 text-slate-900'
                  }`}
                >
                  <p className="text-xs font-bold text-sky-700">
                    {avatar.displayName || 'Pemain 1'} {p1State.finished ? '🏆' : ''}
                  </p>
                  <p className="font-mono-num text-xl font-extrabold mt-1">
                    {p1State.score.toLocaleString('id-ID')} pts
                  </p>
                  <p className="text-xs opacity-75">
                    Gerbang {p1State.questionIndex}/8 · {p1State.coins} Koin
                  </p>
                </div>

                <div
                  className={`p-3.5 rounded-xl border ${
                    p2State.finished ? 'border-emerald-400 bg-emerald-50 text-slate-900' : 'border-slate-200 bg-slate-50 text-slate-900'
                  }`}
                >
                  <p className="text-xs font-bold text-amber-700">
                    {p2Avatar?.displayName || 'Pemain 2'} {p2State.finished ? '🏆' : ''}
                  </p>
                  <p className="font-mono-num text-xl font-extrabold mt-1">
                    {p2State.score.toLocaleString('id-ID')} pts
                  </p>
                  <p className="text-xs opacity-75">
                    Gerbang {p2State.questionIndex}/8 · {p2State.coins} Koin
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5 mb-5 text-center">
                <div
                  className={`p-3 rounded-xl border ${
                    hc ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <p className="text-xs opacity-75">Total Skor</p>
                  <p className="font-mono-num text-xl font-extrabold text-sky-600">
                    {p1State.score.toLocaleString('id-ID')}
                  </p>
                </div>
                <div
                  className={`p-3 rounded-xl border ${
                    hc ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <p className="text-xs opacity-75">Koin</p>
                  <p className="font-mono-num text-xl font-extrabold text-amber-600">
                    {p1State.coins}
                  </p>
                </div>
                <div
                  className={`p-3 rounded-xl border ${
                    hc ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <p className="text-xs opacity-75">Waktu</p>
                  <p className="font-mono-num text-xl font-extrabold">
                    {(p1State.elapsedMs / 1000).toFixed(1)}d
                  </p>
                </div>
              </div>
            )}

            <p className="text-xs text-emerald-600 font-semibold mb-4">
              {finishSaved
                ? '✓ Skor tersimpan ke Papan Skor Kompetitif Firebase'
                : 'Menyimpan skor ke Firebase...'}
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="btn-3d-gold flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-extrabold text-sm cursor-pointer"
              >
                <Trophy className="w-4 h-4" aria-hidden="true" />
                <span>Lihat Papan Skor</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="btn-3d-blue flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-extrabold text-sm cursor-pointer"
              >
                <span>Kembali ke Lobi</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
