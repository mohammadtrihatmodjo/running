export type SubjectId =
  | 'all'
  | 'bahasa_indonesia'
  | 'matematika'
  | 'ipa'
  | 'ips'
  | 'pancasila';

export type LocationId = 'track' | 'city' | 'beach' | 'forest';

export type CharacterType = 'girl' | 'boy' | 'animal' | 'car' | 'tedjo' | 'tini' | 'wasmo';

export type AccessoryType = 'none' | 'crown' | 'glasses' | 'cape' | 'cap';

export interface AvatarConfig {
  displayName: string;
  characterType: CharacterType;
  primaryColor: string;
  accentColor: string;
  accessory: AccessoryType;
}

export interface Question {
  id: string;
  subject: Exclude<SubjectId, 'all'>;
  subjectLabel: string;
  topicLabel: string;
  difficulty: 1 | 2 | 3;
  visualEmoji: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  visualExplanation: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  characterType: CharacterType;
  primaryColor: string;
  accentColor: string;
  accessory: AccessoryType;
  totalWins: number;
  totalCoins: number;
  bestScore: number;
  gamesPlayed: number;
  updatedAt?: unknown;
}

export type RaceStatus = 'waiting' | 'countdown' | 'racing' | 'finished';

export type PlayerAction = 'idle' | 'correct' | 'wrong' | 'boost' | 'coin' | 'slipped' | 'finished';

export interface RaceRoom {
  roomCode: string;
  hostUid: string;
  hostName: string;
  playerUids?: string[];
  guestUid: string | null;
  guestName: string | null;
  subject: SubjectId;
  location: LocationId;
  status: RaceStatus;
  questionIds: string[];
  winnerUid: string | null;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RacePlayer {
  uid: string;
  raceId: string;
  role: 'host' | 'guest';
  slot?: number; // 0..3
  displayName: string;
  characterType: CharacterType;
  primaryColor: string;
  accentColor: string;
  accessory: AccessoryType;
  ready: boolean;
  questionIndex: number; // 0..8 (8 = finished all 8 questions)
  trackProgress: number; // 0..100
  score: number;
  coins: number;
  streak: number;
  boostActive: boolean;
  lastAction: PlayerAction;
  finishedAtMs: number;
  updatedAt?: unknown;
}

export interface LeaderboardEntry {
  id?: string;
  uid: string;
  displayName: string;
  characterType: CharacterType;
  primaryColor: string;
  score: number;
  coins: number;
  correctCount: number;
  elapsedMs: number;
  subject: SubjectId;
  isWin: boolean;
  mode: 'duel' | 'solo';
  createdAt?: unknown;
}

export interface AccessibilitySettings {
  highContrast: boolean;
  largeText: boolean;
  vibrationEnabled: boolean;
  soundEnabled: boolean;
}
