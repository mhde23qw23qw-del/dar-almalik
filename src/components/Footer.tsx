import { Banknote, Truck, ShieldCheck, Crown, Database } from 'lucide-react';
import { Language } from '../types/store';
import { COPY } from '../utils/i18n';

interface FooterProps {
  lang: Language;
  onOpenAdmin: () => void;
  isSheetsActive: boolean;
}

export function Footer({ lang, onOpenAdmin, isSheetsActive }: FooterProps) {
  const t = COPY[lang];

  const guarantees = [
    {
      icon: Banknote,
      title: t.trustCodTitle,
      desc: t.trustCodDesc,
    },
    {
      icon: Truck,
      title: t.trustDeliveryTitle,
      desc: t.trustDeliveryDesc,
    },
    {
      icon: ShieldCheck,
      title: t.trustWarrantyTitle,
      desc: t.trustWarrantyDesc,
    },
  ];

  return (
    <footer className="mt-14 bg-[#22040B] text-white border-t border-[#D4AF37]/30">
      {/* Trust Signals Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 border-b border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {guarantees.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 p-5 rounded-2xl bg-white/5 border border-white/10"
              >
                <span className="w-12 h-12 rounded-xl bg-[#800020] border border-[#D4AF37]/45 text-[#D4AF37] flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </span>
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-base text-white">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-white/75 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Copyright & Admin Shortcut */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/75">
        <div className="flex items-center gap-2">
          <Crown className="w-4 h-4 text-[#D4AF37]" />
          <span className="font-bold text-white">{t.storeName}</span>
          <span aria-hidden="true">·</span>
          <span>{t.footerRights}</span>
        </div>

        <div className="flex items-center gap-4">
          {isSheetsActive && <span>{t.sheetsSyncedBadge}</span>}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 text-[#D4AF37] hover:underline font-medium cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            <span>{t.adminPanel}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
