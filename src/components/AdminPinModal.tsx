import { FormEvent, useEffect, useState } from 'react';
import { Lock, X, AlertCircle } from 'lucide-react';
import { Language } from '../types/store';
import { COPY } from '../utils/i18n';

interface AdminPinModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
  onSuccess: () => void;
}

const ADMIN_PIN = '1234';

export function AdminPinModal({
  isOpen,
  lang,
  onClose,
  onSuccess,
}: AdminPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const t = COPY[lang];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pin.trim() === ADMIN_PIN) {
      setError(false);
      onSuccess();
    } else {
      setError(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-[#800020] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#D4AF37]" />
            <h2 className="font-display font-bold text-base">{t.pinTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-xs sm:text-sm text-[#5B4F53] leading-relaxed">{t.pinSubtitle}</p>

          {error && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{t.pinError}</span>
            </div>
          )}

          <input
            type="password"
            inputMode="numeric"
            autoFocus
            dir="ltr"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              if (error) setError(false);
            }}
            placeholder={t.pinPlaceholder}
            className="w-full h-12 px-4 rounded-xl border border-[#DFD7CC] bg-[#FAF8F5] focus:bg-white focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/15 outline-none text-center text-lg font-bold tracking-[0.35em] tabular-nums"
          />

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 h-11 rounded-xl bg-[#800020] hover:bg-[#5E0017] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              {t.pinSubmit}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-4 rounded-xl bg-[#FAF8F5] hover:bg-[#EDE6DC] text-[#1A1517] font-semibold text-sm transition-colors cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
