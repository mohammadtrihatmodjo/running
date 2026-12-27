import { Coins, Medal, Timer, Trophy, X } from 'lucide-react';
import { SUBJECT_OPTIONS } from '../data/questions';
import { CHARACTER_OPTIONS } from '../three/characterBuilder';
import { AccessibilitySettings, LeaderboardEntry } from '../types/game';

interface LeaderboardModalProps {
  open: boolean;
  onClose: () => void;
  entries: LeaderboardEntry[];
  currentUid: string;
  accessibility: AccessibilitySettings;
}

export default function LeaderboardModal({
  open,
  onClose,
  entries,
  currentUid,
  accessibility,
}: LeaderboardModalProps) {
  if (!open) return null;

  const highContrast = accessibility.highContrast;

  const getCharEmoji = (type: LeaderboardEntry['characterType']) =>
    CHARACTER_OPTIONS.find((c) => c.id === type)?.emoji ?? '🏃';

  const getSubjectLabel = (subj: LeaderboardEntry['subject']) =>
    SUBJECT_OPTIONS.find((s) => s.id === subj)?.label ?? 'Semua Materi';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="leaderboard-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-sky-950/65 backdrop-blur-sm"
    >
      <div
        className={`w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl overflow-hidden ${
          highContrast ? 'game-panel-gold-dark text-white' : 'game-panel-gold text-slate-900'
        }`}
      >
        <div
          className={`flex items-center justify-between px-5 sm:px-6 py-4 border-b-[3px] ${
            highContrast
              ? 'bg-slate-900 border-amber-400'
              : 'bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 border-amber-600 text-amber-950'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/95 border-2 border-amber-600 flex items-center justify-center shadow-sm shrink-0">
              <Trophy className="w-6 h-6 text-amber-500" aria-hidden="true" />
            </div>
            <div>
              <h2 id="leaderboard-title" className="font-display text-xl sm:text-2xl font-extrabold">
                Papan Skor Kompetitif
              </h2>
              <p className={`text-xs font-bold ${highContrast ? 'text-slate-300' : 'text-amber-950/80'}`}>
                Peringkat 20 pelari tercepat &amp; poin tertinggi (real-time Firebase)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Papan Skor"
            className="btn-3d-red p-2 rounded-xl cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {entries.length === 0 ? (
            <div className="text-center py-12">
              <Medal className="w-12 h-12 mx-auto text-amber-500 mb-3" aria-hidden="true" />
              <p className="font-extrabold text-base">Belum ada catatan lomba.</p>
              <p className={`text-sm mt-1 ${highContrast ? 'text-slate-300' : 'text-slate-600'}`}>
                Selesaikan lomba 8 soal untuk menjadi juara pertama di papan skor!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border-2 border-amber-200 bg-white/85 shadow-inner">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    className={`text-xs font-extrabold border-b-2 ${
                      highContrast
                        ? 'bg-slate-900 text-amber-300 border-amber-400'
                        : 'bg-sky-50 text-sky-900 border-sky-200'
                    }`}
                  >
                    <th className="py-3 pl-4 pr-3">Peringkat</th>
                    <th className="py-3 pr-3">Pelari</th>
                    <th className="py-3 pr-3">Materi &amp; Mode</th>
                    <th className="py-3 pr-3 text-right">Koin</th>
                    <th className="py-3 pr-3 text-right">Waktu</th>
                    <th className="py-3 pl-2 pr-4 text-right">Total Skor</th>
                  </tr>
                </thead>
                <tbody className={highContrast ? 'divide-y divide-slate-800 bg-slate-950' : 'divide-y divide-sky-100'}>
                  {entries.map((entry, idx) => {
                    const isMe = entry.uid === currentUid;
                    const rank = idx + 1;
                    const rowBg = isMe
                      ? highContrast
                        ? 'bg-sky-900/60'
                        : 'bg-sky-100/80'
                      : rank === 1
                      ? highContrast
                        ? 'bg-amber-950/50'
                        : 'bg-amber-50/70'
                      : '';
                    return (
                      <tr key={entry.id ?? `${entry.uid}_${idx}`} className={rowBg}>
                        <td className="py-3 pl-4 pr-3 font-mono-num font-extrabold text-sm whitespace-nowrap">
                          {rank === 1 ? '🥇 #1' : rank === 2 ? '🥈 #2' : rank === 3 ? '🥉 #3' : `#${rank}`}
                        </td>
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-9 h-9 rounded-xl flex items-center justify-center text-lg border-2 border-white shadow-sm shrink-0"
                              style={{ backgroundColor: entry.primaryColor }}
                              aria-hidden="true"
                            >
                              {getCharEmoji(entry.characterType)}
                            </span>
                            <div className="min-w-0">
                              <p className={`font-extrabold text-sm truncate max-w-[160px] ${highContrast ? 'text-white' : 'text-slate-900'}`}>
                                {entry.displayName} {isMe ? '(Kamu)' : ''}
                              </p>
                              <p
                                className={`text-xs font-medium ${
                                  highContrast ? 'text-slate-300' : 'text-slate-500'
                                }`}
                              >
                                {entry.isWin && entry.mode === 'duel'
                                  ? 'Juara Duel'
                                  : entry.mode === 'duel'
                                  ? 'Peserta Duel'
                                  : 'Latihan Mandiri'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className={`py-3 pr-3 text-xs font-semibold ${highContrast ? 'text-slate-200' : 'text-slate-700'}`}>
                          <span>{getSubjectLabel(entry.subject)}</span>
                          <span className="mx-1.5 opacity-50">·</span>
                          <span>{entry.correctCount}/8 Soal</span>
                        </td>
                        <td className="py-3 pr-3 text-right font-mono-num text-sm font-extrabold">
                          <span className="inline-flex items-center gap-1 text-amber-600">
                            <Coins className="w-4 h-4" aria-hidden="true" />
                            {entry.coins}
                          </span>
                        </td>
                        <td className={`py-3 pr-3 text-right font-mono-num text-xs font-bold ${highContrast ? 'text-slate-300' : 'text-slate-600'}`}>
                          <span className="inline-flex items-center gap-1">
                            <Timer className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                            {(entry.elapsedMs / 1000).toFixed(1)}d
                          </span>
                        </td>
                        <td className="py-3 pl-2 pr-4 text-right font-mono-num font-extrabold text-base text-sky-600">
                          {entry.score.toLocaleString('id-ID')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
