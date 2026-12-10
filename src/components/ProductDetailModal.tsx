import { useEffect, useMemo, useState } from 'react';
import {
  X,
  Star,
  Zap,
  ShoppingBag,
  Share2,
  ShieldCheck,
  Plus,
  Minus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CategoryDefinition, Language, Product } from '../types/store';
import { FALLBACK_REVIEWS } from '../data/defaultCatalog';
import { formatIQD } from '../utils/formatters';
import { COPY, getCategoryLabel } from '../utils/i18n';
import { ProductArtwork } from './ProductArtwork';

interface ProductDetailModalProps {
  product: Product | null;
  categories: CategoryDefinition[];
  lang: Language;
  onClose: () => void;
  onQuickOrder: (product: Product, quantity: number) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onShare: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  categories,
  lang,
  onClose,
  onQuickOrder,
  onAddToCart,
  onShare,
}: ProductDetailModalProps) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isZoomed2x, setIsZoomed2x] = useState(false);

  const gallery = useMemo(() => {
    if (!product) return [];
    const raw =
      product.extraImages && product.extraImages.length > 0
        ? [product.image, ...product.extraImages]
        : [product.image];
    return Array.from(new Set(raw.filter(Boolean)));
  }, [product]);

  useEffect(() => {
    setSelectedImageIdx(0);
    setQuantity(1);
    setIsLightboxOpen(false);
    setIsZoomed2x(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isLightboxOpen) {
          setIsLightboxOpen(false);
          setIsZoomed2x(false);
        } else {
          onClose();
        }
      } else if (gallery.length > 1 && e.key === 'ArrowRight') {
        setSelectedImageIdx((prev) =>
          lang === 'ar'
            ? (prev - 1 + gallery.length) % gallery.length
            : (prev + 1) % gallery.length
        );
      } else if (gallery.length > 1 && e.key === 'ArrowLeft') {
        setSelectedImageIdx((prev) =>
          lang === 'ar'
            ? (prev + 1) % gallery.length
            : (prev - 1 + gallery.length) % gallery.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, isLightboxOpen, gallery.length, lang, onClose]);

  if (!product) return null;

  const t = COPY[lang];
  const isAr = lang === 'ar';
  const name = isAr ? product.nameAr : product.nameEn;
  const shortDesc = isAr ? product.descriptionAr : product.descriptionEn;
  const fullDesc = isAr
    ? product.fullDetailsAr || product.descriptionAr
    : product.fullDetailsEn || product.descriptionEn;
  const stockNote = isAr ? product.stockNoteAr : product.stockNoteEn;
  const categoryLabel =
    isAr && product.categoryCustomAr
      ? product.categoryCustomAr
      : !isAr && product.categoryCustomEn
      ? product.categoryCustomEn
      : getCategoryLabel(product.category, lang, categories);

  const activeImage = gallery[selectedImageIdx] ?? product.image;
  const reviews =
    product.reviews && product.reviews.length > 0 ? product.reviews : FALLBACK_REVIEWS;

  const handlePrevImage = () => {
    setSelectedImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const handleNextImage = () => {
    setSelectedImageIdx((prev) => (prev + 1) % gallery.length);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-3 sm:p-6 overflow-y-auto"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className={`absolute top-4 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-[#800020] text-[#1A1517] hover:text-white shadow-md flex items-center justify-center transition-colors cursor-pointer ${
              isAr ? 'left-4' : 'right-4'
            }`}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Interactive Multi-Image Slider & Zoom Side */}
              <div className="bg-[#FAF8F5] p-5 sm:p-7 flex flex-col gap-3.5">
                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-white shadow-sm border border-[#EAE3D9] group">
                  <button
                    type="button"
                    onClick={() => setIsLightboxOpen(true)}
                    aria-label={t.zoomImage}
                    className="w-full h-full block cursor-zoom-in focus:outline-none"
                  >
                    <ProductArtwork src={activeImage} alt={name} />
                  </button>

                  {/* Zoom Button */}
                  <button
                    type="button"
                    onClick={() => setIsLightboxOpen(true)}
                    className={`absolute bottom-3 ${
                      isAr ? 'left-3' : 'right-3'
                    } h-9 px-3 rounded-xl bg-black/65 hover:bg-[#800020] text-white text-xs font-semibold inline-flex items-center gap-1.5 backdrop-blur-xs transition-colors cursor-pointer`}
                  >
                    <ZoomIn className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{t.zoomImage}</span>
                  </button>

                  {/* Image Index Counter */}
                  {gallery.length > 1 && (
                    <span
                      className={`absolute bottom-3 ${
                        isAr ? 'right-3' : 'left-3'
                      } px-2.5 py-1 rounded-lg bg-black/60 text-white text-[11px] font-bold tabular-nums`}
                    >
                      {selectedImageIdx + 1} / {gallery.length}
                    </span>
                  )}

                  {/* Slider Prev / Next Controls */}
                  {gallery.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevImage}
                        aria-label={t.prevImage}
                        className={`absolute top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-[#800020] text-[#800020] hover:text-white shadow-md flex items-center justify-center transition-colors cursor-pointer ${
                          isAr ? 'right-2.5' : 'left-2.5'
                        }`}
                      >
                        {isAr ? (
                          <ChevronRight className="w-5 h-5" />
                        ) : (
                          <ChevronLeft className="w-5 h-5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleNextImage}
                        aria-label={t.nextImage}
                        className={`absolute top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-[#800020] text-[#800020] hover:text-white shadow-md flex items-center justify-center transition-colors cursor-pointer ${
                          isAr ? 'left-2.5' : 'right-2.5'
                        }`}
                      >
                        {isAr ? (
                          <ChevronLeft className="w-5 h-5" />
                        ) : (
                          <ChevronRight className="w-5 h-5" />
                        )}
                      </button>
                    </>
                  )}
                </div>

                {gallery.length > 1 && (
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                    {gallery.map((imgSrc, idx) => (
                      <button
                        key={`${imgSrc.slice(0, 32)}-${idx}`}
                        type="button"
                        onClick={() => setSelectedImageIdx(idx)}
                        className={`w-18 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                          idx === selectedImageIdx
                            ? 'border-[#800020] shadow-sm scale-[1.03]'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <ProductArtwork src={imgSrc} alt={`${name} ${idx + 1}`} />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Purchase Module Side */}
              <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs text-[#6B5E62]">
                    <span className="font-semibold text-[#800020]">{categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#1A1517] tabular-nums">
                      <Star className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
                      {product.rating.toFixed(1)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{stockNote}</span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-[26px] font-extrabold text-[#1A1517] leading-snug">
                    {name}
                  </h2>

                  <div className="flex items-baseline gap-3 flex-wrap">
                    <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#800020] tabular-nums">
                      {formatIQD(product.price, lang)}
                    </span>
                    {product.oldPrice && product.oldPrice > product.price && (
                      <span className="text-base text-[#8F8387] line-through tabular-nums">
                        {formatIQD(product.oldPrice, lang)}
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-medium text-[#3B3235] leading-relaxed">
                    {shortDesc}
                  </p>

                  <div className="pt-2 border-t border-[#F0EAE1]">
                    <h4 className="text-xs font-bold text-[#800020] mb-1.5">{t.description}</h4>
                    <p className="text-sm text-[#5B4F53] leading-relaxed">{fullDesc}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#4A3E42]">
                    {product.fastDelivery && (
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Zap className="w-4 h-4 text-[#D4AF37] fill-[#D4AF37]" />
                        {t.fastDelivery}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <ShieldCheck className="w-4 h-4 text-[#800020]" />
                      {t.trustWarrantyTitle}
                    </span>
                  </div>
                </div>

                {/* Quantity & CTA Buttons */}
                <div className="space-y-3 pt-4 border-t border-[#F0EAE1]">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#1A1517]">{t.quantity}</span>
                    <div className="inline-flex items-center rounded-xl border border-[#E2DAD0] bg-[#FAF8F5]">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-9 h-9 flex items-center justify-center text-[#1A1517] hover:text-[#800020] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center font-bold text-sm tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => q + 1)}
                        className="w-9 h-9 flex items-center justify-center text-[#1A1517] hover:text-[#800020] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onQuickOrder(product, quantity);
                      }}
                      className="flex-1 h-12 rounded-xl bg-[#800020] hover:bg-[#5E0017] text-white font-bold text-sm sm:text-base transition-colors cursor-pointer shadow-sm"
                    >
                      {t.orderNow} · {formatIQD(product.price * quantity, lang)}
                    </button>

                    <button
                      type="button"
                      onClick={() => onAddToCart(product, quantity)}
                      title={t.addToCart}
                      className="h-12 px-4 rounded-xl bg-[#FAF8F5] hover:bg-[#EFE9DF] border border-[#DFD7CC] text-[#800020] font-semibold text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span className="hidden sm:inline">{t.addToCart}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onShare(product)}
                      title={t.shareProduct}
                      aria-label={t.shareProduct}
                      className="w-12 h-12 rounded-xl bg-[#FAF8F5] hover:bg-[#EFE9DF] border border-[#DFD7CC] text-[#4A3E42] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer Reviews & Ratings Section */}
            <div className="px-6 sm:px-8 py-6 bg-[#FAF8F5] border-t border-[#EDE6DC] space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display font-bold text-base sm:text-lg text-[#800020]">
                  {t.reviewsTitle}
                </h3>
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1A1517] tabular-nums">
                  <Star className="w-4 h-4 text-[#D4AF37] fill-[#D4AF37]" />
                  <span>{product.rating.toFixed(1)} / 5.0</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white rounded-2xl p-4 border border-[#EDE6DC] shadow-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-[#1A1517]">
                          {isAr ? rev.authorAr : rev.authorEn}
                        </p>
                        <p className="text-[11px] text-[#6B5E62]">
                          {isAr ? rev.cityAr : rev.cityEn} · {isAr ? rev.dateAr : rev.dateEn}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t.verifiedBuyer}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < Math.round(rev.rating)
                              ? 'text-[#D4AF37] fill-[#D4AF37]'
                              : 'text-neutral-300'
                          }`}
                        />
                      ))}
                    </div>

                    <p className="text-xs sm:text-sm text-[#3B3235] leading-relaxed">
                      {isAr ? rev.commentAr : rev.commentEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Zoom Viewer */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/92 flex flex-col justify-between p-4 sm:p-6"
          onClick={() => {
            setIsLightboxOpen(false);
            setIsZoomed2x(false);
          }}
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between gap-3 text-white z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-display font-bold text-sm sm:text-base truncate">
                {name}
              </span>
              {gallery.length > 1 && (
                <span className="px-2.5 py-0.5 rounded-lg bg-white/15 text-xs font-bold tabular-nums shrink-0">
                  {selectedImageIdx + 1} / {gallery.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsZoomed2x((z) => !z)}
                className="h-10 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isZoomed2x ? (
                  <>
                    <ZoomOut className="w-4 h-4 text-[#D4AF37]" />
                    <span>{t.zoomOut} (1×)</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-4 h-4 text-[#D4AF37]" />
                    <span>{t.zoomIn} (2×)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsLightboxOpen(false);
                  setIsZoomed2x(false);
                }}
                aria-label={t.close}
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-[#800020] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Zoom Stage */}
          <div
            className="relative flex-1 flex items-center justify-center overflow-auto my-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              onClick={() => setIsZoomed2x((z) => !z)}
              className={`max-w-4xl w-full max-h-[72vh] aspect-[4/3] transition-transform duration-200 flex items-center justify-center origin-center ${
                isZoomed2x ? 'scale-[1.75] cursor-zoom-out' : 'scale-100 cursor-zoom-in'
              }`}
            >
              <div className="w-full h-full rounded-2xl overflow-hidden bg-[#FAF8F5] shadow-2xl">
                <ProductArtwork src={activeImage} alt={name} className="!object-contain" />
              </div>
            </div>

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label={t.prevImage}
                  className={`fixed top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-[#800020] text-white flex items-center justify-center backdrop-blur-sm cursor-pointer ${
                    isAr ? 'right-4 sm:right-6' : 'left-4 sm:left-6'
                  }`}
                >
                  {isAr ? (
                    <ChevronRight className="w-6 h-6" />
                  ) : (
                    <ChevronLeft className="w-6 h-6" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label={t.nextImage}
                  className={`fixed top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-[#800020] text-white flex items-center justify-center backdrop-blur-sm cursor-pointer ${
                    isAr ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
                  }`}
                >
                  {isAr ? (
                    <ChevronLeft className="w-6 h-6" />
                  ) : (
                    <ChevronRight className="w-6 h-6" />
                  )}
                </button>
              </>
            )}
          </div>

          {/* Bottom Lightbox Thumbnails & Quick Order CTA */}
          <div
            className="flex flex-col sm:flex-row items-center justify-between gap-3 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1">
              {gallery.length > 1 &&
                gallery.map((imgSrc, idx) => (
                  <button
                    key={`lb-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`w-14 h-12 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                      idx === selectedImageIdx
                        ? 'border-[#D4AF37]'
                        : 'border-white/25 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <ProductArtwork src={imgSrc} alt={`${name} ${idx + 1}`} />
                  </button>
                ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setIsLightboxOpen(false);
                setIsZoomed2x(false);
                onClose();
                onQuickOrder(product, quantity);
              }}
              className="h-11 px-6 rounded-xl bg-[#800020] hover:bg-[#5E0017] text-white font-bold text-sm cursor-pointer shadow-lg border border-[#D4AF37]/40 whitespace-nowrap"
            >
              {t.orderNow} · {formatIQD(product.price * quantity, lang)}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
