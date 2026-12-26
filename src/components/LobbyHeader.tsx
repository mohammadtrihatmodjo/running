import React from 'react';
import { BookOpen, Coins, LogOut, Trophy } from 'lucide-react';

export type LobbyTab = 'lobby' | 'character';

interface LobbyHeaderProps {
  activeTab: LobbyTab;
  onTabChange: (tab: LobbyTab) => void;
  onOpenTutorial: () => void;
  onOpenLeaderboard: () => void;
  onLogout: () => void;
  totalCoins: number;
  highContrast?: boolean;
}

export const LobbyHeader: React.FC<LobbyHeaderProps> = ({
  activeTab,
  onTabChange,
  onOpenTutorial,
  onOpenLeaderboard,
  onLogout,
  totalCoins,
  highContrast = false,
}) => {
  return (
    <header
      className={`sticky top-0 z-30 backdrop-blur-md border-b px-4 sm:px-6 py-3 ${
        highContrast
          ? 'bg-slate-950/95 border-amber-400 text-white'
          : 'bg-sky-900/75 border-white/20 text-white shadow-lg'
      }`}
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-amber-300 via-yellow-200 to-sky-200 bg-clip-text text-transparent drop-shadow">
            LARI PINTAR 3D
          </span>
        </div>

        {/* Navigation Pills */}
        <nav
          aria-label="Navigasi Lobi"
          className="flex items-center gap-1.5 bg-slate-950/40 p-1 rounded-full border border-white/15"
        >
          <button
            type="button"
            onClick={() => onTabChange('lobby')}
            className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'lobby'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md'
                : 'text-white/85 hover:text-white hover:bg-white/10'
            }`}
          >
            Lobi Lomba
          </button>
          <button
            type="button"
            onClick={() => onTabChange('character')}
            className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'character'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md'
                : 'text-white/85 hover:text-white hover:bg-white/10'
            }`}
          >
            Karakter 3D
          </button>
          <button
            type="button"
            onClick={onOpenTutorial}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold text-white/85 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tutorial</span>
          </button>
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold text-white/85 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
            <span>Papan Skor</span>
          </button>
        </nav>

        {/* Right Actions: Coins + Logout */}
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs sm:text-sm font-extrabold">
            <Coins className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span className="font-mono-num">{totalCoins}</span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
};
