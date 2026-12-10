import { MessageCircle } from 'lucide-react';
import { Language } from '../types/store';
import { buildWhatsAppDirectUrl } from '../utils/formatters';
import { COPY } from '../utils/i18n';

interface FloatingWhatsAppProps {
  lang: Language;
}

export function FloatingWhatsApp({ lang }: FloatingWhatsAppProps) {
  const t = COPY[lang];
  const isAr = lang === 'ar';

  return (
    <a
      href={buildWhatsAppDirectUrl(lang)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.floatingWhatsapp}
      title={t.floatingWhatsapp}
      className={`fixed bottom-5 z-40 h-13 px-4 rounded-full bg-[#25D366] hover:bg-[#1ebe5b] text-white shadow-[0_10px_28px_rgba(37,211,102,0.4)] inline-flex items-center gap-2 font-bold text-sm transition-transform hover:scale-105 active:scale-95 ${
        isAr ? 'left-5' : 'right-5'
      }`}
    >
      <MessageCircle className="w-5 h-5 fill-white/15" />
      <span className="hidden sm:inline whitespace-nowrap">{t.floatingWhatsapp}</span>
    </a>
  );
}
