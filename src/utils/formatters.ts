import { Language } from '../types/store';

export const WHATSAPP_NUMBER = '9647766757785';

export function formatIQD(amount: number, lang: Language): string {
  const formatted = new Intl.NumberFormat('en-US').format(Math.round(amount));
  return lang === 'ar' ? `${formatted} د.ع` : `${formatted} IQD`;
}

/**
 * Converts Eastern Arabic / Persian numerals to Western ASCII digits and strips non-digits.
 */
export function normalizePhoneDigits(raw: string): string {
  const easternToWestern: Record<string, string> = {
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  };
  return raw
    .split('')
    .map((ch) => easternToWestern[ch] ?? ch)
    .join('')
    .replace(/\D/g, '');
}

export function isValidIraqiPhone(raw: string): boolean {
  const digits = normalizePhoneDigits(raw);
  return /^07[0-9]{9}$/.test(digits) || /^[0-9]{11}$/.test(digits);
}

export function buildWhatsAppOrderUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppDirectUrl(lang: Language): string {
  const text =
    lang === 'ar'
      ? 'السلام عليكم، لدي استفسار بخصوص منتجات متجر دار الملك.'
      : 'Hello, I have an inquiry regarding Al-Malik Store products.';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
