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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75"
    >
      <div
        className={`w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
          highContrast
            ? 'bg-slate-950 text-white border-amber-400'
            : 'bg-white text-slate-900 border-slate-200'
        }`}
      >
        <div
          className={`flex items-center justify-between px-6 py-4 border-b ${
            highContrast ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <Trophy className="w-6 h-6 text-amber-500" aria-hidden="true" />
            <div>
              <h2 id="leaderboard-title" className="font-display text-xl font-bold">
                Papan Skor Kompetitif
              </h2>
              <p className={`text-xs ${highContrast ? 'text-slate-300' : 'text-slate-500'}`}>
                Peringkat 20 pelari tercepat &amp; poin tertinggi (sinkronisasi real-time Firebase)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Papan Skor"
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              highContrast
                ? 'border-slate-700 hover:bg-slate-800 text-white'
                : 'border-slate-200 hover:bg-slate-100 text-slate-700'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {entries.length === 0 ? (
            <div className="text-center py-12">
              <Medal className="w-12 h-12 mx-auto text-slate-400 mb-3" aria-hidden="true" />
              <p className="font-semibold text-base">Belum ada catatan lomba.</p>
              <p className={`text-sm mt-1 ${highContrast ? 'text-slate-300' : 'text-slate-500'}`}>
                Selesaikan lomba 8 soal untuk menjadi juara pertama di papan skor!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    className={`text-xs font-semibold border-b ${
                      highContrast
                        ? 'text-amber-300 border-slate-800'
                        : 'text-slate-500 border-slate-200'
                    }`}
                  >
                    <th className="py-2.5 pr-3">Peringkat</th>
                    <th className="py-2.5 pr-3">Pelari</th>
                    <th className="py-2.5 pr-3">Materi &amp; Mode</th>
                    <th className="py-2.5 pr-3 text-right">Koin</th>
                    <th className="py-2.5 pr-3 text-right">Waktu</th>
                    <th className="py-2.5 text-right">Total Skor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60">
                  {entries.map((entry, idx) => {
                    const isMe = entry.uid === currentUid;
                    const rank = idx + 1;
                    return (
                      <tr
                        key={entry.id ?? `${entry.uid}_${idx}`}
                        className={
                          isMe
                            ? highContrast
                              ? 'bg-sky-900/60'
                              : 'bg-sky-50'
                            : ''
                        }
                      >
                        <td className="py-3 pr-3 font-mono-num font-bold text-sm">
                          {rank === 1 ? '🥇 #1' : rank === 2 ? '🥈 #2' : rank === 3 ? '🥉 #3' : `#${rank}`}
                        </td>
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-lg border border-black/10 shrink-0"
                              style={{ backgroundColor: entry.primaryColor }}
                              aria-hidden="true"
                            >
                              {getCharEmoji(entry.characterType)}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold text-sm truncate max-w-[160px]">
                                {entry.displayName} {isMe ? '(Kamu)' : ''}
                              </p>
                              <p
                                className={`text-xs ${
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
                        <td className="py-3 pr-3 text-xs">
                          <span className="font-medium">{getSubjectLabel(entry.subject)}</span>
                          <span className="mx-1.5 opacity-50">·</span>
                          <span>{entry.correctCount}/8 Soal</span>
                        </td>
                        <td className="py-3 pr-3 text-right font-mono-num text-sm font-semibold">
                          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                            <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                            {entry.coins}
                          </span>
                        </td>
                        <td className="py-3 pr-3 text-right font-mono-num text-xs">
                          <span className="inline-flex items-center gap-1">
                            <Timer className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                            {(entry.elapsedMs / 1000).toFixed(1)}d
                          </span>
                        </td>
                        <td className="py-3 text-right font-mono-num font-bold text-base text-sky-600">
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
