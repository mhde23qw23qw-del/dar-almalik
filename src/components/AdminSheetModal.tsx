import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  X,
  RefreshCw,
  Download,
  Plus,
  Trash2,
  Link2,
  Check,
  AlertCircle,
  FileSpreadsheet,
  RotateCcw,
  FolderPlus,
  ImagePlus,
  Star,
} from 'lucide-react';
import { CategoryDefinition, Language, Product, SheetSyncState } from '../types/store';
import {
  downloadCsvFile,
  normalizeGoogleSheetsCsvUrl,
  serializeProductsToCsv,
} from '../utils/csvParser';
import { DEFAULT_PRODUCTS } from '../data/defaultCatalog';
import { formatIQD } from '../utils/formatters';
import { COPY, getCategoryLabel } from '../utils/i18n';
import { processUploadedImageFile } from '../utils/imageUpload';
import { ProductArtwork } from './ProductArtwork';

interface AdminSheetModalProps {
  isOpen: boolean;
  lang: Language;
  products: Product[];
  categories: CategoryDefinition[];
  syncState: SheetSyncState;
  onClose: () => void;
  onSyncSheet: (csvUrl: string) => Promise<void>;
  onUpdateProducts: (nextProducts: Product[]) => void;
  onAddCategory: (cat: CategoryDefinition) => void;
  onDeleteCategory: (id: string) => void;
  onResetDefault: () => void;
}

export function AdminSheetModal({
  isOpen,
  lang,
  products,
  categories,
  syncState,
  onClose,
  onSyncSheet,
  onUpdateProducts,
  onAddCategory,
  onDeleteCategory,
  onResetDefault,
}: AdminSheetModalProps) {
  const [activeTab, setActiveTab] = useState<'sheets' | 'editor' | 'branches'>('editor');
  const [urlInput, setUrlInput] = useState(syncState.csvUrl);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  // Quick Add Product Form State
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [descAr, setDescAr] = useState('');
  const [category, setCategory] = useState<string>(categories[0]?.id || 'electronics');
  const [price, setPrice] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // New Branch / Category Form State
  const [newBranchAr, setNewBranchAr] = useState('');
  const [newBranchEn, setNewBranchEn] = useState('');

  if (!isOpen) return null;

  const isAr = lang === 'ar';
  const t = COPY[lang];

  const handleSyncSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeGoogleSheetsCsvUrl(urlInput);
    setUrlInput(normalized);
    await onSyncSheet(normalized);
  };

  const handleDownloadTemplate = () => {
    const templateCsv = serializeProductsToCsv(DEFAULT_PRODUCTS);
    downloadCsvFile('almalik-store-template.csv', templateCsv);
  };

  const handleExportCurrent = () => {
    const csv = serializeProductsToCsv(products);
    downloadCsvFile('almalik-current-catalog.csv', csv);
  };

  const handleCopyStoreLink = async () => {
    const normalized = normalizeGoogleSheetsCsvUrl(urlInput || syncState.csvUrl);
    if (!normalized) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}?sheet=${encodeURIComponent(
      normalized
    )}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShareLink(true);
      window.setTimeout(() => setCopiedShareLink(false), 2000);
    } catch {
      // Ignore safely
    }
  };

  const handleDeviceImagesSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsProcessingImages(true);
    try {
      const processed = await Promise.all(
        Array.from(files).map((file) => processUploadedImageFile(file))
      );
      setUploadedImages((prev) => Array.from(new Set([...prev, ...processed])));
    } finally {
      setIsProcessingImages(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    const parts = trimmed
      .split(/[\n,|]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      setUploadedImages((prev) => Array.from(new Set([...prev, ...parts])));
      setImageUrlInput('');
    }
  };

  const handleRemovePreviewImage = (idxToRemove: number) => {
    setUploadedImages((prev) => prev.filter((_, idx) => idx !== idxToRemove));
  };

  const handleSetMainImage = (idxToPromote: number) => {
    setUploadedImages((prev) => {
      if (idxToPromote <= 0 || idxToPromote >= prev.length) return prev;
      const target = prev[idxToPromote];
      const rest = prev.filter((_, idx) => idx !== idxToPromote);
      return [target, ...rest];
    });
  };

  const handleAddProduct = (e: FormEvent) => {
    e.preventDefault();
    const numPrice = Number(price);
    const numOld = Number(oldPrice);
    if (!nameAr.trim() || !Number.isFinite(numPrice) || numPrice <= 0) return;

    // Include any pending URL left in the input box without needing an extra click
    const pendingUrls = imageUrlInput
      .trim()
      .split(/[\n,|]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const allImages = Array.from(new Set([...uploadedImages, ...pendingUrls]));
    const mainImage = allImages[0] || 'svg:tea-set';
    const extraImages = allImages.length > 1 ? allImages : undefined;

    const discountPercent =
      numOld > numPrice ? Math.round(((numOld - numPrice) / numOld) * 100) : undefined;

    const newProduct: Product = {
      id: `custom-${Date.now()}`,
      nameAr: nameAr.trim(),
      nameEn: nameEn.trim() || nameAr.trim(),
      descriptionAr: descAr.trim() || 'منتج مميز بتوصيل سريع لجميع المحافظات.',
      descriptionEn: descAr.trim() || 'Curated luxury item with fast nationwide delivery.',
      category,
      price: numPrice,
      oldPrice: numOld > numPrice ? numOld : undefined,
      discountPercent,
      rating: 4.9,
      popularityScore: 92,
      stockNoteAr: 'متوفر الآن',
      stockNoteEn: 'In stock',
      fastDelivery: true,
      isSpecialOffer: Boolean(discountPercent && discountPercent >= 10),
      image: mainImage,
      extraImages,
    };

    onUpdateProducts([newProduct, ...products]);
    setNameAr('');
    setNameEn('');
    setDescAr('');
    setPrice('');
    setOldPrice('');
    setImageUrlInput('');
    setUploadedImages([]);
  };

  const handleDeleteProduct = (id: string) => {
    onUpdateProducts(products.filter((p) => p.id !== id));
  };

  const handleCreateBranch = (e: FormEvent) => {
    e.preventDefault();
    if (!newBranchAr.trim()) return;
    const slug =
      newBranchEn
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `branch-${Date.now()}`;

    if (categories.some((c) => c.id === slug)) return;

    onAddCategory({
      id: slug,
      nameAr: newBranchAr.trim(),
      nameEn: newBranchEn.trim() || newBranchAr.trim(),
      iconKey: 'custom',
    });
    setCategory(slug);
    setNewBranchAr('');
    setNewBranchEn('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-[2px] p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#800020] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-[#D4AF37]" />
            <div>
              <h2 className="font-display font-bold text-lg">
                {isAr ? 'لوحة المالك وإدارة المتجر' : 'Owner Panel & Store Management'}
              </h2>
              <p className="text-xs text-white/80">
                {isAr
                  ? 'إدارة الفروع، المنتجات ومعارض الصور، والمزامنة عبر Google Sheets'
                  : 'Manage branches, multi-image products, and live Google Sheets CSV sync'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-6 pt-3 bg-[#FAF8F5] border-b border-[#EAE3D9] flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('editor')}
            className={`px-3.5 py-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'editor'
                ? 'border-[#800020] text-[#800020]'
                : 'border-transparent text-[#6B5E62] hover:text-[#1A1517]'
            }`}
          >
            {isAr ? `المنتجات (${products.length})` : `Products (${products.length})`}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sheets')}
            className={`px-3.5 py-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'sheets'
                ? 'border-[#800020] text-[#800020]'
                : 'border-transparent text-[#6B5E62] hover:text-[#1A1517]'
            }`}
          >
            {isAr ? 'الربط السحابي (Google Sheets)' : 'Cloud Sync (Sheets)'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('branches')}
            className={`px-3.5 py-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'branches'
                ? 'border-[#800020] text-[#800020]'
                : 'border-transparent text-[#6B5E62] hover:text-[#1A1517]'
            }`}
          >
            {isAr ? `الفروع والأقسام (${categories.length})` : `Branches (${categories.length})`}
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {activeTab === 'sheets' && (
            <>
              <form onSubmit={handleSyncSubmit} className="space-y-3">
                <label className="block text-sm font-bold text-[#1A1517]">
                  {isAr
                    ? 'رابط جدول Google Sheets العام (CSV أو رابط المشاركة)'
                    : 'Public Google Sheets URL (CSV or Share link)'}
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="url"
                    dir="ltr"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/.../export?format=csv"
                    className="flex-1 h-11 px-3.5 rounded-xl border border-[#DFD7CC] bg-[#FAF8F5] focus:bg-white focus:border-[#800020] outline-none text-sm text-left"
                  />
                  <button
                    type="submit"
                    disabled={syncState.status === 'syncing' || !urlInput.trim()}
                    className="h-11 px-5 rounded-xl bg-[#800020] hover:bg-[#5E0017] disabled:opacity-50 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${syncState.status === 'syncing' ? 'animate-spin' : ''}`}
                    />
                    <span>{isAr ? 'مزامنة وتحديث الآن' : 'Sync Live Catalog'}</span>
                  </button>
                </div>

                {syncState.status === 'error' && syncState.errorMessage && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{syncState.errorMessage}</span>
                  </div>
                )}

                {syncState.status === 'success' && syncState.lastSyncedAt && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between gap-2">
                    <span>
                      {isAr
                        ? `تم تحديث ${products.length} منتج بنجاح من Google Sheets`
                        : `Successfully synced ${products.length} products from Google Sheets`}
                    </span>
                    <span className="tabular-nums opacity-80">{syncState.lastSyncedAt}</span>
                  </div>
                )}
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="h-12 px-4 rounded-2xl bg-[#FAF8F5] hover:bg-[#EFE8DD] border border-[#E2DAD0] text-[#1A1517] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#800020]" />
                  <span>
                    {isAr ? 'تحميل نموذج Google Sheets جاهز (CSV)' : 'Download Ready CSV Template'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleExportCurrent}
                  className="h-12 px-4 rounded-2xl bg-[#FAF8F5] hover:bg-[#EFE8DD] border border-[#E2DAD0] text-[#1A1517] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#D4AF37]" />
                  <span>
                    {isAr ? 'تصدير المنتجات الحالية (CSV)' : 'Export Current Catalog (CSV)'}
                  </span>
                </button>
              </div>

              {(urlInput || syncState.csvUrl) && (
                <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EDE6DC] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="text-xs text-[#4A3E42] space-y-1">
                    <p className="font-bold text-[#1A1517]">
                      {isAr ? 'رابط المتجر المباشر للزبائن:' : 'Direct Customer Store Link:'}
                    </p>
                    <p>
                      {isAr
                        ? 'انسخ هذا الرابط وشاركه في حساباتك لكي يفتح المتجر لدى جميع الزبائن متصلاً بجدولك مباشرة.'
                        : 'Share this link on social media so every visitor loads products directly from your sheet.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyStoreLink}
                    className="h-10 px-4 rounded-xl bg-[#800020] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {copiedShareLink ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                    <span>
                      {copiedShareLink
                        ? isAr
                          ? 'تم النسخ'
                          : 'Copied'
                        : isAr
                        ? 'نسخ رابط المتجر'
                        : 'Copy Store Link'}
                    </span>
                  </button>
                </div>
              )}

              <div className="rounded-2xl bg-[#FAF8F5] p-5 border border-[#EDE6DC] space-y-2.5 text-xs sm:text-sm text-[#4A3E42]">
                <h3 className="font-display font-bold text-[#800020] text-sm">
                  {isAr ? 'خطوات ربط Google Sheets خلال دقيقة:' : 'How to connect Google Sheets in 1 minute:'}
                </h3>
                <ol className="list-decimal list-inside space-y-1.5 leading-relaxed">
                  <li>
                    {isAr
                      ? 'حمّل ملف النموذج الجاهز (CSV) بالأعلى وافتحه في Google Sheets.'
                      : 'Download the ready CSV template above and import it into Google Sheets.'}
                  </li>
                  <li>
                    {isAr
                      ? 'من قائمة الملف (File) اختر Share > Publish to web واختر صيغة CSV، أو اجعل الملف عاماً (Anyone with link can view).'
                      : 'Go to File > Share > Publish to web as CSV, or set sharing to "Anyone with the link can view".'}
                  </li>
                  <li>
                    {isAr
                      ? 'ألصق الرابط هنا واضغط "مزامنة وتحديث الآن"؛ وسيقوم التطبيق بقراءة التحديثات فوراً.'
                      : 'Paste the link above and click Sync Live Catalog — any price or item edits reflect immediately.'}
                  </li>
                </ol>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onResetDefault}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#800020] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>
                      {isAr ? 'استعادة الفروع والمنتجات الافتراضية' : 'Restore Default Catalog & Branches'}
                    </span>
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === 'editor' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddProduct}
                className="bg-[#FAF8F5] p-4 sm:p-5 rounded-2xl border border-[#EDE6DC] space-y-3.5"
              >
                <h3 className="font-display font-bold text-sm text-[#800020]">
                  {isAr ? 'إضافة منتج جديد مع معرض صور' : 'Add New Product with Multi-Image Gallery'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    placeholder={isAr ? 'اسم المنتج بالعربية *' : 'Product Name (Arabic) *'}
                    className="h-10 px-3 rounded-xl border border-[#DFD7CC] bg-white text-sm outline-none focus:border-[#800020]"
                  />
                  <input
                    type="text"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder={isAr ? 'اسم المنتج بالإنجليزية (اختياري)' : 'Product Name (English)'}
                    className="h-10 px-3 rounded-xl border border-[#DFD7CC] bg-white text-sm outline-none focus:border-[#800020]"
                  />
                  <input
                    type="number"
                    required
                    min={1000}
                    step={500}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder={isAr ? 'السعر بالدينار العراقي *' : 'Price in IQD *'}
                    className="h-10 px-3 rounded-xl border border-[#DFD7CC] bg-white text-sm outline-none focus:border-[#800020] tabular-nums"
                  />
                  <input
                    type="number"
                    min={1000}
                    step={500}
                    value={oldPrice}
                    onChange={(e) => setOldPrice(e.target.value)}
                    placeholder={isAr ? 'السعر القديم قبل الخصم (اختياري)' : 'Old Price (Optional)'}
                    className="h-10 px-3 rounded-xl border border-[#DFD7CC] bg-white text-sm outline-none focus:border-[#800020] tabular-nums"
                  />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-[#DFD7CC] bg-white text-sm outline-none focus:border-[#800020] sm:col-span-2"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {isAr ? cat.nameAr : cat.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  type="text"
                  value={descAr}
                  onChange={(e) => setDescAr(e.target.value)}
                  placeholder={isAr ? 'وصف مختصر يظهر تحت اسم المنتج' : 'Short description shown under title'}
                  className="w-full h-10 px-3 rounded-xl border border-[#DFD7CC] bg-white text-sm outline-none focus:border-[#800020]"
                />

                {/* Multi-Image Upload from Device + Image URL Input */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleDeviceImagesSelect}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isProcessingImages}
                      className="h-10 px-4 rounded-xl bg-white hover:bg-[#F3ECE2] border-2 border-dashed border-[#800020]/45 text-[#800020] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                    >
                      <ImagePlus className="w-4 h-4 text-[#D4AF37]" />
                      <span>
                        {isProcessingImages
                          ? isAr
                            ? 'جاري تجهيز الصور...'
                            : 'Processing...'
                          : t.uploadImagesBtn}
                      </span>
                    </button>

                    <div className="flex-1 flex gap-1.5">
                      <input
                        type="text"
                        dir="ltr"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddImageUrl();
                          }
                        }}
                        placeholder={t.imageUrlPlaceholder}
                        className="flex-1 h-10 px-3 rounded-xl border border-[#DFD7CC] bg-white text-xs sm:text-sm outline-none focus:border-[#800020] text-left"
                      />
                      <button
                        type="button"
                        onClick={handleAddImageUrl}
                        className="h-10 px-3 rounded-xl bg-[#EAE2D6] hover:bg-[#DFD5C6] text-[#1A1517] font-bold text-xs cursor-pointer shrink-0"
                      >
                        {t.addImageUrlBtn}
                      </button>
                    </div>
                  </div>

                  {/* Live Thumbnail Strip */}
                  {uploadedImages.length > 0 && (
                    <div className="p-3 rounded-xl bg-white border border-[#E6DFD4] space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#800020]">
                          {t.uploadedImagesPreview} ({uploadedImages.length})
                        </span>
                        <span className="text-[#6B5E62]">
                          {isAr
                            ? 'اضغط على النجمة لتعيين الصورة الرئيسية'
                            : 'Tap star to set main photo'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                        {uploadedImages.map((imgSrc, idx) => (
                          <div
                            key={`${imgSrc.slice(0, 32)}-${idx}`}
                            className={`relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 ${
                              idx === 0 ? 'border-[#800020]' : 'border-[#E6DFD4]'
                            }`}
                          >
                            <ProductArtwork src={imgSrc} alt={`Preview ${idx + 1}`} />

                            {idx === 0 ? (
                              <span className="absolute bottom-1 inset-x-1 text-center py-0.5 rounded bg-[#800020]/90 text-[#D4AF37] text-[10px] font-bold">
                                {t.primaryImageBadge}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSetMainImage(idx)}
                                title={t.setPrimaryImage}
                                aria-label={t.setPrimaryImage}
                                className="absolute bottom-1 left-1 w-6 h-6 rounded-full bg-white/90 text-[#800020] hover:bg-[#D4AF37] hover:text-[#1A1517] flex items-center justify-center shadow cursor-pointer"
                              >
                                <Star className="w-3 h-3" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleRemovePreviewImage(idx)}
                              aria-label="Remove preview image"
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-red-700 text-white flex items-center justify-center cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-[#800020] hover:bg-[#5E0017] text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isAr ? 'حفظ وإضافة للمتجر' : 'Save & Add to Store'}</span>
                </button>
              </form>

              <div className="space-y-2.5">
                {products.map((p) => {
                  const galleryCount =
                    p.extraImages && p.extraImages.length > 0
                      ? Array.from(new Set([p.image, ...p.extraImages])).length
                      : 1;
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#EDE6DC] bg-white"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#FAF8F5] border border-[#EDE6DC] shrink-0">
                          <ProductArtwork src={p.image} alt={isAr ? p.nameAr : p.nameEn} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-[#1A1517] truncate">
                            {isAr ? p.nameAr : p.nameEn}
                          </p>
                          <p className="text-xs text-[#6B5E62] tabular-nums">
                            {getCategoryLabel(p.category, lang, categories)} ·{' '}
                            <span className="font-bold text-[#800020]">
                              {formatIQD(p.price, lang)}
                            </span>{' '}
                            · {isAr ? `${galleryCount} صور` : `${galleryCount} photos`}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        aria-label="Delete product"
                        className="p-2 rounded-lg text-[#8F8387] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'branches' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateBranch}
                className="bg-[#FAF8F5] p-4 rounded-2xl border border-[#EDE6DC] space-y-3"
              >
                <h3 className="font-display font-bold text-sm text-[#800020] flex items-center gap-2">
                  <FolderPlus className="w-4 h-4" />
                  <span>{isAr ? 'إضافة فرع / قسم جديد للمتجر' : 'Add New Store Branch'}</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={newBranchAr}
                    onChange={(e) => setNewBranchAr(e.target.value)}
                    placeholder={isAr ? 'اسم الفرع بالعربية (مثلاً: عطور فاخرة)' : 'Branch Name (Arabic)'}
                    className="h-10 px-3 rounded-xl border border-[#DFD7CC] bg-white text-sm outline-none focus:border-[#800020]"
                  />
                  <input
                    type="text"
                    value={newBranchEn}
                    onChange={(e) => setNewBranchEn(e.target.value)}
                    placeholder={isAr ? 'اسم الفرع بالإنجليزية (مثلاً: Perfumes)' : 'Branch Name (English)'}
                    className="h-10 px-3 rounded-xl border border-[#DFD7CC] bg-white text-sm outline-none focus:border-[#800020]"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-[#800020] hover:bg-[#5E0017] text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isAr ? 'إضافة الفرع الآن' : 'Create Branch'}</span>
                </button>
              </form>

              <div className="space-y-2.5">
                {categories.map((cat) => {
                  const isCore = cat.id === 'electronics' || cat.id === 'home';
                  const count = products.filter((p) => p.category === cat.id).length;
                  return (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#EDE6DC] bg-white"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#1A1517]">
                          {cat.nameAr} / {cat.nameEn}
                        </p>
                        <p className="text-xs text-[#6B5E62] tabular-nums">
                          {isAr ? `${count} منتجات` : `${count} items`}
                        </p>
                      </div>
                      {!isCore && (
                        <button
                          type="button"
                          onClick={() => onDeleteCategory(cat.id)}
                          aria-label="Delete branch"
                          className="p-2 rounded-lg text-[#8F8387] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
