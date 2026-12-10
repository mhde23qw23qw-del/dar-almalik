import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  X,
  MessageCircle,
  CheckCircle2,
  Truck,
  Banknote,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';
import { CartItem, CategoryDefinition, Language } from '../types/store';
import { IRAQI_GOVERNORATES } from '../data/governorates';
import {
  buildWhatsAppOrderUrl,
  formatIQD,
  isValidIraqiPhone,
  normalizePhoneDigits,
} from '../utils/formatters';
import { COPY, getCategoryLabel } from '../utils/i18n';

interface QuickCheckoutModalProps {
  items: CartItem[] | null;
  categories: CategoryDefinition[];
  lang: Language;
  onClose: () => void;
  onOrderCompleted?: () => void;
}

export function QuickCheckoutModal({
  items,
  categories,
  lang,
  onClose,
  onOrderCompleted,
}: QuickCheckoutModalProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorateId, setGovernorateId] = useState('baghdad');
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [copiedOrder, setCopiedOrder] = useState(false);

  useEffect(() => {
    setError(null);
    setSubmittedUrl(null);
    setCopiedOrder(false);
  }, [items]);

  const selectedGov = useMemo(
    () => IRAQI_GOVERNORATES.find((g) => g.id === governorateId) ?? IRAQI_GOVERNORATES[0],
    [governorateId]
  );

  if (!items || items.length === 0) return null;

  const t = COPY[lang];
  const isAr = lang === 'ar';

  const itemsSubtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const deliveryFee = selectedGov ? selectedGov.deliveryFee : 3000;
  const grandTotal = itemsSubtotal + deliveryFee;

  const buildOrderMessage = (): string => {
    const cleanPhone = normalizePhoneDigits(phone) || phone.trim() || '-';
    const govName = isAr ? selectedGov.nameAr : selectedGov.nameEn;

    const productLines = items
      .map((item, index) => {
        const pName = isAr ? item.product.nameAr : item.product.nameEn;
        const pCat =
          isAr && item.product.categoryCustomAr
            ? item.product.categoryCustomAr
            : !isAr && item.product.categoryCustomEn
            ? item.product.categoryCustomEn
            : getCategoryLabel(item.product.category, lang, categories);

        return isAr
          ? `${index + 1}. ${pName}\n   - الفرع: ${pCat}\n   - الكمية: ${item.quantity}\n   - السعر: ${formatIQD(item.product.price * item.quantity, 'ar')}`
          : `${index + 1}. ${pName}\n   - Branch: ${pCat}\n   - Qty: ${item.quantity}\n   - Price: ${formatIQD(item.product.price * item.quantity, 'en')}`;
      })
      .join('\n');

    if (isAr) {
      return [
        `👑 *طلب جديد من متجر دار المَلك*`,
        `──────────────────`,
        `📦 *تفاصيل الطلب:*`,
        productLines,
        `──────────────────`,
        `💰 *سعر المنتجات:* ${formatIQD(itemsSubtotal, 'ar')}`,
        `🚚 *كلفة التوصيل (${govName}):* ${formatIQD(deliveryFee, 'ar')}`,
        `✅ *المجموع الكلي (الدفع عند الاستلام):* ${formatIQD(grandTotal, 'ar')}`,
        `──────────────────`,
        `👤 *بيانات الزبون:*`,
        `• الاسم الثلاثي: ${fullName.trim() || '-'}`,
        `• رقم الهاتف: ${cleanPhone}`,
        `• المحافظة: ${govName}`,
        `• العنوان وأقرب نقطة دالة: ${address.trim() || '-'}`,
      ].join('\n');
    }

    return [
      `👑 *New Order from Al-Malik Store*`,
      `──────────────────`,
      `📦 *Order Items:*`,
      productLines,
      `──────────────────`,
      `💰 *Items Subtotal:* ${formatIQD(itemsSubtotal, 'en')}`,
      `🚚 *Delivery (${govName}):* ${formatIQD(deliveryFee, 'en')}`,
      `✅ *Grand Total (Cash on Delivery):* ${formatIQD(grandTotal, 'en')}`,
      `──────────────────`,
      `👤 *Customer Details:*`,
      `• Full Name: ${fullName.trim() || '-'}`,
      `• Phone: ${cleanPhone}`,
      `• Governorate: ${govName}`,
      `• Address & Landmark: ${address.trim() || '-'}`,
    ].join('\n');
  };

  const validateFields = (): boolean => {
    setError(null);
    if (fullName.trim().length < 5) {
      setError(t.errName);
      return false;
    }
    if (!isValidIraqiPhone(phone)) {
      setError(t.errPhone);
      return false;
    }
    if (!selectedGov) {
      setError(t.errGov);
      return false;
    }
    if (address.trim().length < 5) {
      setError(t.errAddress);
      return false;
    }
    return true;
  };

  const handleCopyDetails = async () => {
    const message = buildOrderMessage();
    try {
      await navigator.clipboard.writeText(message);
      setCopiedOrder(true);
      window.setTimeout(() => setCopiedOrder(false), 2200);
    } catch {
      // ignore clipboard errors cleanly
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validateFields()) return;

    const waUrl = buildWhatsAppOrderUrl(buildOrderMessage());
    setSubmittedUrl(waUrl);

    const anchor = document.createElement('a');
    anchor.href = waUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    onOrderCompleted?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-[2px] p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Maroon Header */}
        <div className="px-6 py-4 bg-[#800020] text-white flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg">{t.quickCheckoutTitle}</h2>
            <p className="text-xs text-[#D4AF37] font-medium mt-0.5 flex items-center gap-1.5">
              <Banknote className="w-3.5 h-3.5" />
              <span>{t.codOnlyTitle}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedUrl ? (
          <div className="p-6 sm:p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-display font-bold text-xl text-[#1A1517]">
                {t.orderReadyTitle}
              </h3>
              <p className="text-sm text-[#5B4F53] leading-relaxed">{t.orderReadySub}</p>
            </div>

            <div className="bg-[#FAF8F5] rounded-2xl p-4 text-start border border-[#EDE6DC] space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5B4F53]">{t.subtotal}</span>
                <span className="font-bold tabular-nums">{formatIQD(itemsSubtotal, lang)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B4F53]">
                  {t.deliveryCost} ({isAr ? selectedGov.nameAr : selectedGov.nameEn})
                </span>
                <span className="font-bold tabular-nums">{formatIQD(deliveryFee, lang)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E6DFD4] text-base">
                <span className="font-bold text-[#1A1517]">{t.totalAmount}</span>
                <span className="font-display font-extrabold text-[#800020] tabular-nums">
                  {formatIQD(grandTotal, lang)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2">
                <a
                  href={submittedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 h-12 px-4 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-md"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>{t.openWhatsAppNow}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyDetails}
                  className="h-12 px-3.5 rounded-xl border border-[#DFD7CC] bg-[#FAF8F5] hover:bg-[#EFE8DD] text-[#1A1517] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  {copiedOrder ? (
                    <Check className="w-4 h-4 text-emerald-700" />
                  ) : (
                    <Copy className="w-4 h-4 text-[#800020]" />
                  )}
                  <span>{copiedOrder ? t.orderCopied : t.copyOrderDetails}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full h-11 rounded-xl bg-[#FAF8F5] hover:bg-[#EDE6DC] text-[#1A1517] font-semibold text-sm transition-colors cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
            {/* Compact Order Preview */}
            <div className="bg-[#FAF8F5] rounded-2xl p-3.5 border border-[#EDE6DC] space-y-2 max-h-36 overflow-y-auto">
              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                >
                  <span className="font-semibold text-[#1A1517] truncate">
                    {isAr ? product.nameAr : product.nameEn}{' '}
                    <span className="text-[#800020] tabular-nums">× {quantity}</span>
                  </span>
                  <span className="font-bold text-[#800020] shrink-0 tabular-nums">
                    {formatIQD(product.price * quantity, lang)}
                  </span>
                </div>
              ))}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#3B3235] mb-1.5">
                  {t.fullNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DFD7CC] bg-white focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/15 outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#3B3235] mb-1.5">
                    {t.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    dir="ltr"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.phonePlaceholder}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#DFD7CC] bg-white focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/15 outline-none text-sm tabular-nums text-left"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3B3235] mb-1.5">
                    {t.governorateLabel}
                  </label>
                  <select
                    value={governorateId}
                    onChange={(e) => setGovernorateId(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[#DFD7CC] bg-white focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/15 outline-none text-sm"
                  >
                    {IRAQI_GOVERNORATES.map((gov) => (
                      <option key={gov.id} value={gov.id}>
                        {isAr ? gov.nameAr : gov.nameEn} ({formatIQD(gov.deliveryFee, lang)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3B3235] mb-1.5">
                  {t.addressLabel}
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t.addressPlaceholder}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DFD7CC] bg-white focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/15 outline-none text-sm"
                />
              </div>
            </div>

            {/* Live Price Calculation Box */}
            <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-[#EDE6DC] space-y-2 text-sm">
              <div className="flex justify-between text-[#5B4F53]">
                <span>{t.subtotal}</span>
                <span className="font-semibold text-[#1A1517] tabular-nums">
                  {formatIQD(itemsSubtotal, lang)}
                </span>
              </div>
              <div className="flex justify-between text-[#5B4F53]">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#800020]" />
                  <span>
                    {t.deliveryCost} ({isAr ? selectedGov.nameAr : selectedGov.nameEn})
                  </span>
                </span>
                <span className="font-semibold text-[#1A1517] tabular-nums">
                  {formatIQD(deliveryFee, lang)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E6DFD4] text-base">
                <span className="font-bold text-[#1A1517]">{t.totalAmount}</span>
                <span className="font-display font-extrabold text-[#800020] tabular-nums">
                  {formatIQD(grandTotal, lang)}
                </span>
              </div>
            </div>

            {/* Primary WhatsApp Action + Backup Copy Order Details Button */}
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 h-12 px-4 rounded-xl bg-[#800020] hover:bg-[#5E0017] text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md whitespace-nowrap"
              >
                <MessageCircle className="w-5 h-5 text-[#D4AF37]" />
                <span>{t.confirmOrder}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyDetails}
                title={t.copyOrderDetails}
                className="h-12 px-3 sm:px-3.5 rounded-xl border border-[#DFD7CC] bg-[#FAF8F5] hover:bg-[#EFE8DD] text-[#1A1517] font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                {copiedOrder ? (
                  <Check className="w-4 h-4 text-emerald-700" />
                ) : (
                  <Copy className="w-4 h-4 text-[#800020]" />
                )}
                <span>{copiedOrder ? t.orderCopied : t.copyOrderDetails}</span>
              </button>
            </div>

            <p className="text-[11px] text-center text-[#6B5E62]">{t.codOnlyNote}</p>
          </form>
        )}
      </div>
    </div>
  );
}
