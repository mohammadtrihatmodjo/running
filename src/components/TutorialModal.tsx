import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Coins,
  Flag,
  HelpCircle,
  RefreshCw,
  RotateCcw,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { AccessibilitySettings } from '../types/game';
import { triggerHaptic } from '../utils/haptics';
import { playCoinSound, playCorrectSound, unlockAudio } from '../utils/soundEffects';

interface TutorialModalProps {
  open: boolean;
  onClose: () => void;
  accessibility: AccessibilitySettings;
}

const STEPS = [
  { id: 0, shortLabel: '1. Kontrol' },
  { id: 1, shortLabel: '2. Koin & Suara' },
  { id: 2, shortLabel: '3. Jebakan' },
  { id: 3, shortLabel: '4. Gerbang Soal' },
] as const;

export default function TutorialModal({
  open,
  onClose,
  accessibility,
}: TutorialModalProps) {
  const [step, setStep] = useState(0);
  const [demoLane, setDemoLane] = useState<-1 | 0 | 1>(0);
  const [demoJumping, setDemoJumping] = useState(false);

  if (!open) return null;

  const hc = accessibility.highContrast;
  const lt = accessibility.largeText;

  const triggerDemoJump = () => {
    unlockAudio();
    setDemoJumping(true);
    triggerHaptic('tap', accessibility.vibrationEnabled, 'Simulasi Lompat!');
    window.setTimeout(() => setDemoJumping(false), 450);
  };

  const handleClose = () => {
    setStep(0);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-sky-950/65 backdrop-blur-sm"
    >
      <div
        className={`w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl overflow-hidden ${
          hc ? 'game-panel-gold-dark text-white' : 'game-panel-gold text-slate-900'
        }`}
      >
        {/* Bright Stadium-Blue Glossy Header */}
        <div
          className={`flex items-center justify-between px-5 sm:px-6 py-4 border-b-[3px] ${
            hc
              ? 'bg-slate-900 border-amber-400'
              : 'bg-gradient-to-r from-sky-600 via-sky-500 to-blue-600 border-amber-300 text-white'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-white text-amber-950 flex items-center justify-center shadow-md shrink-0">
              <BookOpen className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="tutorial-modal-title"
                className="font-display text-lg sm:text-2xl font-extrabold game-text-shadow"
              >
                Tutorial Cara Bermain
              </h2>
              <p className={`text-xs font-semibold ${hc ? 'text-slate-300' : 'text-sky-100'}`}>
                Panduan visual ramah SMPLB · Langkah {step + 1} dari 4
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup Tutorial"
            className="btn-3d-red p-2 rounded-xl cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Glossy Step Selector Tabs */}
        <div
          className={`px-4 sm:px-6 py-3 border-b-2 flex flex-wrap gap-2 ${
            hc ? 'bg-slate-900 border-slate-700' : 'bg-sky-50/90 border-amber-200'
          }`}
        >
          {STEPS.map((s) => {
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setStep(s.id);
                  triggerHaptic('tap', accessibility.vibrationEnabled);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'btn-3d-gold'
                    : hc
                    ? 'bg-slate-800 text-slate-200 border-2 border-slate-600 hover:border-amber-400'
                    : 'bg-white text-sky-900 border-2 border-sky-200 hover:bg-sky-100'
                }`}
              >
                {s.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Step Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-extrabold">
                  Langkah 1: Kendalikan Karakter ke Kiri, Kanan &amp; Lompat
                </h3>
                <p
                  className={`mt-1 leading-relaxed font-medium ${
                    lt ? 'text-base' : 'text-sm'
                  } ${hc ? 'text-slate-200' : 'text-slate-700'}`}
                >
                  Lintasan lari memiliki <strong>3 jalur</strong> (Kiri, Tengah, Kanan). Coba klik
                  tombol simulasi di bawah ini untuk melihat cara pelari berpindah jalur!
                </p>
              </div>

              {/* Interactive Mini 3-Lane Stadium Playground */}
              <div
                className={`rounded-2xl border-[3px] p-4 ${
                  hc
                    ? 'bg-slate-900 border-amber-400'
                    : 'bg-gradient-to-b from-sky-100 to-emerald-50 border-sky-300 shadow-inner'
                }`}
              >
                <div className="grid grid-cols-3 gap-2.5 mb-4">
                  {([-1, 0, 1] as const).map((laneIdx) => {
                    const isHere = demoLane === laneIdx;
                    const laneName =
                      laneIdx === -1
                        ? 'Jalur Kiri'
                        : laneIdx === 0
                        ? 'Jalur Tengah'
                        : 'Jalur Kanan';
                    return (
                      <div
                        key={laneIdx}
                        className={`h-24 rounded-2xl border-2 flex flex-col items-center justify-center relative transition-all ${
                          isHere
                            ? hc
                              ? 'bg-sky-900/70 border-amber-400 shadow-md'
                              : 'bg-gradient-to-b from-rose-500 to-orange-500 text-white border-amber-300 ring-2 ring-amber-300 shadow-md'
                            : hc
                            ? 'bg-slate-950 border-slate-700'
                            : 'bg-gradient-to-b from-rose-400/30 to-orange-400/25 border-white text-slate-800'
                        }`}
                      >
                        <span className="text-[11px] font-extrabold mb-1">{laneName}</span>
                        {isHere ? (
                          <span
                            className={`text-4xl transition-transform duration-200 ${
                              demoJumping ? '-translate-y-4 scale-110' : ''
                            }`}
                            aria-label="Posisi karakter simulasi"
                          >
                            🏃
                          </span>
                        ) : (
                          <span className="text-xl opacity-35" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDemoLane((l) => (l > -1 ? ((l - 1) as -1 | 0 | 1) : -1));
                      triggerHaptic('tap', accessibility.vibrationEnabled);
                    }}
                    className="btn-3d-blue inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-extrabold text-sm cursor-pointer min-h-[44px]"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Kiri</span>
                  </button>

                  <button
                    type="button"
                    onClick={triggerDemoJump}
                    className="btn-3d-gold inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-extrabold text-sm cursor-pointer min-h-[44px]"
                  >
                    <ArrowUp className="w-4 h-4" aria-hidden="true" />
                    <span>Lompat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDemoLane((l) => (l < 1 ? ((l + 1) as -1 | 0 | 1) : 1));
                      triggerHaptic('tap', accessibility.vibrationEnabled);
                    }}
                    className="btn-3d-blue inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-extrabold text-sm cursor-pointer min-h-[44px]"
                  >
                    <span>Kanan</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Dual-player keyboard hint */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  className={`p-3.5 rounded-2xl border-2 ${
                    hc ? 'bg-slate-900 border-sky-400' : 'bg-sky-50 border-sky-300'
                  }`}
                >
                  <p className="text-xs font-extrabold text-sky-700 mb-1">
                    Pemain 1 (Layar Kiri / Solo)
                  </p>
                  <p className="text-sm font-semibold">
                    Tombol Sentuh Kiri/Lompat/Kanan atau Keyboard:{' '}
                    <span className="font-mono-num font-extrabold">A · W · D</span>
                  </p>
                </div>
                <div
                  className={`p-3.5 rounded-2xl border-2 ${
                    hc ? 'bg-slate-900 border-rose-400' : 'bg-rose-50 border-rose-300'
                  }`}
                >
                  <p className="text-xs font-extrabold text-rose-700 mb-1">
                    Pemain 2 (Mode Duel 1 Layar)
                  </p>
                  <p className="text-sm font-semibold">
                    Tombol Sentuh Kanan Layar atau Tombol Panah:{' '}
                    <span className="font-mono-num font-extrabold">◀ · ▲ · ▶</span>
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-extrabold">
                  Langkah 2: Ambil Koin, Permata &amp; Booster Kecepatan
                </h3>
                <p
                  className={`mt-1 leading-relaxed font-medium ${
                    lt ? 'text-base' : 'text-sm'
                  } ${hc ? 'text-slate-200' : 'text-slate-700'}`}
                >
                  Selama berlari menuju gerbang soal, arahkan karaktermu untuk mengambil benda
                  berbonus berikut agar skor semakin tinggi dan lari makin kencang!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div
                  className={`p-4 rounded-2xl border-[3px] ${
                    hc ? 'bg-slate-900 border-amber-400' : 'game-stat-amber'
                  }`}
                >
                  <div className="text-4xl mb-2" aria-hidden="true">
                    🪙
                  </div>
                  <p className="font-extrabold text-base flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-amber-600" aria-hidden="true" />
                    <span>Koin Emas</span>
                  </p>
                  <p className="text-xs font-medium mt-1 leading-relaxed opacity-90">
                    Menambah <strong>+1 Koin</strong> dan <strong>+25 Poin</strong> disertai efek
                    suara koin &amp; getar lembut. Kumpulkan 3 Koin untuk tombol Turbo!
                  </p>
                </div>

                <div
                  className={`p-4 rounded-2xl border-[3px] ${
                    hc ? 'bg-slate-900 border-sky-400' : 'game-stat-sky'
                  }`}
                >
                  <div className="text-4xl mb-2" aria-hidden="true">
                    💎
                  </div>
                  <p className="font-extrabold text-base">Permata Biru</p>
                  <p className="text-xs font-medium mt-1 leading-relaxed opacity-90">
                    Memberikan bonus besar <strong>+50 Poin</strong> langsung setiap kali kamu
                    melewatinya di lintasan!
                  </p>
                </div>

                <div
                  className={`p-4 rounded-2xl border-[3px] ${
                    hc ? 'bg-slate-900 border-emerald-400' : 'game-stat-mint'
                  }`}
                >
                  <div className="text-4xl mb-2" aria-hidden="true">
                    ⚡
                  </div>
                  <p className="font-extrabold text-base flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    <span>Booster Turbo</span>
                  </p>
                  <p className="text-xs font-medium mt-1 leading-relaxed opacity-90">
                    Membuat karakter melesat <strong>super cepat</strong> selama beberapa detik dan
                    menambah <strong>+40 Poin</strong>!
                  </p>
                </div>
              </div>

              <div
                className={`p-4 rounded-2xl border-2 flex flex-wrap items-center justify-between gap-3 ${
                  hc ? 'bg-slate-900 border-slate-700' : 'bg-white border-sky-200 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Volume2 className="w-5 h-5 text-sky-600 shrink-0" aria-hidden="true" />
                  <p className="text-sm font-semibold">
                    Notifikasi <strong>Getaran Visual</strong> dan <strong>Efek Suara</strong>{' '}
                    otomatis aktif saat dapat koin dan menjawab soal!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    unlockAudio();
                    playCoinSound(accessibility.soundEnabled);
                    triggerHaptic(
                      'coin',
                      accessibility.vibrationEnabled,
                      'Contoh Suara & Getar Koin!'
                    );
                  }}
                  className="btn-3d-gold px-4 py-2 rounded-xl font-extrabold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Coba Suara Koin
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-extrabold flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
                  <span>Langkah 3: Hati-Hati Kulit Pisang &amp; Jebakan Tikus!</span>
                </h3>
                <p
                  className={`mt-1 leading-relaxed font-medium ${
                    lt ? 'text-base' : 'text-sm'
                  } ${hc ? 'text-slate-200' : 'text-slate-700'}`}
                >
                  Di sepanjang lintasan terdapat dua jenis rintangan jebakan lucu yang harus kamu
                  hindari dengan berpindah jalur atau melompat.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  className={`p-4 rounded-2xl border-[3px] ${
                    hc
                      ? 'bg-slate-900 border-amber-400'
                      : 'bg-gradient-to-b from-amber-50 to-yellow-100 border-amber-400 shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-4xl" aria-hidden="true">
                      🍌
                    </span>
                    <div>
                      <p className="font-display font-extrabold text-base">Jebakan Kulit Pisang</p>
                      <p className="text-xs font-extrabold text-rose-600">
                        Bahaya: Terpeleset &amp; Jatuh!
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-medium leading-relaxed opacity-95">
                    Jika karakter menginjak kulit pisang kuning di lintasan, karakter akan
                    terpeleset pusing dan <strong>harus mengulang lagi dari Garis Start</strong>!
                  </p>
                </div>

                <div
                  className={`p-4 rounded-2xl border-[3px] ${
                    hc
                      ? 'bg-slate-900 border-rose-400'
                      : 'bg-gradient-to-b from-rose-50 to-red-100 border-rose-400 shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-4xl" aria-hidden="true">
                      🪤
                    </span>
                    <div>
                      <p className="font-display font-extrabold text-base">Jebakan Tikus</p>
                      <p className="text-xs font-extrabold text-rose-700">
                        Bahaya: Terpental ke Start!
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-medium leading-relaxed opacity-95">
                    Jebakan kayu dengan umpan keju akan menjepret kakimu jika ditabrak. Hati-hati,
                    karakter juga akan <strong>kembali ke Garis Start</strong>!
                  </p>
                </div>
              </div>

              <div
                className={`p-4 rounded-2xl border-2 space-y-2 ${
                  hc ? 'bg-slate-900 border-emerald-400' : 'bg-emerald-50 border-emerald-300'
                }`}
              >
                <p className="font-extrabold text-sm flex items-center gap-2 text-emerald-700">
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Tips Aman Melewati Rintangan:</span>
                </p>
                <ul className="text-sm font-medium space-y-1 list-disc list-inside opacity-95">
                  <li>
                    Lihat jauh ke depan sebelum sampai di jebakan, lalu tekan{' '}
                    <strong>Kiri</strong> atau <strong>Kanan</strong> untuk pindah ke jalur kosong.
                  </li>
                  <li>
                    Kamu juga bisa menekan tombol <strong>Lompat (⬆️)</strong> tepat sebelum
                    melewati kulit pisang atau jebakan tikus!
                  </li>
                  <li>
                    Semakin dekat menuju <strong>Garis Finis (Gerbang 7–8)</strong>, rintangan
                    semakin rapat — tetap fokus ya!
                  </li>
                </ul>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-extrabold flex items-center gap-2">
                  <Flag className="w-5 h-5 text-sky-600 shrink-0" aria-hidden="true" />
                  <span>Langkah 4: Jawab 8 Gerbang Soal &amp; Jadi Juara!</span>
                </h3>
                <p
                  className={`mt-1 leading-relaxed font-medium ${
                    lt ? 'text-base' : 'text-sm'
                  } ${hc ? 'text-slate-200' : 'text-slate-700'}`}
                >
                  Setiap kali memasuki gerbang biru bercahaya, kartu soal pilihan ganda{' '}
                  <strong>A–D</strong> akan muncul. Jawab dengan benar untuk membuka gerbang dan
                  melaju lagi!
                </p>
              </div>

              {/* Sample visual question preview */}
              <div
                className={`p-4 rounded-2xl border-[3px] ${
                  hc ? 'bg-slate-900 border-sky-400' : 'game-stat-sky'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-extrabold text-sky-800 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Contoh Tampilan Gerbang Soal</span>
                  </span>
                  <span className="text-xs font-extrabold text-sky-900">Gerbang 1/8</span>
                </div>
                <p className="font-display font-extrabold text-base mb-3">
                  ❓ Kata tanya untuk menanyakan nama orang adalah ...
                </p>
                <div className="grid grid-cols-2 gap-2.5 text-xs font-extrabold">
                  <div className="btn-3d-green px-3.5 py-2.5 rounded-xl flex items-center gap-2">
                    <span>A. Siapa</span>
                    <CheckCircle2 className="w-4 h-4 ml-auto" aria-hidden="true" />
                  </div>
                  <div
                    className={`px-3.5 py-2.5 rounded-xl border-2 ${
                      hc
                        ? 'bg-slate-950 border-slate-700 text-white'
                        : 'bg-white border-sky-200 text-slate-800'
                    }`}
                  >
                    B. Kapan
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  className={`p-4 rounded-2xl border-2 ${
                    hc ? 'bg-slate-900 border-slate-700' : 'bg-white border-amber-200 shadow-sm'
                  }`}
                >
                  <p className="font-extrabold text-sm flex items-center gap-1.5 mb-1">
                    <RefreshCw className="w-4 h-4 text-amber-600" aria-hidden="true" />
                    <span>Soal Baru Anti-Hafalan</span>
                  </p>
                  <p className="text-xs font-medium leading-relaxed opacity-90">
                    Jika jawaban salah atau menekan <strong>Ganti Soal</strong>, soal otomatis
                    diganti dengan soal baru. Soal Pemain 1 &amp; 2 selalu berbeda!
                  </p>
                </div>

                <div
                  className={`p-4 rounded-2xl border-2 ${
                    hc ? 'bg-slate-900 border-slate-700' : 'bg-white border-emerald-200 shadow-sm'
                  }`}
                >
                  <p className="font-extrabold text-sm flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    <span>Efek Suara &amp; Getar Sukses</span>
                  </p>
                  <p className="text-xs font-medium leading-relaxed opacity-90">
                    Setiap jawaban benar memutar efek suara kemenangan &amp; membuka gerbang. Siapa
                    tercepat melewati 8 gerbang ke garis finis, dialah juaranya!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div
          className={`px-5 sm:px-6 py-4 border-t-2 flex items-center justify-between gap-3 ${
            hc ? 'bg-slate-900 border-slate-700' : 'bg-sky-50/90 border-amber-200'
          }`}
        >
          <button
            type="button"
            disabled={step === 0}
            onClick={() => {
              setStep((s) => Math.max(0, s - 1));
              triggerHaptic('tap', accessibility.vibrationEnabled);
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 text-sm font-extrabold transition-all ${
              step === 0
                ? 'opacity-40 cursor-not-allowed border-slate-300 bg-slate-100 text-slate-500'
                : hc
                ? 'border-amber-400 hover:bg-slate-800 text-white cursor-pointer'
                : 'bg-white border-sky-300 hover:bg-sky-100 text-sky-900 cursor-pointer shadow-sm'
            }`}
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                setStep((s) => Math.min(3, s + 1));
                triggerHaptic('tap', accessibility.vibrationEnabled);
              }}
              className="btn-3d-blue inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer"
            >
              <span>Lanjut</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                playCorrectSound(accessibility.soundEnabled);
                triggerHaptic('correct', accessibility.vibrationEnabled, 'Siap Berlomba!');
                handleClose();
              }}
              className="btn-3d-green inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Siap Bermain!</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
