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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75"
    >
      <div
        className={`w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
          hc
            ? 'bg-slate-950 text-white border-amber-400'
            : 'bg-white text-slate-900 border-slate-200'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between px-5 sm:px-6 py-4 border-b ${
            hc ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="tutorial-modal-title" className="font-display text-lg sm:text-xl font-bold">
                Tutorial Cara Bermain
              </h2>
              <p className={`text-xs ${hc ? 'text-slate-300' : 'text-slate-500'}`}>
                Panduan visual langkah demi langkah untuk pelari SMPLB · Langkah {step + 1} dari 4
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup Tutorial"
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              hc
                ? 'border-slate-700 hover:bg-slate-800 text-white'
                : 'border-slate-200 hover:bg-slate-100 text-slate-700'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Navigation Tabs */}
        <div
          className={`px-5 sm:px-6 py-3 border-b flex flex-wrap gap-1.5 ${
            hc ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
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
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white'
                    : hc
                    ? 'text-slate-300 hover:bg-slate-800'
                    : 'text-slate-700 hover:bg-slate-200/70'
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
                <h3 className="font-display text-lg sm:text-xl font-bold">
                  Langkah 1: Kendalikan Karakter ke Kiri, Kanan &amp; Lompat
                </h3>
                <p className={`mt-1 leading-relaxed ${lt ? 'text-base' : 'text-sm'} ${hc ? 'text-slate-200' : 'text-slate-600'}`}>
                  Lintasan lari memiliki <strong>3 jalur</strong> (Kiri, Tengah, Kanan). Coba klik
                  tombol simulasi di bawah ini untuk melihat cara pelari berpindah jalur!
                </p>
              </div>

              {/* Interactive Mini 3-Lane Playground */}
              <div
                className={`rounded-2xl border p-4 ${
                  hc ? 'bg-slate-900 border-slate-700' : 'bg-sky-50 border-sky-200'
                }`}
              >
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {([-1, 0, 1] as const).map((laneIdx) => {
                    const isHere = demoLane === laneIdx;
                    const laneName =
                      laneIdx === -1 ? 'Jalur Kiri' : laneIdx === 0 ? 'Jalur Tengah' : 'Jalur Kanan';
                    return (
                      <div
                        key={laneIdx}
                        className={`h-24 rounded-xl border flex flex-col items-center justify-center relative transition-colors ${
                          isHere
                            ? hc
                              ? 'bg-sky-900/60 border-amber-400'
                              : 'bg-white border-sky-500 shadow-sm'
                            : hc
                            ? 'bg-slate-950 border-slate-800'
                            : 'bg-sky-100/60 border-sky-200'
                        }`}
                      >
                        <span className="text-[11px] font-semibold opacity-70 mb-1">
                          {laneName}
                        </span>
                        {isHere ? (
                          <span
                            className={`text-3xl transition-transform duration-200 ${
                              demoJumping ? '-translate-y-4 scale-110' : ''
                            }`}
                            aria-label="Posisi karakter simulasi"
                          >
                            🏃
                          </span>
                        ) : (
                          <span className="text-xl opacity-30" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDemoLane((l) => (l > -1 ? ((l - 1) as -1 | 0 | 1) : -1));
                      triggerHaptic('tap', accessibility.vibrationEnabled);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer min-h-[44px]"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Kiri</span>
                  </button>

                  <button
                    type="button"
                    onClick={triggerDemoJump}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-sm cursor-pointer min-h-[44px]"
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
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer min-h-[44px]"
                  >
                    <span>Kanan</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Dual-player keyboard hint */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  className={`p-3.5 rounded-xl border ${
                    hc ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <p className="text-xs font-bold text-sky-600 mb-1">Pemain 1 (Layar Kiri / Solo)</p>
                  <p className="text-sm font-semibold">
                    Tombol Sentuh Kiri/Lompat/Kanan atau Keyboard:{' '}
                    <span className="font-mono-num font-extrabold">A · W · D</span>
                  </p>
                </div>
                <div
                  className={`p-3.5 rounded-xl border ${
                    hc ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <p className="text-xs font-bold text-rose-600 mb-1">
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
                <h3 className="font-display text-lg sm:text-xl font-bold">
                  Langkah 2: Ambil Koin, Permata &amp; Booster Kecepatan
                </h3>
                <p className={`mt-1 leading-relaxed ${lt ? 'text-base' : 'text-sm'} ${hc ? 'text-slate-200' : 'text-slate-600'}`}>
                  Selama berlari menuju gerbang soal, arahkan karaktermu untuk mengambil benda
                  berbonus berikut agar skor semakin tinggi dan lari makin kencang!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div
                  className={`p-4 rounded-xl border ${
                    hc ? 'bg-slate-900 border-amber-400' : 'bg-amber-50 border-amber-200'
                  }`}
                >
                  <div className="text-3xl mb-2" aria-hidden="true">
                    🪙
                  </div>
                  <p className="font-bold text-base flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-amber-600" aria-hidden="true" />
                    <span>Koin Emas</span>
                  </p>
                  <p className="text-xs mt-1 leading-relaxed opacity-90">
                    Menambah <strong>+1 Koin</strong> dan <strong>+25 Poin</strong> disertai efek
                    suara koin &amp; getar lembut. Kumpulkan 3 Koin untuk tombol Turbo!
                  </p>
                </div>

                <div
                  className={`p-4 rounded-xl border ${
                    hc ? 'bg-slate-900 border-sky-400' : 'bg-sky-50 border-sky-200'
                  }`}
                >
                  <div className="text-3xl mb-2" aria-hidden="true">
                    💎
                  </div>
                  <p className="font-bold text-base">Permata Biru</p>
                  <p className="text-xs mt-1 leading-relaxed opacity-90">
                    Memberikan bonus besar <strong>+50 Poin</strong> langsung setiap kali kamu
                    melewatinya di lintasan!
                  </p>
                </div>

                <div
                  className={`p-4 rounded-xl border ${
                    hc ? 'bg-slate-900 border-cyan-400' : 'bg-cyan-50 border-cyan-200'
                  }`}
                >
                  <div className="text-3xl mb-2" aria-hidden="true">
                    ⚡
                  </div>
                  <p className="font-bold text-base flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-cyan-600" aria-hidden="true" />
                    <span>Booster Turbo</span>
                  </p>
                  <p className="text-xs mt-1 leading-relaxed opacity-90">
                    Membuat karakter melesat <strong>super cepat</strong> selama beberapa detik dan
                    menambah <strong>+40 Poin</strong>!
                  </p>
                </div>
              </div>

              <div
                className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                  hc ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Volume2 className="w-5 h-5 text-sky-600 shrink-0" aria-hidden="true" />
                  <p className="text-sm font-medium">
                    Notifikasi <strong>Getaran Visual</strong> dan <strong>Efek Suara</strong>{' '}
                    otomatis aktif saat dapat koin dan menjawab soal!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    unlockAudio();
                    playCoinSound(accessibility.soundEnabled);
                    triggerHaptic('coin', accessibility.vibrationEnabled, 'Contoh Suara & Getar Koin!');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Coba Suara Koin
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
                  <span>Langkah 3: Hati-Hati Kulit Pisang &amp; Jebakan Tikus!</span>
                </h3>
                <p className={`mt-1 leading-relaxed ${lt ? 'text-base' : 'text-sm'} ${hc ? 'text-slate-200' : 'text-slate-600'}`}>
                  Di sepanjang lintasan terdapat dua jenis rintangan jebakan lucu yang harus kamu
                  hindari dengan berpindah jalur atau melompat.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  className={`p-4 rounded-xl border ${
                    hc ? 'bg-slate-900 border-amber-400' : 'bg-amber-50 border-amber-300'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-4xl" aria-hidden="true">
                      🍌
                    </span>
                    <div>
                      <p className="font-display font-bold text-base">Jebakan Kulit Pisang</p>
                      <p className="text-xs font-semibold text-rose-600">
                        Bahaya: Terpeleset &amp; Jatuh!
                      </p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed opacity-90">
                    Jika karakter menginjak kulit pisang kuning di lintasan, karakter akan
                    terpeleset pusing dan <strong>harus mengulang lagi dari Garis Start</strong>!
                  </p>
                </div>

                <div
                  className={`p-4 rounded-xl border ${
                    hc ? 'bg-slate-900 border-rose-400' : 'bg-rose-50 border-rose-300'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-4xl" aria-hidden="true">
                      🪤
                    </span>
                    <div>
                      <p className="font-display font-bold text-base">Jebakan Tikus</p>
                      <p className="text-xs font-semibold text-rose-600">
                        Bahaya: Terpental ke Start!
                      </p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed opacity-90">
                    Jebakan kayu dengan umpan keju akan menjepret kakimu jika ditabrak. Hati-hati,
                    karakter juga akan <strong>kembali ke Garis Start</strong>!
                  </p>
                </div>
              </div>

              <div
                className={`p-4 rounded-xl border space-y-2 ${
                  hc ? 'bg-slate-900 border-emerald-400' : 'bg-emerald-50 border-emerald-200'
                }`}
              >
                <p className="font-bold text-sm flex items-center gap-2 text-emerald-700">
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Tips Aman Melewati Rintangan:</span>
                </p>
                <ul className="text-sm space-y-1 list-disc list-inside opacity-90">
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
                <h3 className="font-display text-lg sm:text-xl font-bold flex items-center gap-2">
                  <Flag className="w-5 h-5 text-sky-600 shrink-0" aria-hidden="true" />
                  <span>Langkah 4: Jawab 8 Gerbang Soal &amp; Jadi Juara!</span>
                </h3>
                <p className={`mt-1 leading-relaxed ${lt ? 'text-base' : 'text-sm'} ${hc ? 'text-slate-200' : 'text-slate-600'}`}>
                  Setiap kali memasuki gerbang biru bercahaya, kartu soal pilihan ganda{' '}
                  <strong>A–D</strong> akan muncul. Jawab dengan benar untuk membuka gerbang dan
                  melaju lagi!
                </p>
              </div>

              {/* Sample visual question preview */}
              <div
                className={`p-4 rounded-xl border ${
                  hc ? 'bg-slate-900 border-sky-400' : 'bg-sky-50 border-sky-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-sky-700 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Contoh Tampilan Gerbang Soal</span>
                  </span>
                  <span className="text-xs font-semibold opacity-75">Gerbang 1/8</span>
                </div>
                <p className="font-display font-bold text-base mb-3">
                  ❓ Kata tanya untuk menanyakan nama orang adalah ...
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                  <div className="px-3 py-2 rounded-lg bg-emerald-600 text-white flex items-center gap-2">
                    <span>A. Siapa</span>
                    <CheckCircle2 className="w-4 h-4 ml-auto" aria-hidden="true" />
                  </div>
                  <div
                    className={`px-3 py-2 rounded-lg border ${
                      hc ? 'bg-slate-950 border-slate-700' : 'bg-white border-slate-200'
                    }`}
                  >
                    B. Kapan
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  className={`p-3.5 rounded-xl border ${
                    hc ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <p className="font-bold text-sm flex items-center gap-1.5 mb-1">
                    <RefreshCw className="w-4 h-4 text-amber-600" aria-hidden="true" />
                    <span>Soal Baru Anti-Hafalan</span>
                  </p>
                  <p className="text-xs leading-relaxed opacity-85">
                    Jika jawaban salah atau menekan <strong>Ganti Soal</strong>, soal otomatis
                    diganti dengan soal baru yang belum pernah muncul. Soal Pemain 1 &amp; 2 selalu
                    berbeda!
                  </p>
                </div>

                <div
                  className={`p-3.5 rounded-xl border ${
                    hc ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <p className="font-bold text-sm flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    <span>Efek Suara &amp; Getar Sukses</span>
                  </p>
                  <p className="text-xs leading-relaxed opacity-85">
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
          className={`px-5 sm:px-6 py-4 border-t flex items-center justify-between gap-3 ${
            hc ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <button
            type="button"
            disabled={step === 0}
            onClick={() => {
              setStep((s) => Math.max(0, s - 1));
              triggerHaptic('tap', accessibility.vibrationEnabled);
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-bold transition-colors ${
              step === 0
                ? 'opacity-40 cursor-not-allowed border-slate-300'
                : hc
                ? 'border-slate-700 hover:bg-slate-800 text-white cursor-pointer'
                : 'border-slate-300 hover:bg-slate-200/70 text-slate-800 cursor-pointer'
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
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold cursor-pointer transition-colors"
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer transition-colors"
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
