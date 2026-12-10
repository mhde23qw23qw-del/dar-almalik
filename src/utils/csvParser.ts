import { Product } from '../types/store';

export const CSV_TEMPLATE_HEADERS = [
  'id',
  'name_ar',
  'name_en',
  'description_ar',
  'description_en',
  'category',
  'price',
  'old_price',
  'discount_percent',
  'rating',
  'stock_note_ar',
  'stock_note_en',
  'fast_delivery',
  'is_special_offer',
  'image_url',
  'extra_images',
];

/**
 * Converts a standard Google Sheets share URL into a direct CSV export URL.
 * Supports /edit, /view, or already-formatted /export?format=csv and /pub?output=csv links.
 */
export function normalizeGoogleSheetsCsvUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Already a pub?output=csv or export?format=csv URL
  if (trimmed.includes('output=csv') || trimmed.includes('format=csv')) {
    return trimmed;
  }

  // Standard Google Sheet URL: https://docs.google.com/spreadsheets/d/SHEET_ID/edit#gid=0
  const sheetIdMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (sheetIdMatch) {
    const sheetId = sheetIdMatch[1];
    const gidMatch = trimmed.match(/[?&#]gid=(\d+)/);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '';
    return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;
  }

  return trimmed;
}

/**
 * RFC-4180 compliant CSV parser supporting UTF-8 BOM, quoted fields, commas, and multiline fields.
 */
export function parseCsvRows(csvText: string): string[][] {
  const cleaned = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentVal = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentVal += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentVal += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        currentRow.push(currentVal.trim());
        currentVal = '';
      } else if (ch === '\r' && next === '\n') {
        currentRow.push(currentVal.trim());
        if (currentRow.some((cell) => cell !== '')) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentVal = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        currentRow.push(currentVal.trim());
        if (currentRow.some((cell) => cell !== '')) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentVal = '';
      } else {
        currentVal += ch;
      }
    }
  }

  if (currentVal.length > 0 || currentRow.length > 0) {
    currentRow.push(currentVal.trim());
    if (currentRow.some((cell) => cell !== '')) {
      rows.push(currentRow);
    }
  }

  return rows;
}

function mapCategory(rawCategory: string): {
  category: string;
  customAr?: string;
  customEn?: string;
} {
  const normalized = rawCategory.trim().toLowerCase();
  if (
    normalized === 'electronics' ||
    normalized === 'إلكترونيات' ||
    normalized === 'الكترونيات'
  ) {
    return { category: 'electronics' };
  }
  if (
    normalized === 'home' ||
    normalized === 'home & living' ||
    normalized === 'منزليات' ||
    normalized === 'household' ||
    normalized === 'مواد منزلية'
  ) {
    return { category: 'home' };
  }
  const slug = normalized.replace(/[^a-z0-9\u0600-\u06FF]+/gi, '-').replace(/^-|-$/g, '') || 'custom';
  return {
    category: slug,
    customAr: rawCategory.trim(),
    customEn: rawCategory.trim(),
  };
}

function parseBool(value: string | undefined, defaultValue: boolean): boolean {
  if (!value) return defaultValue;
  const v = value.trim().toLowerCase();
  if (['true', '1', 'yes', 'نعم', 'صح'].includes(v)) return true;
  if (['false', '0', 'no', 'لا'].includes(v)) return false;
  return defaultValue;
}

function parseNumber(value: string | undefined, fallback = 0): number {
  if (!value) return fallback;
  const cleaned = value.replace(/[^\d.]/g, '');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function parseProductsFromCsv(csvText: string): Product[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    throw new Error('CSV file must contain a header row and at least one product row.');
  }

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  const idx = (name: string, ...aliases: string[]) => {
    for (const candidate of [name, ...aliases]) {
      const found = headers.indexOf(candidate.toLowerCase());
      if (found !== -1) return found;
    }
    return -1;
  };

  const get = (row: string[], colIdx: number) =>
    colIdx >= 0 && colIdx < row.length ? row[colIdx] : '';

  const products: Product[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const nameAr = get(row, idx('name_ar', 'الاسم', 'name', 'title'));
    const nameEn = get(row, idx('name_en', 'english_name')) || nameAr;
    if (!nameAr && !nameEn) continue;

    const price = parseNumber(get(row, idx('price', 'السعر')), 0);
    if (price <= 0) continue;

    const oldPriceRaw = parseNumber(get(row, idx('old_price', 'السعر_القديم')), 0);
    const oldPrice = oldPriceRaw > price ? oldPriceRaw : undefined;

    let discountPercent = parseNumber(
      get(row, idx('discount_percent', 'الخصم')),
      0
    );
    if (!discountPercent && oldPrice) {
      discountPercent = Math.round(((oldPrice - price) / oldPrice) * 100);
    }

    const catInfo = mapCategory(
      get(row, idx('category', 'القسم')) || 'electronics'
    );

    const extraImagesRaw = get(row, idx('extra_images', 'صور_اضافية'));
    const extraImages = extraImagesRaw
      ? extraImagesRaw
          .split('|')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    const image =
      get(row, idx('image_url', 'image', 'الصورة')) || 'svg:tea-set';

    products.push({
      id: get(row, idx('id')) || `sheet-${r}`,
      nameAr: nameAr || nameEn,
      nameEn: nameEn || nameAr,
      descriptionAr:
        get(row, idx('description_ar', 'الوصف', 'description')) ||
        'منتج مختار بجودة عالية وتوصيل سريع لجميع المحافظات.',
      descriptionEn:
        get(row, idx('description_en', 'english_description')) ||
        get(row, idx('description_ar', 'الوصف', 'description')) ||
        'Premium curated item with fast nationwide delivery.',
      category: catInfo.category,
      categoryCustomAr: catInfo.customAr,
      categoryCustomEn: catInfo.customEn,
      price,
      oldPrice,
      discountPercent: discountPercent > 0 ? discountPercent : undefined,
      rating: Math.min(5, Math.max(1, parseNumber(get(row, idx('rating', 'التقييم')), 4.9))),
      stockNoteAr:
        get(row, idx('stock_note_ar', 'ملاحظة_التوفر')) || 'متبقي قطع محدودة',
      stockNoteEn:
        get(row, idx('stock_note_en')) || 'Limited stock remaining',
      fastDelivery: parseBool(get(row, idx('fast_delivery', 'توصيل_سريع')), true),
      isSpecialOffer: parseBool(
        get(row, idx('is_special_offer', 'عرض_خاص')),
        Boolean(discountPercent && discountPercent >= 15)
      ),
      image,
      extraImages,
    });
  }

  if (products.length === 0) {
    throw new Error('No valid products found in CSV.');
  }

  return products;
}

function escapeCsvCell(value: string | number | boolean | undefined): string {
  const str = value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function serializeProductsToCsv(products: Product[]): string {
  const lines = [CSV_TEMPLATE_HEADERS.join(',')];
  for (const p of products) {
    lines.push(
      [
        escapeCsvCell(p.id),
        escapeCsvCell(p.nameAr),
        escapeCsvCell(p.nameEn),
        escapeCsvCell(p.descriptionAr),
        escapeCsvCell(p.descriptionEn),
        escapeCsvCell(p.category),
        escapeCsvCell(p.price),
        escapeCsvCell(p.oldPrice ?? ''),
        escapeCsvCell(p.discountPercent ?? ''),
        escapeCsvCell(p.rating),
        escapeCsvCell(p.stockNoteAr),
        escapeCsvCell(p.stockNoteEn),
        escapeCsvCell(p.fastDelivery),
        escapeCsvCell(Boolean(p.isSpecialOffer)),
        escapeCsvCell(p.image),
        escapeCsvCell(p.extraImages?.join('|') ?? ''),
      ].join(',')
    );
  }
  return '\uFEFF' + lines.join('\n');
}

export function downloadCsvFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
