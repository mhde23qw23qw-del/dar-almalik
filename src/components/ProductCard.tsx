import { Star, ShoppingBag, Share2, Zap, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Language, Product } from '../types/store';
import { formatIQD } from '../utils/formatters';
import { COPY } from '../utils/i18n';
import { ProductArtwork } from './ProductArtwork';

interface ProductCardProps {
  product: Product;
  lang: Language;
  onOpenDetails: (product: Product) => void;
  onQuickOrder: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onShare: (product: Product) => void;
}

export function ProductCard({
  product,
  lang,
  onOpenDetails,
  onQuickOrder,
  onAddToCart,
  onShare,
}: ProductCardProps) {
  const t = COPY[lang];
  const isAr = lang === 'ar';
  const [justAdded, setJustAdded] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  const gallery = useMemo(() => {
    const raw =
      product.extraImages && product.extraImages.length > 0
        ? [product.image, ...product.extraImages]
        : [product.image];
    return Array.from(new Set(raw.filter(Boolean)));
  }, [product.image, product.extraImages]);

  const activeImage = gallery[slideIdx % gallery.length] ?? product.image;

  const name = isAr ? product.nameAr : product.nameEn;
  const description = isAr ? product.descriptionAr : product.descriptionEn;
  const stockNote = isAr ? product.stockNoteAr : product.stockNoteEn;

  const computedDiscount =
    product.discountPercent ??
    (product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0);

  const handleAdd = () => {
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handlePrevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSlideIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const handleNextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSlideIdx((prev) => (prev + 1) % gallery.length);
  };

  return (
    <article className="group bg-white rounded-2xl shadow-[0_6px_24px_rgba(26,21,23,0.06)] hover:shadow-[0_14px_34px_rgba(128,0,32,0.11)] transition-all duration-200 hover:-translate-y-0.5 flex flex-col overflow-hidden border border-[#F0EAE1]">
      {/* Product Image Stage with Built-in Multi-Image Slider */}
      <div className="relative w-full aspect-[4/3] bg-[#F5F1EB] overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenDetails(product)}
          className="w-full h-full cursor-pointer focus:outline-none text-start block"
        >
          <ProductArtwork
            src={activeImage}
            alt={name}
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        {computedDiscount > 0 && (
          <span
            className={`absolute top-2 sm:top-3 pointer-events-none ${
              isAr ? 'right-2 sm:right-3' : 'left-2 sm:left-3'
            } px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg bg-[#800020] text-[#D4AF37] text-[10px] sm:text-xs font-bold shadow-sm tabular-nums`}
          >
            {isAr ? `${t.discountPrefix} ${computedDiscount}%` : `-${computedDiscount}%`}
          </span>
        )}

        {product.fastDelivery && (
          <span
            className={`absolute top-2 sm:top-3 pointer-events-none ${
              isAr ? 'left-2 sm:left-3' : 'right-2 sm:right-3'
            } inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg bg-white/95 text-[#1A1517] text-[10px] sm:text-[11px] font-semibold shadow-sm border border-[#D4AF37]/40`}
          >
            <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#D4AF37] fill-[#D4AF37]" />
            <span className="hidden sm:inline">{t.fastDelivery}</span>
          </span>
        )}

        {gallery.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevSlide}
              aria-label={t.prevImage}
              className={`absolute top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/85 hover:bg-white text-[#800020] shadow flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer ${
                isAr ? 'right-1.5 sm:right-2' : 'left-1.5 sm:left-2'
              }`}
            >
              {isAr ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={handleNextSlide}
              aria-label={t.nextImage}
              className={`absolute top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/85 hover:bg-white text-[#800020] shadow flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer ${
                isAr ? 'left-1.5 sm:left-2' : 'right-1.5 sm:right-2'
              }`}
            >
              {isAr ? (
                <ChevronLeft className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>

            <div className="absolute bottom-2 inset-x-0 flex items-center justify-center gap-1 pointer-events-auto">
              {gallery.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSlideIdx(idx);
                  }}
                  aria-label={`${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx % gallery.length
                      ? 'w-4 bg-[#800020]'
                      : 'w-1.5 bg-white/80 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Card Body */}
      <div className="p-3 sm:p-4 lg:p-5 flex-1 flex flex-col justify-between gap-2.5 sm:gap-3">
        <div
          onClick={() => onOpenDetails(product)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenDetails(product);
            }
          }}
          className="cursor-pointer space-y-1.5 sm:space-y-2 focus:outline-none"
        >
          <h3 className="font-display font-bold text-xs sm:text-base lg:text-[17px] text-[#1A1517] group-hover:text-[#800020] transition-colors leading-snug line-clamp-2 sm:line-clamp-1">
            {name}
          </h3>

          <p className="text-[11px] sm:text-[13px] text-[#5B4F53] leading-relaxed line-clamp-2 min-h-[2rem] sm:min-h-[2.5rem]">
            {description}
          </p>

          <div className="flex items-center justify-between gap-1.5 pt-0.5 text-[11px] sm:text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-[#1A1517] tabular-nums shrink-0">
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
              <span>{product.rating.toFixed(1)}</span>
            </span>
            <span className="text-[#800020] font-medium truncate">{stockNote}</span>
          </div>
        </div>

        {/* Price + Actions */}
        <div className="pt-2.5 sm:pt-3 border-t border-[#F4EFE8] space-y-2.5 sm:space-y-3">
          <div className="flex items-baseline gap-1.5 sm:gap-2.5 flex-wrap">
            <span className="font-display font-extrabold text-sm sm:text-lg lg:text-xl text-[#800020] tabular-nums">
              {formatIQD(product.price, lang)}
            </span>
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-[11px] sm:text-xs lg:text-sm text-[#8F8387] line-through tabular-nums">
                {formatIQD(product.oldPrice, lang)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => onQuickOrder(product)}
              className="flex-1 h-9 sm:h-11 px-2 sm:px-4 rounded-xl bg-[#800020] hover:bg-[#5E0017] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer shadow-sm whitespace-nowrap"
            >
              {t.orderNow}
            </button>

            <button
              type="button"
              onClick={handleAdd}
              title={t.addToCart}
              aria-label={t.addToCart}
              className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                justAdded
                  ? 'bg-[#D4AF37] border-[#D4AF37] text-[#1A1517]'
                  : 'bg-[#FAF8F5] hover:bg-[#F1ECE4] border-[#E4DDD3] text-[#800020]'
              }`}
            >
              {justAdded ? (
                <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              ) : (
                <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onShare(product)}
              title={t.shareProduct}
              aria-label={t.shareProduct}
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#FAF8F5] hover:bg-[#F1ECE4] border border-[#E4DDD3] text-[#4A3E42] hover:text-[#800020] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
