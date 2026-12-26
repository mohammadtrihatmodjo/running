import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowRight,
  Award,
  BookOpen,
  Coins,
  Gamepad2,
  LogIn,
  LogOut,
  MapPin,
  Play,
  PlusCircle,
  Trophy,
  Users,
  Vibrate,
  Zap,
} from 'lucide-react';
import CustomizationStudio from './components/CustomizationStudio';
import HapticBanner from './components/HapticBanner';
import LeaderboardModal from './components/LeaderboardModal';
import { LobbyHeader, type LobbyTab } from './components/LobbyHeader';
import RaceArena from './components/RaceArena';
import TutorialModal from './components/TutorialModal';
import { LOCATION_OPTIONS, SUBJECT_OPTIONS } from './data/questions';
import { auth, googleProvider } from './firebase';
import {
  createRaceRoom,
  DEFAULT_AVATAR,
  ensureUserProfile,
  joinRaceRoom,
  saveUserAvatar,
  subscribeLeaderboard,
  subscribeWaitingRooms,
} from './services/raceService';
import PreviewCanvas from './three/PreviewCanvas';
import {
  AccessibilitySettings,
  AvatarConfig,
  LeaderboardEntry,
  LocationId,
  RaceRoom,
  SubjectId,
  UserProfile,
} from './types/game';
import { triggerHaptic } from './utils/haptics';
import { unlockAudio } from './utils/soundEffects';

const DEFAULT_P2_AVATAR: AvatarConfig = {
  displayName: 'Pelari 2',
  characterType: 'boy',
  primaryColor: '#EF4444',
  accentColor: '#F59E0B',
  accessory: 'cap',
};

type ActiveRaceSession =
  | { mode: 'duel'; roomCode: string }
  | { mode: 'local2p'; subject: SubjectId; location: LocationId }
  | { mode: 'solo'; subject: SubjectId; location: LocationId }
  | null;

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [lobbyTab, setLobbyTab] = useState<LobbyTab>('lobby');
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const raceBgmRef = useRef<HTMLAudioElement | null>(null);
  const [avatar, setAvatar] = useState<AvatarConfig>(DEFAULT_AVATAR);
  const [p2Avatar, setP2Avatar] = useState<AvatarConfig>(DEFAULT_P2_AVATAR);
  const [editingPlayer, setEditingPlayer] = useState<1 | 2>(1);

  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('all');
  const [selectedLocation, setSelectedLocation] = useState<LocationId>('track');
  const [joinCode, setJoinCode] = useState('');
  const [waitingRooms, setWaitingRooms] = useState<RaceRoom[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);

  const [activeRace, setActiveRace] = useState<ActiveRaceSession>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [accessibility, setAccessibility] = useState<AccessibilitySettings>({
    highContrast: false,
    largeText: false,
    vibrationEnabled: true,
    soundEnabled: true,
  });

  useEffect(() => {
    if (!raceBgmRef.current) {
      const audio = new Audio('/race-bgm.mp3');
      audio.loop = true;
      audio.volume = 0.35;
      raceBgmRef.current = audio;
    }
    const audio = raceBgmRef.current;
    const shouldPlay = accessibility.soundEnabled && Boolean(activeRace);
    if (shouldPlay) {
      const tryPlay = () => {
        void audio.play().catch(() => {});
      };
      tryPlay();
      window.addEventListener('pointerdown', tryPlay, { once: true });
      return () => window.removeEventListener('pointerdown', tryPlay);
    } else {
      audio.pause();
      if (!activeRace) audio.currentTime = 0;
    }
  }, [accessibility.soundEnabled, activeRace]);

  useEffect(() => {
    if (!bgmRef.current) {
      const audio = new Audio('/lobby-bgm.mp3');
      audio.loop = true;
      audio.volume = 0.35;
      bgmRef.current = audio;
    }
    const audio = bgmRef.current;
    const shouldPlay =
      accessibility.soundEnabled &&
      !activeRace &&
      (!user || lobbyTab === 'character');

    if (shouldPlay) {
      const tryPlay = () => {
        void audio.play().catch(() => {});
      };
      tryPlay();
      window.addEventListener('pointerdown', tryPlay, { once: true });
      return () => window.removeEventListener('pointerdown', tryPlay);
    } else {
      audio.pause();
    }
  }, [accessibility.soundEnabled, activeRace, user, lobbyTab]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        try {
          const prof = await ensureUserProfile(u);
          setProfile(prof);
          setAvatar({
            displayName: prof.displayName,
            characterType: prof.characterType,
            primaryColor: prof.primaryColor,
            accentColor: prof.accentColor,
            accessory: prof.accessory,
          });

          // Show visual tutorial modal automatically on user's first login
          try {
            const seenKey = `lari_pintar_tutorial_seen_${u.uid}`;
            if (window.localStorage.getItem(seenKey) !== '1') {
              setShowTutorial(true);
            }
          } catch {
            // Ignore localStorage access failure
          }
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat profil.');
        }
      } else {
        setProfile(null);
      }
    });
    return () => unsub();
  }, []);

  const handleCloseTutorial = () => {
    setShowTutorial(false);
    if (user) {
      try {
        window.localStorage.setItem(`lari_pintar_tutorial_seen_${user.uid}`, '1');
      } catch {
        // Ignore storage failure
      }
    }
  };

  // Subscribe to waiting rooms & leaderboard only when authenticated
  useEffect(() => {
    if (!authReady || !user) {
      setWaitingRooms([]);
      setLeaderboard([]);
      return;
    }

    const unsubRooms = subscribeWaitingRooms(setWaitingRooms);
    const unsubBoard = subscribeLeaderboard(setLeaderboard);
    return () => {
      unsubRooms();
      unsubBoard();
    };
  }, [authReady, user]);

  const handleLogin = async () => {
    setErrorMsg(null);
    setBusyAction(true);
    try {
      await signInWithPopup(auth, googleProvider);
      triggerHaptic('correct', accessibility.vibrationEnabled, 'Berhasil Masuk!');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal masuk dengan Google. Coba lagi.'
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleLogout = async () => {
    setActiveRace(null);
    await signOut(auth);
  };

  const handleSaveAvatar = async () => {
    if (!user) return;
    setSavingAvatar(true);
    setErrorMsg(null);
    try {
      await saveUserAvatar(user.uid, avatar);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 2000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan tampilan.');
    } finally {
      setSavingAvatar(false);
    }
  };

  const handleCreateRoom = async () => {
    if (!user) return;
    setErrorMsg(null);
    setBusyAction(true);
    try {
      await saveUserAvatar(user.uid, avatar);
      const code = await createRaceRoom(user, avatar, selectedSubject, selectedLocation);
      triggerHaptic('start', accessibility.vibrationEnabled, `Ruang ${code} Dibuat`);
      setActiveRace({ mode: 'duel', roomCode: code });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membuat ruang lomba.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleJoinRoom = async (codeToJoin?: string) => {
    if (!user) return;
    const targetCode = (codeToJoin ?? joinCode).trim();
    if (!targetCode) {
      setErrorMsg('Masukkan kode ruang terlebih dahulu.');
      return;
    }
    setErrorMsg(null);
    setBusyAction(true);
    try {
      await saveUserAvatar(user.uid, avatar);
      const code = await joinRaceRoom(user, avatar, targetCode);
      triggerHaptic('correct', accessibility.vibrationEnabled, `Masuk ke Ruang ${code}`);
      setActiveRace({ mode: 'duel', roomCode: code });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal bergabung ke ruang.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleStartLocal2P = async () => {
    if (!user) return;
    setErrorMsg(null);
    setBusyAction(true);
    try {
      await saveUserAvatar(user.uid, avatar);
      triggerHaptic('start', accessibility.vibrationEnabled, 'Mulai Duel 1 Layar 2 Pemain!');
      setActiveRace({
        mode: 'local2p',
        subject: selectedSubject,
        location: selectedLocation,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memulai duel 1 layar.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleStartSolo = async () => {
    if (!user) return;
    setErrorMsg(null);
    setBusyAction(true);
    try {
      await saveUserAvatar(user.uid, avatar);
      triggerHaptic('start', accessibility.vibrationEnabled, 'Mulai Lari Latihan');
      setActiveRace({
        mode: 'solo',
        subject: selectedSubject,
        location: selectedLocation,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memulai latihan.');
    } finally {
      setBusyAction(false);
    }
  };

  const hc = accessibility.highContrast;
  const lt = accessibility.largeText;

  return (
    <div
      className={`min-h-screen transition-colors ${
        hc
          ? 'bg-slate-950 text-white'
          : user && !activeRace
          ? 'bg-cover bg-center bg-fixed text-slate-900'
          : 'bg-slate-50 text-slate-900'
      }`}
      style={!hc && user && !activeRace ? { backgroundImage: "url('/login-bg.jpg')" } : undefined}
    >
      {/* Top Bar Contract: 3 zones separated cleanly */}
      {activeRace && (
      <header
        className={`sticky top-0 z-40 h-16 border-b px-4 sm:px-6 flex items-center justify-between gap-8 ${
          hc
            ? 'bg-slate-950 border-amber-400 text-white'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveRace(null);
          }}
          className="font-display text-lg sm:text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0 text-sky-600"
        >
          Lari Pintar 3D
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
          {!activeRace && user && (
            <>
              <a
                href="#lobi-lomba"
                className="hover:text-sky-600 transition-colors whitespace-nowrap shrink-0"
              >
                Lobi Lomba
              </a>
              <a
                href="#kustomisasi"
                className="hover:text-sky-600 transition-colors whitespace-nowrap shrink-0"
              >
                Karakter 3D
              </a>
            </>
          )}
          {user && (
            <>
              <button
                type="button"
                onClick={() => setShowTutorial(true)}
                className="hover:text-sky-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Tutorial
              </button>
              <button
                type="button"
                onClick={() => setShowLeaderboard(true)}
                className="hover:text-sky-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Papan Skor
              </button>
            </>
          )}
        </nav>
      </header>
      )}

      {user && !activeRace && (
        <LobbyHeader
          activeTab={lobbyTab}
          onTabChange={setLobbyTab}
          onOpenTutorial={() => {
            unlockAudio();
            setShowTutorial(true);
          }}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onLogout={handleLogout}
          totalCoins={profile?.totalCoins ?? 0}
          highContrast={hc}
        />
      )}

      {/* Active 3D Race Arena */}
      {user && activeRace ? (
        <>
          <HapticBanner
            settings={accessibility}
            onChange={setAccessibility}
            showToolbar={false}
          />
          <RaceArena
            mode={activeRace.mode}
            roomCode={activeRace.mode === 'duel' ? activeRace.roomCode : undefined}
            soloSubject={activeRace.mode === 'duel' ? 'all' : activeRace.subject}
            selectedLocation={
              activeRace.mode === 'duel' ? selectedLocation : activeRace.location
            }
            user={user}
            avatar={avatar}
            p2Avatar={p2Avatar}
            accessibility={accessibility}
            onExit={() => {
              setActiveRace(null);
              if (user) {
                void ensureUserProfile(user).then(setProfile);
              }
            }}
            onOpenLeaderboard={() => setShowLeaderboard(true)}
          />
        </>
      ) : (
        <main id="top" className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Accessibility & Haptics Bar */}
          {user && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <HapticBanner settings={accessibility} onChange={setAccessibility} />
              <div className="flex items-center gap-2 md:hidden">
                <button
                  type="button"
                  onClick={() => {
                    unlockAudio();
                    setShowTutorial(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-600 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Tutorial</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowLeaderboard(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                  <span>Papan Skor</span>
                </button>
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-rose-300 bg-rose-50 text-rose-900 px-4 py-3 text-sm font-semibold"
            >
              {errorMsg}
            </div>
          )}

          {!authReady ? (
            <div className="py-20 text-center text-sm font-medium opacity-70">
              Menghubungkan ke server lomba real-time...
            </div>
          ) : !user ? (
            /* Welcome Gate before Google Sign-In */
            <section
              className="fixed inset-0 z-40 overflow-y-auto flex items-center justify-center lg:justify-end p-4 sm:p-8 lg:p-12 bg-cover bg-center"
              style={{ backgroundImage: "url('/login-bg.jpg')" }}
            >
              <div className="fixed inset-0 bg-gradient-to-r from-sky-950/15 via-transparent to-slate-900/25 pointer-events-none" />

              <div
                className={`relative z-10 w-full max-w-md rounded-3xl border-2 p-6 sm:p-7 shadow-2xl backdrop-blur-md my-auto ${
                  hc
                    ? 'bg-slate-900/95 border-amber-400 text-white'
                    : 'bg-white/88 border-white/90 text-slate-800'
                }`}
              >
                {errorMsg && (
                  <div
                    role="alert"
                    className="mb-4 rounded-2xl border border-rose-300 bg-rose-50 text-rose-900 px-3.5 py-2.5 text-xs font-semibold"
                  >
                    {errorMsg}
                  </div>
                )}
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-center tracking-tight mb-5">
                  MASUK KE GAME
                </h1>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleLogin}
                    disabled={busyAction}
                    className={`w-full flex items-center justify-center gap-3 px-5 py-3 rounded-full font-bold text-sm sm:text-base shadow-sm border transition-all cursor-pointer ${
                      hc
                        ? 'bg-slate-800 hover:bg-slate-700 border-amber-400 text-white'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <LogIn className="w-5 h-5 text-sky-600" aria-hidden="true" />
                    <span>{busyAction ? 'Membuka Google...' : 'Masuk dengan Google'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLogin}
                    disabled={busyAction}
                    className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white font-extrabold text-base sm:text-lg shadow-lg shadow-orange-500/30 transition-all cursor-pointer"
                  >
                    <span>{busyAction ? 'MEMBUKA GOOGLE...' : 'MULAI BERMAIN'}</span>
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>

                <p
                  className={`mt-4 text-center leading-relaxed ${
                    lt ? 'text-sm' : 'text-xs sm:text-[13px]'
                  } ${hc ? 'text-slate-200' : 'text-slate-600'}`}
                >
                  Jawab 8 soal pilihan ganda (A–D) seputar Bahasa Indonesia, Matematika, IPA, IPS,
                  dan Pendidikan Pancasila agar karakter 3D kamu terus melaju ke garis finis.
                  Dilengkapi koin bonus, booster turbo, dan notifikasi getaran visual!
                </p>

                <div className="grid grid-cols-3 gap-2.5 mt-5">
                  <div
                    className={`p-2.5 rounded-2xl border text-center ${
                      hc ? 'bg-slate-950/90 border-slate-700' : 'bg-sky-50/90 border-sky-100'
                    }`}
                  >
                    <Users className="w-5 h-5 text-sky-600 mx-auto mb-1" aria-hidden="true" />
                    <p className="font-bold text-[11px] leading-tight">Duel 2 Pemain Langsung</p>
                    <p className="text-[10px] opacity-75 mt-1 leading-snug">
                      Sinkronisasi Firebase real-time.
                    </p>
                  </div>
                  <div
                    className={`p-2.5 rounded-2xl border text-center ${
                      hc ? 'bg-slate-950/90 border-slate-700' : 'bg-amber-50/90 border-amber-100'
                    }`}
                  >
                    <Zap className="w-5 h-5 text-amber-500 mx-auto mb-1" aria-hidden="true" />
                    <p className="font-bold text-[11px] leading-tight">Koin &amp; Booster Turbo</p>
                    <p className="text-[10px] opacity-75 mt-1 leading-snug">
                      Kumpulkan koin &amp; lari super cepat.
                    </p>
                  </div>
                  <div
                    className={`p-2.5 rounded-2xl border text-center ${
                      hc ? 'bg-slate-950/90 border-slate-700' : 'bg-emerald-50/90 border-emerald-100'
                    }`}
                  >
                    <Vibrate className="w-5 h-5 text-emerald-600 mx-auto mb-1" aria-hidden="true" />
                    <p className="font-bold text-[11px] leading-tight">Notifikasi Getaran</p>
                    <p className="text-[10px] opacity-75 mt-1 leading-snug">
                      Sinyal visual ramah tunarungu.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            /* Authenticated Lobby + Customization */
            <>
              {lobbyTab === 'lobby' && (
                <>
                  {/* Runner Stats Strip */}
              <section
                aria-label="Ringkasan Prestasi Pelari"
                className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4"
              >
                <div
                  className={`rounded-3xl border p-4 sm:p-5 shadow-sm transition-transform hover:-translate-y-0.5 ${
                    hc
                      ? 'bg-slate-900 border-amber-400'
                      : 'bg-gradient-to-br from-amber-50 to-white border-amber-200/80'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    <Trophy className="w-4 h-4 text-amber-500" aria-hidden="true" />
                    <span>Total Menang</span>
                  </div>
                  <p className="font-mono-num text-2xl sm:text-3xl font-extrabold mt-1.5 text-amber-950 dark:text-white">
                    {profile?.totalWins ?? 0}
                  </p>
                </div>

                <div
                  className={`rounded-3xl border p-4 sm:p-5 shadow-sm transition-transform hover:-translate-y-0.5 ${
                    hc
                      ? 'bg-slate-900 border-amber-400'
                      : 'bg-gradient-to-br from-orange-50 to-white border-orange-200/80'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-700">
                    <Coins className="w-4 h-4 text-amber-500" aria-hidden="true" />
                    <span>Total Koin</span>
                  </div>
                  <p className="font-mono-num text-2xl sm:text-3xl font-extrabold mt-1.5">
                    {profile?.totalCoins ?? 0}
                  </p>
                </div>

                <div
                  className={`rounded-3xl border p-4 sm:p-5 shadow-sm transition-transform hover:-translate-y-0.5 ${
                    hc
                      ? 'bg-slate-900 border-amber-400'
                      : 'bg-gradient-to-br from-sky-50 to-white border-sky-200/80'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700">
                    <Award className="w-4 h-4 text-sky-600" aria-hidden="true" />
                    <span>Skor Terbaik</span>
                  </div>
                  <p className="font-mono-num text-2xl sm:text-3xl font-extrabold mt-1.5 text-sky-600">
                    {(profile?.bestScore ?? 0).toLocaleString('id-ID')}
                  </p>
                </div>

                <div
                  className={`rounded-3xl border p-4 sm:p-5 shadow-sm transition-transform hover:-translate-y-0.5 ${
                    hc
                      ? 'bg-slate-900 border-amber-400'
                      : 'bg-gradient-to-br from-emerald-50 to-white border-emerald-200/80'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                    <Play className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    <span>Lomba Selesai</span>
                  </div>
                  <p className="font-mono-num text-2xl sm:text-3xl font-extrabold mt-1.5">
                    {profile?.gamesPlayed ?? 0}
                  </p>
                </div>
              </section>

              {/* Lobby: Subject Selection + Create/Join 2-Player Room */}
              <section
                id="lobi-lomba"
                className={`rounded-2xl border p-5 sm:p-6 shadow-sm ${
                  hc ? 'bg-slate-900 border-amber-400' : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                      Arena Lomba Lari 8 Soal
                    </h1>
                    <p className={`text-sm mt-0.5 ${hc ? 'text-slate-300' : 'text-slate-600'}`}>
                      Pilih materi pelajaran, lalu buat ruang duel 2 pemain atau gabung dengan teman.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowLeaderboard(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm cursor-pointer transition-colors"
                  >
                    <Trophy className="w-4 h-4" aria-hidden="true" />
                    <span>Lihat Papan Skor</span>
                  </button>
                </div>

                {/* Subject Filter Tabs */}
                <div className="mb-6">
                  <p className="text-sm font-bold mb-2.5">Pilih Materi Ujian:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {SUBJECT_OPTIONS.map((s, idx) => {
                      const active = selectedSubject === s.id;
                      const gradients = [
                        'from-sky-500 to-blue-600',
                        'from-rose-500 to-red-600',
                        'from-cyan-500 to-teal-600',
                        'from-emerald-500 to-green-600',
                        'from-amber-500 to-orange-600',
                        'from-indigo-500 to-slate-700',
                      ];
                      const grad = gradients[idx % gradients.length];
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSelectedSubject(s.id);
                            triggerHaptic('tap', accessibility.vibrationEnabled);
                          }}
                          className={`flex flex-col items-start p-3.5 rounded-2xl border text-left transition-all cursor-pointer shadow-sm hover:-translate-y-0.5 ${
                            hc
                              ? active
                                ? 'bg-amber-400 text-slate-950 border-amber-300'
                                : 'bg-slate-950 text-white border-slate-700 hover:border-amber-400'
                              : active
                              ? `bg-gradient-to-br ${grad} text-white border-white/60 ring-4 ring-sky-300/60 shadow-lg scale-[1.02]`
                              : `bg-gradient-to-br ${grad} text-white/95 border-white/20 opacity-85 hover:opacity-100`
                          }`}
                        >
                          <span className="text-2xl mb-1.5 drop-shadow-sm" aria-hidden="true">
                            {s.icon}
                          </span>
                          <span className="text-sm font-extrabold leading-tight">{s.label}</span>
                          <span className="text-[11px] opacity-90 mt-0.5">{s.topic}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Location Selector (4 3D Environments) */}
                <div className="mb-6">
                  <p className="text-sm font-bold mb-2.5 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-sky-600" aria-hidden="true" />
                    <span>Pilih Lokasi Lintasan 3D:</span>
                  </p>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {LOCATION_OPTIONS.map((loc, idx) => {
                      const active = selectedLocation === loc.id;
                      const locGradients = [
                        'from-emerald-500 to-teal-600',
                        'from-indigo-500 to-blue-600',
                        'from-amber-400 to-orange-500',
                        'from-cyan-500 to-sky-600',
                      ];
                      const locGrad = locGradients[idx % locGradients.length];
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => {
                            setSelectedLocation(loc.id);
                            triggerHaptic('tap', accessibility.vibrationEnabled);
                          }}
                          className={`flex flex-col items-start p-4 rounded-2xl border text-left transition-all cursor-pointer shadow-sm hover:-translate-y-0.5 ${
                            hc
                              ? active
                                ? 'bg-amber-400 text-slate-950 border-amber-300'
                                : 'bg-slate-950 text-white border-slate-700 hover:border-amber-400'
                              : active
                              ? `bg-gradient-to-br ${locGrad} text-white border-white/60 ring-4 ring-emerald-300/60 shadow-lg scale-[1.02]`
                              : 'bg-white/90 text-slate-800 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/60'
                          }`}
                        >
                          <span className="text-2xl mb-1.5" aria-hidden="true">
                            {loc.emoji}
                          </span>
                          <span className="text-sm font-extrabold leading-tight">{loc.label}</span>
                          <span className="text-xs opacity-85 mt-0.5 leading-snug">{loc.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4 Play Actions: Same-Screen 2P / Create Online Room / Join Online Room / Solo */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Card 1: Same-Screen 2-Player Duel (Split-Screen) */}
                  <div
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-4 ${
                      hc ? 'bg-slate-950 border-amber-400' : 'bg-indigo-50 border-indigo-200'
                    }`}
                  >
                    <div>
                      <h2 className="font-display text-lg font-bold flex items-center gap-2">
                        <Gamepad2 className="w-5 h-5 text-indigo-600" aria-hidden="true" />
                        <span>Duel 1 Layar (2 Pemain Langsung)</span>
                      </h2>
                      <p className="text-xs opacity-85 mt-1 leading-relaxed">
                        Main berdua bersama teman di satu layar! Tiap pemain punya tombol Kiri/Kanan
                        &amp; soal berbeda agar tidak menyontek. Hati-hati kulit pisang &amp; jebakan
                        tikus!
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span className="px-2 py-1 rounded-lg bg-sky-100 text-sky-900">
                          P1: {avatar.displayName || 'Pelari 1'}
                        </span>
                        <span className="opacity-60">VS</span>
                        <span className="px-2 py-1 rounded-lg bg-rose-100 text-rose-900">
                          P2: {p2Avatar.displayName || 'Pelari 2'}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleStartLocal2P}
                      disabled={busyAction}
                      className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm cursor-pointer transition-colors"
                    >
                      Mulai Duel 1 Layar (2 Pemain)
                    </button>
                  </div>

                  {/* Card 2: Create Online 2-Player Room */}
                  <div
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-4 ${
                      hc ? 'bg-slate-950 border-slate-700' : 'bg-sky-50 border-sky-200'
                    }`}
                  >
                    <div>
                      <h2 className="font-display text-lg font-bold flex items-center gap-2">
                        <PlusCircle className="w-5 h-5 text-sky-600" aria-hidden="true" />
                        <span>Buat Ruang Duel Online (Maks. 4 Pemain)</span>
                      </h2>
                      <p className="text-xs opacity-80 mt-1 leading-relaxed">
                        Dapatkan kode ruang unik untuk beradu cepat menjawab 8 soal berbeda bersama
                        teman dari perangkat berbeda secara real-time.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCreateRoom}
                      disabled={busyAction}
                      className="w-full py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-sm cursor-pointer transition-colors"
                    >
                      {busyAction ? 'Membuat Ruang...' : 'Buat Ruang Duel Online'}
                    </button>
                  </div>

                  {/* Card 3: Join Online 2-Player Room */}
                  <div
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-4 ${
                      hc ? 'bg-slate-950 border-slate-700' : 'bg-emerald-50 border-emerald-200'
                    }`}
                  >
                    <div>
                      <h2 className="font-display text-lg font-bold flex items-center gap-2">
                        <Users className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                        <span>Gabung Ruang Teman Online</span>
                      </h2>
                      <p className="text-xs opacity-80 mt-1">
                        Masukkan kode ruang dari temanmu atau klik ruang yang sedang menunggu.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={joinCode}
                          maxLength={10}
                          onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                          placeholder="Kode (mis: A7K2P)"
                          aria-label="Masukkan kode ruang lomba"
                          className={`flex-1 min-w-0 px-3 py-2.5 rounded-xl border font-mono-num font-bold text-sm uppercase ${
                            hc
                              ? 'bg-slate-900 text-white border-amber-400'
                              : 'bg-white text-slate-900 border-slate-300'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => handleJoinRoom()}
                          disabled={busyAction}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Gabung
                        </button>
                      </div>

                      {waitingRooms.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          <p className="text-xs font-semibold opacity-75">Ruang Terbuka:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {waitingRooms.slice(0, 3).map((r) => (
                              <button
                                key={r.roomCode}
                                type="button"
                                onClick={() => handleJoinRoom(r.roomCode)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-emerald-300 text-slate-900 text-xs font-bold hover:bg-emerald-100 cursor-pointer"
                              >
                                <span className="font-mono-num text-emerald-700">
                                  {r.roomCode}
                                </span>
                                <span className="opacity-60">·</span>
                                <span className="truncate max-w-[90px]">{r.hostName}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card 4: Solo Practice Mode */}
                  <div
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-4 ${
                      hc ? 'bg-slate-950 border-slate-700' : 'bg-amber-50 border-amber-200'
                    }`}
                  >
                    <div>
                      <h2 className="font-display text-lg font-bold flex items-center gap-2">
                        <Play className="w-5 h-5 text-amber-600" aria-hidden="true" />
                        <span>Latihan Mandiri (1 Pemain)</span>
                      </h2>
                      <p className="text-xs opacity-80 mt-1 leading-relaxed">
                        Berlatih lari 3D melewati 8 gerbang soal, hindari kulit pisang &amp; jebakan
                        tikus, kumpulkan koin, dan catat rekor waktumu di Papan Skor!
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleStartSolo}
                      disabled={busyAction}
                      className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm cursor-pointer transition-colors"
                    >
                      Mulai Lari Latihan
                    </button>
                  </div>
                </div>
              </section>
              </>
              )}

              {/* 3D Character Customization Studio (P1 & P2 Switcher) */}
              {lobbyTab === 'character' && (
              <div id="kustomisasi" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    role="tablist"
                    aria-label="Pilih pemain yang dikustomisasi"
                    className={`inline-flex rounded-xl border p-1 gap-1 ${
                      hc ? 'bg-slate-900 border-amber-400' : 'bg-white border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={editingPlayer === 1}
                      onClick={() => {
                        setEditingPlayer(1);
                        triggerHaptic('tap', accessibility.vibrationEnabled);
                      }}
                      className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                        editingPlayer === 1
                          ? 'bg-sky-600 text-white'
                          : hc
                          ? 'text-slate-200 hover:bg-slate-800'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Pemain 1 ({avatar.displayName || 'Pelari 1'})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={editingPlayer === 2}
                      onClick={() => {
                        setEditingPlayer(2);
                        triggerHaptic('tap', accessibility.vibrationEnabled);
                      }}
                      className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                        editingPlayer === 2
                          ? 'bg-rose-600 text-white'
                          : hc
                          ? 'text-slate-200 hover:bg-slate-800'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Pemain 2 ({p2Avatar.displayName || 'Pelari 2'} · Duel 1 Layar)
                    </button>
                  </div>
                  <p className="text-xs opacity-75">
                    {editingPlayer === 1
                      ? 'Tampilan Pemain 1 tersimpan ke profil Google.'
                      : 'Tampilan Pemain 2 dipakai saat bermain Duel 1 Layar.'}
                  </p>
                </div>

                <CustomizationStudio
                  avatar={editingPlayer === 1 ? avatar : p2Avatar}
                  onChange={editingPlayer === 1 ? setAvatar : setP2Avatar}
                  onSaveProfile={editingPlayer === 1 ? handleSaveAvatar : undefined}
                  saving={savingAvatar}
                  savedToast={savedToast}
                  accessibility={accessibility}
                />
              </div>
              )}
            </>
          )}
        </main>
      )}

      {/* Competitive Leaderboard Modal */}
      {user && (
        <LeaderboardModal
          open={showLeaderboard}
          onClose={() => setShowLeaderboard(false)}
          entries={leaderboard}
          currentUid={user.uid}
          accessibility={accessibility}
        />
      )}

      {/* Visual Step-by-Step How-To-Play Tutorial Modal */}
      {user && (
        <TutorialModal
          open={showTutorial}
          onClose={handleCloseTutorial}
          accessibility={accessibility}
        />
      )}
    </div>
  );
}
