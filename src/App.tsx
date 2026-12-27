import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Coins,
  Gamepad2,
  LogIn,
  LogOut,
  MapPin,
  Play,
  PlusCircle,
  Sparkles,
  Users,
  Vibrate,
  Zap,
} from 'lucide-react';
import stadiumLobbyBg from './assets/images/stadium_lobby_bg_1798327747710.jpg';
import trackBeachImg from './assets/images/track_beach_card_1798327748781.jpg';
import trackStadiumImg from './assets/images/track_stadium_card_1798327747657.jpg';
import CustomizationStudio from './components/CustomizationStudio';
import {
  CharacterIcon,
  CityRoadArtwork,
  ForestTrackArtwork,
  LariPintarLogo,
  StatIcon,
  SubjectIcon,
} from './components/GameIcons';
import HapticBanner from './components/HapticBanner';
import LeaderboardModal from './components/LeaderboardModal';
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
import { setBgmTrack } from './utils/bgm';

const DEFAULT_P2_AVATAR: AvatarConfig = {
  displayName: 'Pelari 2',
  characterType: 'boy',
  primaryColor: '#EF4444',
  accentColor: '#F59E0B',
  accessory: 'cap',
};

const SUBJECT_STYLES: Record<
  SubjectId,
  { active: string; idle: string; badge: string }
> = {
  all: {
    active: 'bg-gradient-to-b from-sky-400 via-sky-500 to-blue-600 text-white border-amber-300 ring-2 ring-amber-300 shadow-[0_5px_0_#1e3a8a]',
    idle: 'bg-gradient-to-b from-sky-500 to-blue-600 text-white border-sky-300/80 shadow-[0_4px_0_#1e40af] hover:brightness-105',
    badge: 'text-sky-100',
  },
  bahasa_indonesia: {
    active: 'bg-gradient-to-b from-rose-400 via-rose-500 to-red-600 text-white border-amber-300 ring-2 ring-amber-300 shadow-[0_5px_0_#7f1d1d]',
    idle: 'bg-gradient-to-b from-rose-500 to-red-600 text-white border-rose-300/80 shadow-[0_4px_0_#991b1b] hover:brightness-105',
    badge: 'text-rose-100',
  },
  matematika: {
    active: 'bg-gradient-to-b from-cyan-400 via-sky-500 to-teal-600 text-white border-amber-300 ring-2 ring-amber-300 shadow-[0_5px_0_#115e59]',
    idle: 'bg-gradient-to-b from-cyan-500 to-teal-600 text-white border-cyan-300/80 shadow-[0_4px_0_#155e75] hover:brightness-105',
    badge: 'text-cyan-100',
  },
  ipa: {
    active: 'bg-gradient-to-b from-emerald-400 via-green-500 to-emerald-700 text-white border-amber-300 ring-2 ring-amber-300 shadow-[0_5px_0_#14532d]',
    idle: 'bg-gradient-to-b from-emerald-500 to-green-600 text-white border-emerald-300/80 shadow-[0_4px_0_#166534] hover:brightness-105',
    badge: 'text-emerald-100',
  },
  ips: {
    active: 'bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 text-slate-950 border-white ring-2 ring-white shadow-[0_5px_0_#9a3412]',
    idle: 'bg-gradient-to-b from-amber-400 to-amber-500 text-slate-950 border-amber-200 shadow-[0_4px_0_#b45309] hover:brightness-105',
    badge: 'text-amber-950/80',
  },
  pancasila: {
    active: 'bg-gradient-to-b from-slate-500 via-slate-600 to-slate-800 text-white border-amber-300 ring-2 ring-amber-300 shadow-[0_5px_0_#0f172a]',
    idle: 'bg-gradient-to-b from-slate-500 to-slate-700 text-white border-slate-300/80 shadow-[0_4px_0_#1e293b] hover:brightness-105',
    badge: 'text-slate-200',
  },
};

const LOCATION_MEDIA: Record<LocationId, string | null> = {
  track: trackStadiumImg,
  city: null,
  beach: trackBeachImg,
  forest: null,
};

type ActiveRaceSession =
  | { mode: 'duel'; roomCode: string }
  | { mode: 'local2p'; subject: SubjectId; location: LocationId }
  | { mode: 'solo'; subject: SubjectId; location: LocationId }
  | null;

type LobbyStep = 1 | 2 | 3 | 4;

const LOBBY_STEPS: { id: LobbyStep; label: string; shortLabel: string }[] = [
  { id: 1, label: 'Karakter 3D', shortLabel: 'Karakter' },
  { id: 2, label: 'Pilih Materi', shortLabel: 'Materi' },
  { id: 3, label: 'Pilih Lintasan', shortLabel: 'Lintasan' },
  { id: 4, label: 'Mulai Lomba', shortLabel: 'Main' },
];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [avatar, setAvatar] = useState<AvatarConfig>(DEFAULT_AVATAR);
  const [p2Avatar, setP2Avatar] = useState<AvatarConfig>(DEFAULT_P2_AVATAR);
  const [editingPlayer, setEditingPlayer] = useState<1 | 2>(1);
  const [lobbyStep, setLobbyStep] = useState<LobbyStep>(1);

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

  // Switch background music between menu/lobby and active race
  useEffect(() => {
    setBgmTrack(activeRace ? 'game' : 'menu', accessibility.soundEnabled);
  }, [activeRace, accessibility.soundEnabled]);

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
        setShowLeaderboard(false);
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
    setShowLeaderboard(false);
    setLobbyStep(1);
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
    setShowLeaderboard(false);
    try {
      await saveUserAvatar(user.uid, avatar);
      const code = await createRaceRoom(user, avatar, selectedSubject, selectedLocation);
      triggerHaptic('start', accessibility.vibrationEnabled, `Ruang ${code} Dibuat (Maks. 4 Pemain)`);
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
    setShowLeaderboard(false);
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
    setShowLeaderboard(false);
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
    setShowLeaderboard(false);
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

  const goToStep = (step: LobbyStep) => {
    setLobbyStep(step);
    setErrorMsg(null);
    triggerHaptic('tap', accessibility.vibrationEnabled);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hc = accessibility.highContrast;
  const lt = accessibility.largeText;
  const selectedSubjectMeta =
    SUBJECT_OPTIONS.find((s) => s.id === selectedSubject) ?? SUBJECT_OPTIONS[0];
  const selectedLocationMeta =
    LOCATION_OPTIONS.find((l) => l.id === selectedLocation) ?? LOCATION_OPTIONS[0];

  if (authReady && !user) {
    return (
      <div className="min-h-screen w-full relative overflow-hidden bg-sky-300 flex flex-col">
        {/* Full-bleed custom Login Hero Artwork */}
        <img
          src="/assets/aistudio/Gemini_Generated_Image_87bb4067b21697d1_5fd2b41a.jpeg"
          alt="Lari Pintar — Petualangan Berlari & Belajar"
          referrerPolicy="no-referrer"
          className="fixed inset-0 w-full h-full object-cover object-left lg:object-center select-none pointer-events-none"
        />
        {/* Subtle scrim on mobile for crisp contrast below the artwork */}
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-gradient-to-t from-sky-950/65 via-sky-900/10 to-transparent lg:bg-gradient-to-l lg:from-sky-950/20 lg:via-transparent lg:to-transparent pointer-events-none"
        />

        {/* Compact top-right accessibility controls */}
        <div className="relative z-20 flex justify-end p-3 sm:p-5">
          <HapticBanner settings={accessibility} onChange={setAccessibility} />
        </div>

        {/* Floating gold-trimmed Login Card nestled in the open sky on the right */}
        <main className="relative z-20 flex-1 flex items-end lg:items-center justify-center lg:justify-end px-4 sm:px-8 lg:pr-14 pb-8 lg:pb-12">
          <section
            className={`w-full max-w-md rounded-3xl p-6 sm:p-7 space-y-4 shadow-2xl ${
              hc
                ? 'game-panel-gold-dark text-white'
                : 'game-panel-gold text-slate-900 backdrop-blur-md bg-white/88'
            }`}
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
                Asesmen Edukasi SMPLB · Ramah Tunarungu
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight mt-1">
                Siap Berlari &amp; Belajar?
              </h1>
              <p
                className={`mt-1.5 leading-relaxed font-medium ${
                  lt ? 'text-base' : 'text-sm'
                } ${hc ? 'text-slate-200' : 'text-slate-700'}`}
              >
                Masuk untuk mulai memilih karakter 3D, menjawab 8 soal seru, dan berlomba langsung hingga 4 pemain online!
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border-2 border-rose-500 bg-rose-50 text-rose-900 px-3.5 py-2.5 text-xs font-bold"
              >
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              <div
                className={`p-2.5 rounded-2xl border-2 text-center ${
                  hc ? 'bg-slate-900 border-amber-400' : 'bg-sky-50/95 border-sky-200'
                }`}
              >
                <Users className="w-5 h-5 text-sky-600 mx-auto mb-1" aria-hidden="true" />
                <p className="text-[11px] font-extrabold leading-tight">Online 4 Pemain</p>
              </div>
              <div
                className={`p-2.5 rounded-2xl border-2 text-center ${
                  hc ? 'bg-slate-900 border-amber-400' : 'bg-amber-50/95 border-amber-200'
                }`}
              >
                <Zap className="w-5 h-5 text-amber-600 mx-auto mb-1" aria-hidden="true" />
                <p className="text-[11px] font-extrabold leading-tight">Koin &amp; Turbo</p>
              </div>
              <div
                className={`p-2.5 rounded-2xl border-2 text-center ${
                  hc ? 'bg-slate-900 border-amber-400' : 'bg-emerald-50/95 border-emerald-200'
                }`}
              >
                <Vibrate className="w-5 h-5 text-emerald-600 mx-auto mb-1" aria-hidden="true" />
                <p className="text-[11px] font-extrabold leading-tight">Sinyal Getar</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogin}
              disabled={busyAction}
              className="btn-3d-gold w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl font-extrabold text-base cursor-pointer disabled:opacity-70"
            >
              <LogIn className="w-5 h-5" aria-hidden="true" />
              <span>{busyAction ? 'Membuka Google...' : 'Masuk dengan Google'}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen relative transition-colors ${
        hc ? 'bg-slate-950 text-white' : 'bg-sky-200 text-slate-900'
      }`}
    >
      {/* Bright Cartoon 3D Stadium Backdrop */}
      {!activeRace && !hc && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
        >
          <img
            src={stadiumLobbyBg}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-sky-500/20 via-transparent to-sky-900/25" />
        </div>
      )}

      {/* Top Game Navigation Header (No Leaderboard before playing!) */}
      <header
        className={`sticky top-0 z-40 px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3 sm:gap-6 ${
          hc
            ? 'bg-slate-950/95 border-b-2 border-amber-400 text-white'
            : activeRace
            ? 'bg-sky-900 border-b-2 border-amber-300 text-white shadow-md'
            : 'bg-gradient-to-b from-sky-900/65 to-transparent'
        }`}
      >
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveRace(null);
            setShowLeaderboard(false);
            setLobbyStep(1);
          }}
          className="whitespace-nowrap shrink-0"
        >
          <LariPintarLogo compact />
        </a>

        {/* Desktop Navigation: Sequential 4 Steps + Tutorial only */}
        {user && (
          <nav
            aria-label="Navigasi Tahapan Lomba"
            className={`hidden md:flex items-center gap-1.5 px-2 py-1.5 rounded-2xl ${
              hc ? 'bg-slate-900 border-2 border-amber-400' : 'game-panel-nav'
            }`}
          >
            {!activeRace &&
              LOBBY_STEPS.map((st) => {
                const isActive = lobbyStep === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => goToStep(st.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                      isActive ? 'btn-3d-gold' : 'text-white hover:bg-white/15'
                    }`}
                  >
                    {st.id}. {st.shortLabel}
                  </button>
                );
              })}
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                setShowTutorial(true);
              }}
              className="px-3.5 py-1.5 rounded-xl text-sm font-extrabold text-white hover:bg-white/15 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              Tutorial
            </button>
          </nav>
        )}

        {/* Coin Balance (read-only) + Keluar / Masuk Google */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {user && !activeRace && (
            <div
              title="Total Koin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/75 border-2 border-amber-300 text-amber-200 shadow-md"
            >
              <Coins className="w-4 h-4 text-amber-400" aria-hidden="true" />
              <span className="font-mono-num text-sm font-extrabold text-white">
                {profile?.totalCoins ?? 0}
              </span>
            </div>
          )}

          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="btn-3d-red inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleLogin}
              disabled={busyAction}
              className="btn-3d-gold inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Masuk Google</span>
            </button>
          )}
        </div>
      </header>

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
              setShowLeaderboard(false);
              if (user) {
                void ensureUserProfile(user).then(setProfile);
              }
            }}
            onOpenLeaderboard={() => setShowLeaderboard(true)}
          />
        </>
      ) : (
        <main id="top" className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 pt-2 pb-10 space-y-4">
          {/* Accessibility & Mobile Quick Nav Row */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {user && (
              <div className="flex flex-wrap items-center gap-1.5 md:hidden">
                <button
                  type="button"
                  onClick={() => {
                    unlockAudio();
                    setShowTutorial(true);
                  }}
                  className="btn-3d-green px-3 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Tutorial
                </button>
              </div>
            )}
            <div className="ml-auto">
              <HapticBanner settings={accessibility} onChange={setAccessibility} />
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-2xl border-2 border-rose-500 bg-rose-50/95 text-rose-900 px-4 py-3 text-sm font-bold shadow-md"
            >
              {errorMsg}
            </div>
          )}

          {!authReady ? (
            <div className={`rounded-3xl p-16 text-center font-bold text-base ${hc ? 'game-panel-gold-dark' : 'game-panel-gold'}`}>
              Menghubungkan ke arena lomba real-time...
            </div>
          ) : (
            /* 4 Sequential Pre-Race Lobby Pages */
            <>
              {/* Glossy 4-Step Sequential Progress Bar */}
              <div
                aria-label="Langkah Persiapan Lomba"
                className={`rounded-2xl p-2 sm:p-2.5 grid grid-cols-4 gap-1.5 sm:gap-2.5 ${
                  hc ? 'bg-slate-900 border-2 border-amber-400' : 'game-panel-nav'
                }`}
              >
                {LOBBY_STEPS.map((st) => {
                  const isCurrent = lobbyStep === st.id;
                  const isDone = lobbyStep > st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => goToStep(st.id)}
                      className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:px-3 rounded-xl font-extrabold text-xs sm:text-sm cursor-pointer transition-all ${
                        isCurrent
                          ? 'btn-3d-gold scale-[1.01]'
                          : isDone
                          ? 'bg-emerald-500/90 text-white border border-emerald-300 shadow-sm hover:brightness-105'
                          : 'bg-white/10 text-white/85 border border-white/15 hover:bg-white/20'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[11px] font-mono-num font-black shrink-0 ${
                          isCurrent
                            ? 'bg-amber-950/20 text-slate-950'
                            : isDone
                            ? 'bg-white text-emerald-700'
                            : 'bg-white/20 text-white'
                        }`}
                      >
                        {isDone ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : st.id}
                      </span>
                      <span className="truncate hidden sm:inline">{st.label}</span>
                      <span className="truncate sm:hidden">{st.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              {/* ================================================================= */}
              {/* PAGE 1: PILIH & HIAS KARAKTER 3D                                  */}
              {/* ================================================================= */}
              {lobbyStep === 1 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div
                      role="tablist"
                      aria-label="Pilih pemain yang dikustomisasi"
                      className={`inline-flex rounded-2xl p-1.5 gap-1.5 ${
                        hc ? 'bg-slate-900 border-2 border-amber-400' : 'game-panel-nav'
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
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-all whitespace-nowrap ${
                          editingPlayer === 1 ? 'btn-3d-gold' : 'text-white hover:bg-white/15'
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
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-all whitespace-nowrap ${
                          editingPlayer === 2 ? 'btn-3d-red' : 'text-white hover:bg-white/15'
                        }`}
                      >
                        Pemain 2 ({p2Avatar.displayName || 'Pelari 2'})
                      </button>
                    </div>
                    <p
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl ${
                        hc
                          ? 'text-slate-200 bg-slate-900 border border-slate-700'
                          : 'text-white bg-slate-900/55'
                      }`}
                    >
                      Halaman 1 dari 4 ·{' '}
                      {editingPlayer === 1
                        ? 'Tampilan Pemain 1 tersimpan ke akun.'
                        : 'Tampilan Pemain 2 dipakai saat Duel 1 Layar.'}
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

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={async () => {
                        await handleSaveAvatar();
                        goToStep(2);
                      }}
                      className="btn-3d-gold inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl font-extrabold text-sm sm:text-base cursor-pointer"
                    >
                      <span>Lanjut ke Pilih Materi</span>
                      <ArrowRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* ================================================================= */}
              {/* PAGE 2: PILIH MATERI SOAL                                         */}
              {/* ================================================================= */}
              {lobbyStep === 2 && (
                <section
                  className={`rounded-3xl p-5 sm:p-7 space-y-6 ${
                    hc ? 'game-panel-gold-dark text-white' : 'game-panel-gold text-slate-900'
                  }`}
                >
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-sky-600 mb-1">
                      Halaman 2 dari 4
                    </p>
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
                      <BookOpen className="w-7 h-7 text-sky-600" aria-hidden="true" />
                      <span>Pilih Materi Ujian Lomba</span>
                    </h1>
                    <p className={`text-sm font-medium mt-1 ${hc ? 'text-slate-300' : 'text-slate-700'}`}>
                      Pilih satu mata pelajaran atau campuran 5 mapel. Setiap pemain akan mendapat soal yang berbeda!
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                    {SUBJECT_OPTIONS.map((s) => {
                      const active = selectedSubject === s.id;
                      const style = SUBJECT_STYLES[s.id];
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSelectedSubject(s.id);
                            triggerHaptic('tap', accessibility.vibrationEnabled);
                          }}
                          className={`relative flex flex-col items-start p-4 sm:p-5 rounded-2xl border-2 text-left transition-all cursor-pointer min-h-[132px] ${
                            active
                              ? `${style.active} scale-[1.02]`
                              : hc
                              ? 'bg-slate-900 text-white border-slate-700 hover:border-amber-400'
                              : style.idle
                          }`}
                        >
                          {active && (
                            <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-white text-emerald-600 flex items-center justify-center shadow">
                              <Check className="w-4 h-4" aria-hidden="true" />
                            </span>
                          )}
                          <div className="mb-3">
                            <SubjectIcon id={s.id} />
                          </div>
                          <span className="text-base font-extrabold leading-tight">{s.label}</span>
                          <span className={`text-xs sm:text-sm font-medium mt-1 leading-snug ${hc && !active ? 'text-slate-300' : style.badge}`}>
                            {s.topic}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="btn-3d-blue inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-extrabold text-sm cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Kembali: Karakter</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => goToStep(3)}
                      className="btn-3d-gold inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl font-extrabold text-sm sm:text-base cursor-pointer"
                    >
                      <span>Lanjut ke Pilih Lintasan</span>
                      <ArrowRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                </section>
              )}

              {/* ================================================================= */}
              {/* PAGE 3: PILIH LOKASI LINTASAN 3D                                  */}
              {/* ================================================================= */}
              {lobbyStep === 3 && (
                <section
                  className={`rounded-3xl p-5 sm:p-7 space-y-6 ${
                    hc ? 'game-panel-gold-dark text-white' : 'game-panel-gold text-slate-900'
                  }`}
                >
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-sky-600 mb-1">
                      Halaman 3 dari 4
                    </p>
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
                      <MapPin className="w-7 h-7 text-sky-600" aria-hidden="true" />
                      <span>Pilih Lokasi Lintasan 3D</span>
                    </h1>
                    <p className={`text-sm font-medium mt-1 ${hc ? 'text-slate-300' : 'text-slate-700'}`}>
                      Pilih suasana dunia 3D untuk berlari melewati 8 gerbang soal dan menghindari rintangan!
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {LOCATION_OPTIONS.map((loc) => {
                      const active = selectedLocation === loc.id;
                      const imgSrc = LOCATION_MEDIA[loc.id];
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => {
                            setSelectedLocation(loc.id);
                            triggerHaptic('tap', accessibility.vibrationEnabled);
                          }}
                          className={`relative group h-44 sm:h-52 rounded-2xl overflow-hidden text-left transition-all cursor-pointer border-[4px] ${
                            active
                              ? 'border-emerald-400 ring-4 ring-emerald-300/70 shadow-[0_8px_22px_rgba(16,185,129,0.45)] -translate-y-0.5'
                              : 'border-white/90 hover:border-amber-300 shadow-lg hover:-translate-y-0.5'
                          }`}
                        >
                          {imgSrc ? (
                            <img
                              src={imgSrc}
                              alt={`Ilustrasi lokasi ${loc.label}`}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                                loc.id === 'beach' ? 'scale-[1.06]' : ''
                              }`}
                            />
                          ) : loc.id === 'city' ? (
                            <CityRoadArtwork />
                          ) : (
                            <ForestTrackArtwork />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
                          {active && (
                            <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1 shadow">
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Dipilih
                            </span>
                          )}
                          <div className="absolute bottom-3.5 left-4 right-4 text-white">
                            <p className="font-display text-xl font-extrabold leading-tight drop-shadow-sm">
                              {loc.label}
                            </p>
                            <p className="text-xs sm:text-sm font-medium text-white/90 leading-snug mt-0.5">
                              {loc.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="btn-3d-blue inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-extrabold text-sm cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Kembali: Materi</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => goToStep(4)}
                      className="btn-3d-gold inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl font-extrabold text-sm sm:text-base cursor-pointer"
                    >
                      <span>Lanjut ke Mulai Lomba</span>
                      <ArrowRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                </section>
              )}

              {/* ================================================================= */}
              {/* PAGE 4: PILIH MODE MAIN (ONLINE 4P / DUEL 1 LAYAR / LATIHAN)      */}
              {/* ================================================================= */}
              {lobbyStep === 4 && (
                <section
                  className={`rounded-3xl p-5 sm:p-7 space-y-5 ${
                    hc ? 'game-panel-gold-dark text-white' : 'game-panel-gold text-slate-900'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-sky-600 mb-1">
                        Halaman 4 dari 4 · Siap Berlari!
                      </p>
                      <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
                        <Sparkles className="w-7 h-7 text-amber-500" aria-hidden="true" />
                        <span>Pilih Mode Bermain &amp; Latihan</span>
                      </h1>
                    </div>

                    {/* Compact Runner Stats Strip (no leaderboard shown before race!) */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border-2 border-amber-300 text-amber-900 text-xs font-extrabold">
                        <StatIcon kind="trophy" />
                        <span className="font-mono-num">{profile?.totalWins ?? 0} Menang</span>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 text-xs font-extrabold">
                        <StatIcon kind="flag" />
                        <span className="font-mono-num">{profile?.gamesPlayed ?? 0} Lomba</span>
                      </div>
                    </div>
                  </div>

                  {/* Chosen Setup Summary Chips (click to jump back) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className={`p-3 rounded-2xl border-2 flex items-center gap-3 text-left cursor-pointer transition-colors ${
                        hc
                          ? 'bg-slate-900 border-slate-700 hover:border-amber-400'
                          : 'bg-white/90 border-sky-200 hover:border-sky-400'
                      }`}
                    >
                      <CharacterIcon type={avatar.characterType} />
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold opacity-65">Karakter (Ubah)</p>
                        <p className="text-sm font-extrabold truncate">
                          {avatar.displayName || 'Pelari 1'}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className={`p-3 rounded-2xl border-2 flex items-center gap-3 text-left cursor-pointer transition-colors ${
                        hc
                          ? 'bg-slate-900 border-slate-700 hover:border-amber-400'
                          : 'bg-white/90 border-sky-200 hover:border-sky-400'
                      }`}
                    >
                      <SubjectIcon id={selectedSubject} />
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold opacity-65">Materi (Ubah)</p>
                        <p className="text-sm font-extrabold truncate">
                          {selectedSubjectMeta.label}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => goToStep(3)}
                      className={`p-3 rounded-2xl border-2 flex items-center gap-3 text-left cursor-pointer transition-colors ${
                        hc
                          ? 'bg-slate-900 border-slate-700 hover:border-amber-400'
                          : 'bg-white/90 border-sky-200 hover:border-sky-400'
                      }`}
                    >
                      <span className="text-2xl shrink-0" aria-hidden="true">
                        {selectedLocationMeta.emoji}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold opacity-65">Lintasan (Ubah)</p>
                        <p className="text-sm font-extrabold truncate">
                          {selectedLocationMeta.label}
                        </p>
                      </div>
                    </button>
                  </div>

                  {/* 4 Play Mode Cards (Online 4P Host, Join Online 4P, Local 2P, Solo Practice) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* Create Online 4-Player Room */}
                    <div
                      className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3.5 ${
                        hc
                          ? 'bg-slate-900 border-sky-500'
                          : 'bg-white/92 border-sky-300 shadow-sm'
                      }`}
                    >
                      <div>
                        <h2 className="font-display text-lg font-extrabold flex items-center gap-2">
                          <PlusCircle className="w-5 h-5 text-sky-600" aria-hidden="true" />
                          <span>Buat Ruang Online (Maks. 4 Pemain)</span>
                        </h2>
                        <p className="text-xs font-medium opacity-85 mt-1 leading-relaxed">
                          Bagikan kode ruang untuk balapan langsung hingga 4 teman dari perangkat berbeda secara real-time dengan soal berbeda!
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleCreateRoom}
                        disabled={busyAction}
                        className="btn-3d-blue w-full py-3 px-4 rounded-xl font-extrabold text-sm cursor-pointer disabled:opacity-60"
                      >
                        {busyAction ? 'Membuat Ruang...' : 'Buat Ruang Online 4 Pemain'}
                      </button>
                    </div>

                    {/* Join Online Room */}
                    <div
                      className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
                        hc
                          ? 'bg-slate-900 border-emerald-500'
                          : 'bg-white/92 border-emerald-300 shadow-sm'
                      }`}
                    >
                      <div>
                        <h2 className="font-display text-lg font-extrabold flex items-center gap-2">
                          <Users className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                          <span>Gabung Ruang Teman Online</span>
                        </h2>
                        <p className="text-xs font-medium opacity-85 mt-1">
                          Masukkan kode ruang dari temanmu atau klik ruang yang masih tersedia (maks. 4 pemain).
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={joinCode}
                            maxLength={10}
                            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                            placeholder="Kode (mis: A7K2P)"
                            aria-label="Masukkan kode ruang lomba"
                            className={`flex-1 min-w-0 px-3 py-2.5 rounded-xl border-2 font-mono-num font-bold text-sm uppercase focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                              hc
                                ? 'bg-slate-950 text-white border-amber-400'
                                : 'bg-white text-slate-900 border-emerald-300'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => handleJoinRoom()}
                            disabled={busyAction}
                            className="btn-3d-green px-5 py-2.5 rounded-xl font-extrabold text-sm whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Gabung
                          </button>
                        </div>

                        {waitingRooms.length > 0 && (
                          <div className="space-y-1 pt-0.5">
                            <p className="text-xs font-bold opacity-75">Ruang Terbuka:</p>
                            <div className="flex flex-wrap gap-1.5">
                              {waitingRooms.slice(0, 4).map((r) => {
                                const count = Array.isArray(r.playerUids)
                                  ? r.playerUids.length
                                  : r.guestUid
                                  ? 2
                                  : 1;
                                return (
                                  <button
                                    key={r.roomCode}
                                    type="button"
                                    onClick={() => handleJoinRoom(r.roomCode)}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-slate-900 text-xs font-bold hover:bg-emerald-100 cursor-pointer"
                                  >
                                    <span className="font-mono-num text-emerald-700">
                                      {r.roomCode}
                                    </span>
                                    <span className="opacity-50">·</span>
                                    <span className="truncate max-w-[80px]">{r.hostName}</span>
                                    <span className="font-mono-num text-[11px] bg-emerald-600 text-white px-1.5 py-0.5 rounded">
                                      {count}/4
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Same-Screen 2-Player Duel */}
                    <div
                      className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3.5 ${
                        hc
                          ? 'bg-slate-900 border-amber-400'
                          : 'bg-white/92 border-amber-300 shadow-sm'
                      }`}
                    >
                      <div>
                        <h2 className="font-display text-lg font-extrabold flex items-center gap-2">
                          <Gamepad2 className="w-5 h-5 text-amber-600" aria-hidden="true" />
                          <span>Duel 1 Layar (2 Pemain)</span>
                        </h2>
                        <p className="text-xs font-medium opacity-85 mt-1 leading-relaxed">
                          Main berdua bersama teman di satu layar dengan tombol Kiri/Kanan &amp; soal berbeda.
                        </p>
                        <p className={`text-xs font-bold mt-2 ${hc ? 'text-slate-200' : 'text-slate-700'}`}>
                          <span className={hc ? 'text-sky-300' : 'text-sky-700'}>
                            P1: {avatar.displayName || 'Pelari 1'}
                          </span>
                          <span className="mx-2 opacity-50">vs</span>
                          <span className={hc ? 'text-rose-300' : 'text-rose-700'}>
                            P2: {p2Avatar.displayName || 'Pelari 2'}
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleStartLocal2P}
                        disabled={busyAction}
                        className="btn-3d-gold w-full py-3 px-4 rounded-xl font-extrabold text-sm cursor-pointer disabled:opacity-60"
                      >
                        Mulai Duel 1 Layar (2 Pemain)
                      </button>
                    </div>

                    {/* Solo Practice (on the final page right before starting!) */}
                    <div
                      className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3.5 ${
                        hc
                          ? 'bg-slate-900 border-indigo-400'
                          : 'bg-white/92 border-indigo-200 shadow-sm'
                      }`}
                    >
                      <div>
                        <h2 className="font-display text-lg font-extrabold flex items-center gap-2">
                          <Play className="w-5 h-5 text-indigo-600" aria-hidden="true" />
                          <span>Latihan Mandiri (1 Pemain)</span>
                        </h2>
                        <p className="text-xs font-medium opacity-85 mt-1 leading-relaxed">
                          Berlatih melewati 8 gerbang soal sendiri sebelum lomba bersama teman. Papan Skor akan muncul setelah kamu mencapai garis finis!
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleStartSolo}
                        disabled={busyAction}
                        className="btn-3d-indigo w-full py-3 px-4 rounded-xl font-extrabold text-sm cursor-pointer disabled:opacity-60"
                      >
                        Mulai Lari Latihan Mandiri
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-start pt-1">
                    <button
                      type="button"
                      onClick={() => goToStep(3)}
                      className="btn-3d-blue inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-extrabold text-sm cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Kembali: Lintasan</span>
                    </button>
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      )}

      {/* Leaderboard Modal (Only accessible AFTER finishing a race!) */}
      {user && activeRace && (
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
