import { X, Plus, Minus, Trash2, ShoppingBag, MessageCircle } from 'lucide-react';
import { CartItem, Language } from '../types/store';
import { formatIQD } from '../utils/formatters';
import { COPY } from '../utils/i18n';
import { ProductArtwork } from './ProductArtwork';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  lang: Language;
  onClose: () => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckoutCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  lang,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckoutCart,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const t = COPY[lang];
  const isAr = lang === 'ar';
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        className={`w-full max-w-md bg-white h-full shadow-2xl flex flex-col ${
          isAr ? 'mr-auto' : 'ml-auto'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#800020] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
            <h2 className="font-display font-bold text-lg">{t.cartTitle}</h2>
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

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAF8F5]">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 px-4">
              <div className="w-16 h-16 rounded-full bg-[#800020]/10 text-[#800020] flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 stroke-[1.5]" />
              </div>
              <p className="font-display font-bold text-lg text-[#1A1517] mb-1.5">
                {t.cartEmpty}
              </p>
              <p className="text-sm text-[#6B5E62] max-w-xs">{t.cartEmptySub}</p>
            </div>
          ) : (
            items.map(({ product, quantity }) => {
              const name = isAr ? product.nameAr : product.nameEn;
              return (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl p-3.5 shadow-sm border border-[#EDE6DC] flex gap-3.5 items-center"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F5F1EB] shrink-0">
                    <ProductArtwork src={product.image} alt={name} />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <h3 className="font-bold text-sm text-[#1A1517] truncate">{name}</h3>
                    <p className="font-display font-extrabold text-sm text-[#800020] tabular-nums">
                      {formatIQD(product.price * quantity, lang)}
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <div className="inline-flex items-center rounded-lg border border-[#E2DAD0] bg-[#FAF8F5]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, -1)}
                          className="w-7 h-7 flex items-center justify-center text-[#1A1517] hover:text-[#800020] cursor-pointer"
                          aria-label="Decrease"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, 1)}
                          className="w-7 h-7 flex items-center justify-center text-[#1A1517] hover:text-[#800020] cursor-pointer"
                          aria-label="Increase"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label="Remove item"
                        className="p-1.5 rounded-lg text-[#8F8387] hover:text-[#800020] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Checkout Action */}
        {items.length > 0 && (
          <div className="p-5 bg-white border-t border-[#EAE3D9] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5B4F53] font-medium">{t.subtotal}</span>
              <span className="font-display font-extrabold text-lg text-[#800020] tabular-nums">
                {formatIQD(subtotal, lang)}
              </span>
            </div>
            <button
              type="button"
              onClick={onCheckoutCart}
              className="w-full h-12 rounded-xl bg-[#800020] hover:bg-[#5E0017] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md"
            >
              <MessageCircle className="w-4 h-4 text-[#D4AF37]" />
              <span>{t.checkoutCart}</span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
