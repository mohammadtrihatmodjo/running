import { AccessoryType, CharacterType, SubjectId } from '../types/game';

/** Playful cartoon 3D emblem logo for Lari Pintar 3D */
export function LariPintarLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`inline-flex items-center gap-2 select-none shrink-0 ${
        compact ? 'scale-90 origin-left' : ''
      }`}
    >
      <svg
        width={compact ? 42 : 48}
        height={compact ? 42 : 48}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="drop-shadow-[0_3px_5px_rgba(15,23,42,0.35)] shrink-0"
      >
        {/* Starburst backing */}
        <circle cx="32" cy="34" r="24" fill="url(#lpBg)" stroke="#FBBF24" strokeWidth="3" />
        {/* Graduation cap */}
        <path d="M12 22L32 13L52 22L32 31L12 22Z" fill="#1E3A8A" stroke="#0F172A" strokeWidth="2" />
        <path d="M20 26V34C20 36.5 25.4 39 32 39C38.6 39 44 36.5 44 34V26L32 31L20 26Z" fill="#2563EB" stroke="#0F172A" strokeWidth="2" />
        <path d="M49 23V35" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="49" cy="36" r="3" fill="#FDE047" />
        {/* Fast runner chevron */}
        <path d="M18 46L30 40L26 49L46 42" stroke="#FEF08A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Spark stars */}
        <path d="M11 12L12.5 16L16.5 17.5L12.5 19L11 23L9.5 19L5.5 17.5L9.5 16L11 12Z" fill="#FDE047" />
        <path d="M55 11L56 14L59 15L56 16L55 19L54 16L51 15L54 14L55 11Z" fill="#FDE047" />
        <defs>
          <linearGradient id="lpBg" x1="8" y1="10" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38BDF8" />
            <stop offset="1" stopColor="#0369A1" />
          </linearGradient>
        </defs>
      </svg>

      <div className="leading-none">
        <span className="block font-display text-lg sm:text-xl font-extrabold tracking-tight text-white logo-wordmark-shadow whitespace-nowrap">
          LARI PINTAR
        </span>
        <span className="block font-display text-xs sm:text-sm font-extrabold tracking-wider text-amber-300 drop-shadow-[0_2px_0_#78350f] whitespace-nowrap">
          ARENA 3D
        </span>
      </div>
    </div>
  );
}

/** 3D glossy stat card icons */
export function StatIcon({ kind }: { kind: 'trophy' | 'coin' | 'medal' | 'flag' }) {
  if (kind === 'trophy') {
    return (
      <svg width="44" height="44" viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0 drop-shadow-[0_3px_4px_rgba(146,64,14,0.3)]">
        <path d="M18 14H46V26C46 34 39.7 40 32 40C24.3 40 18 34 18 26V14Z" fill="url(#trGold)" stroke="#92400E" strokeWidth="2.5" />
        <path d="M18 18H11C11 26 14 31 19 32" stroke="#D97706" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M46 18H53C53 26 50 31 45 32" stroke="#D97706" strokeWidth="4" strokeLinecap="round" fill="none" />
        <rect x="28" y="39" width="8" height="10" rx="2" fill="#D97706" stroke="#92400E" strokeWidth="2" />
        <rect x="19" y="48" width="26" height="7" rx="3.5" fill="url(#trBase)" stroke="#92400E" strokeWidth="2.5" />
        <path d="M25 20C27 18 30 18 32 18" stroke="#FFFBEB" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        <defs>
          <linearGradient id="trGold" x1="18" y1="14" x2="46" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FEF08A" />
            <stop offset="0.55" stopColor="#F59E0B" />
            <stop offset="1" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="trBase" x1="19" y1="48" x2="45" y2="55" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FBBF24" />
            <stop offset="1" stopColor="#B45309" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (kind === 'coin') {
    return (
      <svg width="44" height="44" viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0 drop-shadow-[0_3px_4px_rgba(146,64,14,0.3)]">
        <circle cx="32" cy="32" r="23" fill="url(#cnOuter)" stroke="#92400E" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="17" fill="url(#cnInner)" stroke="#FEF08A" strokeWidth="2" />
        <text x="32" y="40" textAnchor="middle" fontSize="24" fontWeight="900" fill="#92400E" fontFamily="Outfit, sans-serif">$</text>
        <path d="M18 20C21 16 26 14 31 14" stroke="#FFFBEB" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        <defs>
          <linearGradient id="cnOuter" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FDE047" />
            <stop offset="1" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="cnInner" x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FBBF24" />
            <stop offset="1" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (kind === 'medal') {
    return (
      <svg width="44" height="44" viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0 drop-shadow-[0_3px_4px_rgba(3,105,161,0.3)]">
        <path d="M22 36L16 56L26 50L31 57L32 39" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" strokeLinejoin="round" />
        <path d="M42 36L48 56L38 50L33 57L32 39" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="32" cy="25" r="17" fill="url(#mdSky)" stroke="#075985" strokeWidth="2.5" />
        <circle cx="32" cy="25" r="12" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
        <path d="M32 16L34.7 21.5L40.8 22.3L36.4 26.6L37.4 32.7L32 29.8L26.6 32.7L27.6 26.6L23.2 22.3L29.3 21.5L32 16Z" fill="#0284C7" />
        <defs>
          <linearGradient id="mdSky" x1="15" y1="8" x2="49" y2="42" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7DD3FC" />
            <stop offset="1" stopColor="#0284C7" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  return (
    <svg width="44" height="44" viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0 drop-shadow-[0_3px_4px_rgba(4,120,87,0.3)]">
      <rect x="14" y="10" width="5" height="45" rx="2.5" fill="#15803D" stroke="#052E16" strokeWidth="2" />
      <path d="M19 14H48C50 14 51 16 49 18L44 25L49 32C51 34 50 36 48 36H19V14Z" fill="#FFFFFF" stroke="#065F46" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="20" y="15" width="7" height="7" fill="#16A34A" />
      <rect x="34" y="15" width="7" height="7" fill="#16A34A" />
      <rect x="27" y="22" width="7" height="7" fill="#16A34A" />
      <rect x="20" y="29" width="7" height="6" fill="#16A34A" />
      <rect x="34" y="29" width="7" height="6" fill="#16A34A" />
      <ellipse cx="16.5" cy="54" rx="8" ry="3.5" fill="#22C55E" opacity="0.4" />
    </svg>
  );
}

/** 3D cartoon subject card icons */
export function SubjectIcon({ id }: { id: SubjectId }) {
  switch (id) {
    case 'all':
      return (
        <svg width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="drop-shadow-sm shrink-0">
          <circle cx="24" cy="24" r="19" fill="#FFFFFF" stroke="#EF4444" strokeWidth="5" />
          <circle cx="24" cy="24" r="10" fill="#FFFFFF" stroke="#EF4444" strokeWidth="4" />
          <circle cx="24" cy="24" r="3.5" fill="#EF4444" />
          <path d="M26 22L39 9" stroke="#FBBF24" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M35 8L40 8L40 13" stroke="#D97706" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'bahasa_indonesia':
      return (
        <svg width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="drop-shadow-sm shrink-0">
          <path d="M8 14C8 9.6 11.6 6 16 6H32C36.4 6 40 9.6 40 14V26C40 30.4 36.4 34 32 34H22L12 42V34H16C11.6 34 8 30.4 8 26V14Z" fill="#FFF1F2" stroke="#9F1239" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="17" cy="20" r="2.8" fill="#E11D48" />
          <circle cx="24" cy="20" r="2.8" fill="#E11D48" />
          <circle cx="31" cy="20" r="2.8" fill="#E11D48" />
        </svg>
      );
    case 'matematika':
      return (
        <svg width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="drop-shadow-sm shrink-0">
          <rect x="6" y="10" width="22" height="22" rx="5" fill="#E0F2FE" stroke="#0C4A6E" strokeWidth="2.5" />
          <text x="17" y="27" textAnchor="middle" fontSize="16" fontWeight="900" fill="#0369A1" fontFamily="Outfit, sans-serif">±</text>
          <path d="M24 38L42 14V38H24Z" fill="#FDE047" stroke="#92400E" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M31 33L37 25V33H31Z" fill="#0891B2" />
        </svg>
      );
    case 'ipa':
      return (
        <svg width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="drop-shadow-sm shrink-0">
          <path d="M10 34C10 20 22 9 36 9C36 23 25 34 10 34Z" fill="#DCFCE7" stroke="#166534" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M11 33L28 16" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="34" cy="34" r="9" fill="#BBF7D0" stroke="#14532D" strokeWidth="2.5" />
          <path d="M34 29V39M29 34H39" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'ips':
      return (
        <svg width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="drop-shadow-sm shrink-0">
          <circle cx="24" cy="24" r="18" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.5" />
          <path d="M13 24L20 18L26 23L35 16" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13 25C15 31 20 34 24 34C28 34 33 31 35 25" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="15" cy="17" r="3" fill="#0EA5E9" />
          <circle cx="33" cy="17" r="3" fill="#F59E0B" />
        </svg>
      );
    case 'pancasila':
      return (
        <svg width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="drop-shadow-sm shrink-0">
          <path d="M24 6L40 12V24C40 33.5 32.8 40.5 24 43C15.2 40.5 8 33.5 8 24V12L24 6Z" fill="#DC2626" stroke="#FEF08A" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M24 14L26.8 19.6L33 20.5L28.5 24.9L29.6 31L24 28.1L18.4 31L19.5 24.9L15 20.5L21.2 19.6L24 14Z" fill="#FDE047" />
        </svg>
      );
  }
}

/** Cartoon character selector icons for Customization Studio */
export function CharacterIcon({ type }: { type: CharacterType }) {
  if (type === 'girl') {
    return (
      <svg width="46" height="46" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="34" r="20" fill="#78350F" />
        <circle cx="16" cy="36" r="8" fill="#78350F" />
        <circle cx="48" cy="36" r="8" fill="#78350F" />
        <circle cx="32" cy="35" r="15" fill="#FDE6C4" />
        <path d="M17 31C20 20 44 20 47 31C42 25 22 25 17 31Z" fill="#92400E" />
        <circle cx="26" cy="35" r="2.6" fill="#1E293B" />
        <circle cx="38" cy="35" r="2.6" fill="#1E293B" />
        <circle cx="25" cy="34" r="0.9" fill="#FFF" />
        <circle cx="37" cy="34" r="0.9" fill="#FFF" />
        <circle cx="21" cy="40" r="2.8" fill="#FCA5A5" opacity="0.7" />
        <circle cx="43" cy="40" r="2.8" fill="#FCA5A5" opacity="0.7" />
        <path d="M27 42C29.5 45 34.5 45 37 42" stroke="#9F1239" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M39 17L48 13L46 22L39 17Z" fill="#EC4899" stroke="#9D174D" strokeWidth="1.5" />
        <path d="M39 17L30 13L32 22L39 17Z" fill="#F472B6" stroke="#9D174D" strokeWidth="1.5" />
        <circle cx="39" cy="17" r="3" fill="#FDE047" />
      </svg>
    );
  }
  if (type === 'boy') {
    return (
      <svg width="46" height="46" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="35" r="16" fill="#FDE6C4" />
        <path d="M15 32C15 18 49 18 49 32L44 27L38 29L32 23L25 29L15 32Z" fill="#451A03" stroke="#291202" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="26" cy="36" r="2.6" fill="#1E293B" />
        <circle cx="38" cy="36" r="2.6" fill="#1E293B" />
        <circle cx="25" cy="35" r="0.9" fill="#FFF" />
        <circle cx="37" cy="35" r="0.9" fill="#FFF" />
        <circle cx="21" cy="41" r="2.5" fill="#FCA5A5" opacity="0.6" />
        <circle cx="43" cy="41" r="2.5" fill="#FCA5A5" opacity="0.6" />
        <path d="M27 43C29.5 46 34.5 46 37 43" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M19 54C21 48 43 48 45 54" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'animal') {
    return (
      <svg width="46" height="46" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M14 28L12 10L26 20L14 28Z" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" strokeLinejoin="round" />
        <path d="M50 28L52 10L38 20L50 28Z" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" strokeLinejoin="round" />
        <path d="M17 22L16 14L23 20L17 22Z" fill="#FED7AA" />
        <path d="M47 22L48 14L41 20L47 22Z" fill="#FED7AA" />
        <path d="M12 34C12 22 52 22 52 34C52 46 38 52 32 52C26 52 12 46 12 34Z" fill="#F97316" stroke="#7C2D12" strokeWidth="2" />
        <path d="M13 36C18 39 24 41 32 41C40 41 46 39 51 36C49 46 38 52 32 52C26 52 15 46 13 36Z" fill="#FFF7ED" />
        <circle cx="24" cy="34" r="2.8" fill="#1E293B" />
        <circle cx="40" cy="34" r="2.8" fill="#1E293B" />
        <circle cx="23" cy="33" r="0.9" fill="#FFF" />
        <circle cx="39" cy="33" r="0.9" fill="#FFF" />
        <path d="M28 41H36L32 46L28 41Z" fill="#1E293B" />
      </svg>
    );
  }
  if (type === 'tedjo') {
    return (
      <svg width="46" height="46" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="36" r="15" fill="#F6C39C" />
        {/* Spiky swept brown hair */}
        <path d="M16 32C15 19 25 12 36 13C43 13 49 19 48 31L44 25L37 22L28 24L20 26L16 32Z" fill="#5B3216" stroke="#3B1E0A" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M22 17L28 8L33 15L42 10L41 19" fill="#6D3C1A" stroke="#3B1E0A" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="26" cy="35" r="2.7" fill="#1E293B" />
        <circle cx="38" cy="35" r="2.7" fill="#1E293B" />
        <circle cx="25" cy="34" r="0.9" fill="#FFF" />
        <circle cx="37" cy="34" r="0.9" fill="#FFF" />
        {/* Wide cheerful grin */}
        <path d="M25 42C28 47 36 47 39 42H25Z" fill="#9F1239" stroke="#7F1D1D" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M27 42H37V44H27V42Z" fill="#FFFFFF" />
        {/* Yellow t-shirt collar */}
        <path d="M18 56C20 49 44 49 46 56" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
      </svg>
    );
  }
  if (type === 'tini') {
    return (
      <svg width="46" height="46" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        {/* Ponytail behind */}
        <path d="M44 28C53 26 57 32 54 40C49 38 45 36 44 28Z" fill="#694228" stroke="#3E2514" strokeWidth="1.5" />
        <circle cx="44" cy="31" r="3.5" fill="#9333EA" />
        <circle cx="31" cy="35" r="15" fill="#F7CDB0" />
        {/* Brown hair + purple sport headband */}
        <path d="M15 31C16 17 45 17 47 31C41 24 21 24 15 31Z" fill="#694228" />
        <path d="M16 26C25 21 37 21 46 26" stroke="#9333EA" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="25" cy="35" r="2.5" fill="#1E293B" />
        <circle cx="37" cy="35" r="2.5" fill="#1E293B" />
        <circle cx="24" cy="34" r="0.85" fill="#FFF" />
        <circle cx="36" cy="34" r="0.85" fill="#FFF" />
        <path d="M27 42C29.5 44.5 33.5 44.5 36 42" stroke="#9F1239" strokeWidth="2.2" strokeLinecap="round" />
        {/* Pink tank top straps */}
        <path d="M20 56C22 49 40 49 42 56" fill="#EC4899" stroke="#9D174D" strokeWidth="2" />
      </svg>
    );
  }
  if (type === 'wasmo') {
    return (
      <svg width="46" height="46" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="36" r="15" fill="#F2BF98" />
        {/* Swept dark hair + bold blue headband */}
        <path d="M16 30C15 17 28 11 42 15C47 17 49 23 48 31L44 25H20L16 30Z" fill="#1F2937" stroke="#0F172A" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M16 27C25 23 39 23 48 27" stroke="#2563EB" strokeWidth="5.5" strokeLinecap="round" />
        <circle cx="26" cy="36" r="2.5" fill="#1E293B" />
        <circle cx="38" cy="36" r="2.5" fill="#1E293B" />
        <circle cx="25" cy="35" r="0.85" fill="#FFF" />
        <circle cx="37" cy="35" r="0.85" fill="#FFF" />
        <path d="M27 43C29.5 46 34.5 46 37 43" stroke="#9A3412" strokeWidth="2.3" strokeLinecap="round" />
        {/* Sky-blue athletic tee */}
        <path d="M18 56C20 49 44 49 46 56" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg width="46" height="46" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M8 38C8 34 12 30 18 29L25 20C27 18 31 17 36 17H44C47 17 50 20 52 25L56 30C58 32 58 35 58 38V43C58 45 56 47 54 47H12C10 47 8 45 8 43V38Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M27 22H42L47 29H23L27 22Z" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2" strokeLinejoin="round" />
      <rect x="8" y="34" width="50" height="4" fill="#FDE047" />
      <circle cx="20" cy="46" r="7.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
      <circle cx="20" cy="46" r="3.5" fill="#E2E8F0" />
      <circle cx="46" cy="46" r="7.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
      <circle cx="46" cy="46" r="3.5" fill="#E2E8F0" />
      <circle cx="53" cy="34" r="2.2" fill="#FEF08A" />
    </svg>
  );
}

/** Cartoon accessory icons */
export function AccessoryIcon({ type }: { type: AccessoryType }) {
  if (type === 'none') {
    return (
      <svg width="34" height="34" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M24 6L28 19L41 23L28 27L24 40L20 27L7 23L20 19L24 6Z" fill="#FDE047" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
        <path d="M36 6L37.5 10.5L42 12L37.5 13.5L36 18L34.5 13.5L30 12L34.5 10.5L36 6Z" fill="#F59E0B" />
      </svg>
    );
  }
  if (type === 'crown') {
    return (
      <svg width="34" height="34" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M6 34L9 14L18 24L24 10L30 24L39 14L42 34H6Z" fill="#FBBF24" stroke="#92400E" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="6" y="34" width="36" height="6" rx="2.5" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
        <circle cx="24" cy="28" r="2.8" fill="#EF4444" />
        <circle cx="15" cy="29" r="2.2" fill="#0EA5E9" />
        <circle cx="33" cy="29" r="2.2" fill="#10B981" />
      </svg>
    );
  }
  if (type === 'cap') {
    return (
      <svg width="34" height="34" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M8 29C8 18 16 12 25 12C34 12 40 18 40 29H8Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" />
        <path d="M22 29H44C44 33 38 35 30 35H20L22 29Z" fill="#D97706" stroke="#92400E" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="24" cy="12" r="2.5" fill="#FEF08A" stroke="#92400E" strokeWidth="1.5" />
      </svg>
    );
  }
  if (type === 'glasses') {
    return (
      <svg width="34" height="34" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="5" y="18" width="16" height="12" rx="4" fill="#0F172A" stroke="#78350F" strokeWidth="2.5" />
        <rect x="27" y="18" width="16" height="12" rx="4" fill="#0F172A" stroke="#78350F" strokeWidth="2.5" />
        <path d="M21 22H27" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
        <path d="M9 21L13 21" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        <path d="M31 21L35 21" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      </svg>
    );
  }
  return (
    <svg width="34" height="34" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M16 12H32L40 40L24 34L8 40L16 12Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M18 14L24 19L30 14" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="19" r="3" fill="#EF4444" stroke="#92400E" strokeWidth="1.5" />
    </svg>
  );
}

/** Seamless SVG illustration matching the Forest Survival Run track theme */
export function ForestTrackArtwork() {
  return (
    <svg
      viewBox="0 0 400 225"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full block"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="frSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#DBEAFE" />
        </linearGradient>
        <linearGradient id="frGrass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#86EFAC" />
          <stop offset="100%" stopColor="#4D9E38" />
        </linearGradient>
        <linearGradient id="frRoad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D6A868" />
          <stop offset="100%" stopColor="#B88240" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill="url(#frSky)" />
      {/* Grass lawn */}
      <rect y="78" width="400" height="147" fill="url(#frGrass)" />
      {/* Dirt forest road in perspective */}
      <polygon points="158,78 242,78 338,225 62,225" fill="url(#frRoad)" />
      {/* White dashed lane lines */}
      <line x1="184" y1="90" x2="148" y2="215" stroke="#FEFCE8" strokeWidth="4" strokeDasharray="16 14" opacity="0.85" />
      <line x1="216" y1="90" x2="252" y2="215" stroke="#FEFCE8" strokeWidth="4" strokeDasharray="16 14" opacity="0.85" />
      {/* Wooden post-and-rail fences */}
      <line x1="154" y1="84" x2="54" y2="225" stroke="#7C4A1D" strokeWidth="6" />
      <line x1="154" y1="92" x2="54" y2="233" stroke="#9A602A" strokeWidth="4" />
      <line x1="246" y1="84" x2="346" y2="225" stroke="#7C4A1D" strokeWidth="6" />
      <line x1="246" y1="92" x2="346" y2="233" stroke="#9A602A" strokeWidth="4" />
      {/* Forest log & boulder obstacles on dirt road */}
      <g>
        <rect x="148" y="138" width="52" height="16" rx="7" fill="#5C3419" stroke="#3B1E0A" strokeWidth="2" />
        <ellipse cx="148" cy="146" rx="5" ry="8" fill="#C49A6C" />
        <rect x="164" y="133" width="16" height="6" rx="3" fill="#16A34A" />
      </g>
      <g>
        <polygon points="222,126 238,112 254,122 250,136 226,136" fill="#6B7280" stroke="#4B5563" strokeWidth="1.5" />
        <polygon points="232,124 244,116 250,126 236,132" fill="#9CA3AF" />
      </g>
      {/* Low-poly bushes */}
      <ellipse cx="88" cy="146" rx="22" ry="13" fill="#15803D" />
      <ellipse cx="316" cy="148" rx="22" ry="13" fill="#15803D" />
      {/* Left leafy trees */}
      <g>
        <rect x="40" y="68" width="14" height="72" fill="#3B2314" />
        <circle cx="47" cy="60" r="34" fill="#15803D" />
        <circle cx="30" cy="70" r="24" fill="#22C55E" />
        <circle cx="64" cy="68" r="22" fill="#4ADE80" />
        <rect x="108" y="72" width="10" height="44" fill="#3B2314" />
        <circle cx="113" cy="60" r="24" fill="#166534" />
        <circle cx="102" cy="66" r="16" fill="#22C55E" />
      </g>
      {/* Right leafy trees */}
      <g>
        <rect x="344" y="64" width="14" height="76" fill="#3B2314" />
        <circle cx="351" cy="56" r="36" fill="#15803D" />
        <circle cx="332" cy="68" r="24" fill="#22C55E" />
        <circle cx="370" cy="64" r="22" fill="#4ADE80" />
        <rect x="282" y="72" width="10" height="44" fill="#3B2314" />
        <circle cx="287" cy="60" r="24" fill="#166534" />
        <circle cx="298" cy="66" r="16" fill="#22C55E" />
      </g>
    </svg>
  );
}

/** Seamless SVG illustration matching the urban highway City track theme */
export function CityRoadArtwork() {
  return (
    <svg
      viewBox="0 0 400 225"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full block"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ctSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#BFDBFE" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill="url(#ctSky)" />
      {/* Background skyscrapers */}
      <rect x="14" y="28" width="44" height="110" fill="#64748B" />
      <rect x="64" y="48" width="38" height="90" fill="#94A3B8" />
      <rect x="116" y="40" width="34" height="98" fill="#60A5FA" />
      <rect x="160" y="54" width="32" height="84" fill="#93C5FD" />
      <rect x="208" y="42" width="36" height="96" fill="#38BDF8" />
      <rect x="252" y="34" width="44" height="104" fill="#94A3B8" />
      <rect x="304" y="18" width="46" height="120" fill="#475569" />
      <rect x="354" y="46" width="42" height="92" fill="#60A5FA" />
      {/* Sidewalks */}
      <polygon points="0,122 146,122 50,225 0,225" fill="#CBD5E1" />
      <polygon points="254,122 400,122 400,225 350,225" fill="#CBD5E1" />
      {/* Concrete Overpass Bridge */}
      <rect x="0" y="88" width="400" height="18" fill="#E5E7EB" stroke="#9CA3AF" strokeWidth="1.5" />
      <rect x="108" y="106" width="18" height="44" fill="#9CA3AF" />
      <rect x="274" y="106" width="18" height="44" fill="#9CA3AF" />
      {/* Dark grey asphalt road */}
      <polygon points="146,122 254,122 364,225 36,225" fill="#374151" />
      {/* Double yellow center lines */}
      <line x1="196" y1="122" x2="191" y2="225" stroke="#FACC15" strokeWidth="4" />
      <line x1="204" y1="122" x2="209" y2="225" stroke="#FACC15" strokeWidth="4" />
      {/* White dashed lane lines */}
      <line x1="170" y1="128" x2="112" y2="225" stroke="#FFFFFF" strokeWidth="3.5" strokeDasharray="14 12" opacity="0.9" />
      <line x1="230" y1="128" x2="288" y2="225" stroke="#FFFFFF" strokeWidth="3.5" strokeDasharray="14 12" opacity="0.9" />
      {/* Modern black streetlamps */}
      <g stroke="#111827" strokeWidth="4" fill="none">
        <path d="M58 190V110H116" />
        <path d="M342 190V110H284" />
      </g>
      <rect x="96" y="110" width="20" height="4" fill="#FEF08A" />
      <rect x="284" y="110" width="20" height="4" fill="#FEF08A" />
      {/* Red-white bollards */}
      <rect x="74" y="168" width="6" height="18" fill="#EF4444" />
      <rect x="74" y="172" width="6" height="5" fill="#FFFFFF" />
      <rect x="320" y="168" width="6" height="18" fill="#EF4444" />
      <rect x="320" y="172" width="6" height="5" fill="#FFFFFF" />
      {/* Potted green sidewalk trees */}
      <rect x="18" y="156" width="26" height="18" fill="#9CA3AF" />
      <circle cx="31" cy="142" r="22" fill="#22C55E" />
      <rect x="356" y="156" width="26" height="18" fill="#9CA3AF" />
      <circle cx="369" cy="142" r="22" fill="#22C55E" />
    </svg>
  );
}
