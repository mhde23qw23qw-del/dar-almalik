import { Search, ShoppingBag, Globe, Database, Crown, X, Lock } from 'lucide-react';
import { Language } from '../types/store';
import { COPY } from '../utils/i18n';

interface HeaderProps {
  lang: Language;
  onToggleLanguage: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  onLogoClick: () => void;
}

export function Header({
  lang,
  onToggleLanguage,
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
  onOpenAdmin,
  onLogoClick,
}: HeaderProps) {
  const t = COPY[lang];

  return (
    <>
      {/* Slim Dark Gold Trust Announcement Bar */}
      <div className="bg-[#8A6914] text-[#FFFDF7] text-[11px] sm:text-xs font-semibold py-1.5 px-3 text-center border-b border-[#D4AF37]/30">
        <p className="max-w-7xl mx-auto truncate">{t.topPromoBar}</p>
      </div>

      {/* Main Sticky Maroon Bar */}
      <header className="sticky top-0 z-40 bg-[#800020] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2.5 sm:gap-5">
          {/* Store Logo & Brand */}
          <button
            type="button"
            onClick={onLogoClick}
            className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg py-1 px-1 cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-white/12 border border-[#D4AF37]/45 flex items-center justify-center text-[#D4AF37]">
              <Crown className="w-5 h-5" />
            </span>
            <span className="font-display font-bold text-lg sm:text-xl tracking-tight whitespace-nowrap text-white">
              {t.storeName}
            </span>
          </button>

          {/* Smart Instant Search Bar */}
          <div className="flex-1 max-w-xl relative">
            <Search
              className={`w-4 h-4 text-white/70 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                lang === 'ar' ? 'right-3.5' : 'left-3.5'
              }`}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className={`w-full h-10 rounded-xl bg-white/12 hover:bg-white/16 focus:bg-white text-white focus:text-[#1A1517] placeholder:text-white/70 focus:placeholder:text-neutral-400 text-sm transition-colors outline-none border border-white/15 focus:border-[#D4AF37] ${
                lang === 'ar' ? 'pr-10 pl-9' : 'pl-10 pr-9'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className={`absolute top-1/2 -translate-y-1/2 p-1 rounded-full text-white/75 hover:text-white focus:outline-none ${
                  lang === 'ar' ? 'left-2' : 'right-2'
                }`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Utility & Cart Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenAdmin}
              title={t.adminPanel}
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white/95 border border-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-3 h-3 text-[#D4AF37]" />
              <span>{t.adminPanel}</span>
            </button>

            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label={t.adminPanel}
              className="sm:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-[#D4AF37] border border-white/15 transition-colors cursor-pointer"
            >
              <Database className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex items-center gap-1.5 h-10 px-2.5 sm:px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-semibold text-white border border-[#D4AF37]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-4 h-4 text-[#D4AF37]" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={t.cart}
              className="relative inline-flex items-center gap-2 h-10 px-3 sm:px-4 rounded-xl bg-[#D4AF37] hover:bg-[#c5a02c] text-[#1A1517] font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden md:inline">{t.cart}</span>
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#800020] text-white text-[11px] font-bold inline-flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
