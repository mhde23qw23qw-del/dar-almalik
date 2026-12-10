import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpDown, Check } from 'lucide-react';
import {
  CartItem,
  CategoryDefinition,
  CategoryId,
  Language,
  Product,
  SheetSyncState,
  SortOption,
} from './types/store';
import { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS, HERO_SLIDES } from './data/defaultCatalog';
import { normalizeGoogleSheetsCsvUrl, parseProductsFromCsv } from './utils/csvParser';
import { COPY, getCategoryLabel } from './utils/i18n';
import { Header } from './components/Header';
import { HeroSlider } from './components/HeroSlider';
import { CategoryStrip } from './components/CategoryStrip';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { QuickCheckoutModal } from './components/QuickCheckoutModal';
import { CartDrawer } from './components/CartDrawer';
import { AdminSheetModal } from './components/AdminSheetModal';
import { AdminPinModal } from './components/AdminPinModal';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';

const STORAGE_CART_KEY = 'almalik_cart_v1';
const STORAGE_LANG_KEY = 'almalik_lang_v1';
const STORAGE_SHEET_KEY = 'almalik_sheet_csv_v1';
const STORAGE_CUSTOM_PRODUCTS_KEY = 'almalik_custom_products_v2';
const STORAGE_CATEGORIES_KEY = 'almalik_categories_v2';

function sortProductList(list: Product[], sortBy: SortOption): Product[] {
  const copy = [...list];
  if (sortBy === 'price-asc') {
    return copy.sort((a, b) => a.price - b.price);
  }
  if (sortBy === 'price-desc') {
    return copy.sort((a, b) => b.price - a.price);
  }
  // 'popular'
  return copy.sort(
    (a, b) =>
      (b.popularityScore ?? Math.round(b.rating * 20)) -
      (a.popularityScore ?? Math.round(a.rating * 20))
  );
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved === 'en' ? 'en' : 'ar';
  });

  const [categories, setCategories] = useState<CategoryDefinition[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CATEGORIES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage error
    }
    return DEFAULT_CATEGORIES;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CUSTOM_PRODUCTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage error
    }
    return DEFAULT_PRODUCTS;
  });

  const [syncState, setSyncState] = useState<SheetSyncState>(() => {
    const urlParam = new URLSearchParams(window.location.search).get('sheet');
    const savedUrl = urlParam || localStorage.getItem(STORAGE_SHEET_KEY) || '';
    return {
      csvUrl: savedUrl,
      lastSyncedAt: null,
      status: 'idle',
      source: savedUrl ? 'sheets' : 'default',
    };
  });

  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sectionSortMap, setSectionSortMap] = useState<Record<string, SortOption>>({});
  const [filteredSort, setFilteredSort] = useState<SortOption>('popular');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [checkoutItems, setCheckoutItems] = useState<CartItem[] | null>(null);
  const [checkoutSource, setCheckoutSource] = useState<'quick' | 'cart'>('quick');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem(STORAGE_LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(categories));
  }, [categories]);

  const syncFromGoogleSheet = useCallback(async (rawUrl: string) => {
    const csvUrl = normalizeGoogleSheetsCsvUrl(rawUrl);
    if (!csvUrl) return;

    setSyncState((prev) => ({ ...prev, csvUrl, status: 'syncing', errorMessage: undefined }));
    try {
      const response = await fetch(csvUrl, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const csvText = await response.text();
      const parsedProducts = parseProductsFromCsv(csvText);

      // Register any new custom categories discovered in the sheet
      setCategories((prevCats) => {
        const nextCats = [...prevCats];
        for (const prod of parsedProducts) {
          if (!nextCats.some((c) => c.id === prod.category)) {
            nextCats.push({
              id: prod.category,
              nameAr: prod.categoryCustomAr || prod.category,
              nameEn: prod.categoryCustomEn || prod.category,
              iconKey: 'custom',
            });
          }
        }
        return nextCats;
      });

      setProducts(parsedProducts);
      localStorage.setItem(STORAGE_SHEET_KEY, csvUrl);
      localStorage.setItem(STORAGE_CUSTOM_PRODUCTS_KEY, JSON.stringify(parsedProducts));

      setSyncState({
        csvUrl,
        lastSyncedAt: new Date().toLocaleTimeString(),
        status: 'success',
        source: 'sheets',
      });
    } catch {
      setSyncState((prev) => ({
        ...prev,
        csvUrl,
        status: 'error',
        errorMessage:
          'تعذر جلب ملف CSV. تأكد من أن جدول Google Sheets منشور للعامة بصيغة CSV.',
      }));
    }
  }, []);

  useEffect(() => {
    const urlParam = new URLSearchParams(window.location.search).get('sheet');
    const savedUrl = urlParam || localStorage.getItem(STORAGE_SHEET_KEY);
    if (savedUrl) {
      void syncFromGoogleSheet(savedUrl);
    }
  }, [syncFromGoogleSheet]);

  const handleUpdateProducts = (nextProducts: Product[]) => {
    setProducts(nextProducts);
    localStorage.setItem(STORAGE_CUSTOM_PRODUCTS_KEY, JSON.stringify(nextProducts));
    setSyncState((prev) => ({ ...prev, source: 'custom' }));
  };

  const handleAddCategory = (cat: CategoryDefinition) => {
    setCategories((prev) => [...prev, cat]);
  };

  const handleDeleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    if (selectedCategory === id) {
      setSelectedCategory('all');
    }
  };

  const handleResetDefault = () => {
    localStorage.removeItem(STORAGE_SHEET_KEY);
    localStorage.removeItem(STORAGE_CUSTOM_PRODUCTS_KEY);
    localStorage.removeItem(STORAGE_CATEGORIES_KEY);
    setCategories(DEFAULT_CATEGORIES);
    setProducts(DEFAULT_PRODUCTS);
    setSelectedCategory('all');
    setSyncState({
      csvUrl: '',
      lastSyncedAt: null,
      status: 'idle',
      source: 'default',
    });
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { product, quantity }];
    });
    showToast(COPY[lang].addedToCart);
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleShareProduct = async (product: Product) => {
    const isAr = lang === 'ar';
    const title = isAr ? product.nameAr : product.nameEn;
    const text = isAr ? product.descriptionAr : product.descriptionEn;
    const url = `${window.location.origin}${window.location.pathname}#product-${product.id}`;

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(`${title} — ${url}`);
      showToast(COPY[lang].linkCopied);
    } catch {
      showToast(COPY[lang].linkCopied);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    const base = products.filter((p) => {
      const matchesCategory =
        selectedCategory === 'all' ? true : p.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      const haystack = [
        p.nameAr,
        p.nameEn,
        p.descriptionAr,
        p.descriptionEn,
        p.categoryCustomAr ?? '',
        p.categoryCustomEn ?? '',
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });

    return sortProductList(base, filteredSort);
  }, [products, selectedCategory, normalizedQuery, filteredSort]);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const t = COPY[lang];
  const isAr = lang === 'ar';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1A1517]">
      <Header
        lang={lang}
        onToggleLanguage={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAdmin={() => setIsPinModalOpen(true)}
        onLogoClick={() => {
          setSelectedCategory('all');
          setSearchQuery('');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1">
        {/* Hero Slider */}
        {!normalizedQuery && (
          <HeroSlider
            slides={HERO_SLIDES}
            lang={lang}
            onSelectCategory={(cat) => setSelectedCategory(cat)}
          />
        )}

        {/* Circular Category Strip (All + Electronics + Home & Living + any owner-added branches) */}
        <CategoryStrip
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          lang={lang}
        />

        {/* Storefront Catalog */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-6 space-y-12">
          {selectedCategory === 'all' && !normalizedQuery ? (
            categories.map((cat) => {
              const rawItems = products.filter((p) => p.category === cat.id);
              if (rawItems.length === 0) return null;

              const currentSort = sectionSortMap[cat.id] ?? 'popular';
              const sortedItems = sortProductList(rawItems, currentSort);

              return (
                <section key={cat.id} className="space-y-4 sm:space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D5] pb-3">
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#800020]">
                      {isAr ? cat.nameAr : cat.nameEn}
                    </h2>

                    <div className="flex items-center gap-3 sm:gap-4">
                      {/* Sort Selector per Branch */}
                      <label className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#4A3E42]">
                        <ArrowUpDown className="w-3.5 h-3.5 text-[#800020] shrink-0" />
                        <span className="hidden sm:inline font-medium">{t.sortLabel}</span>
                        <select
                          value={currentSort}
                          onChange={(e) =>
                            setSectionSortMap((prev) => ({
                              ...prev,
                              [cat.id]: e.target.value as SortOption,
                            }))
                          }
                          aria-label={t.sortLabel}
                          className="h-9 px-2.5 rounded-lg border border-[#DFD7CC] bg-white text-xs sm:text-sm font-semibold text-[#1A1517] focus:border-[#800020] outline-none cursor-pointer"
                        >
                          <option value="popular">{t.sortPopular}</option>
                          <option value="price-asc">{t.sortPriceAsc}</option>
                          <option value="price-desc">{t.sortPriceDesc}</option>
                        </select>
                      </label>

                      <button
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#800020] hover:text-[#5E0017] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{t.viewAll}</span>
                        {isAr ? (
                          <ArrowLeft className="w-4 h-4" />
                        ) : (
                          <ArrowRight className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* 2-Column Grid on Mobile -> 3/4 Columns on Tablet/Desktop */}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
                    {sortedItems.slice(0, 4).map((product) => (
                      <ProductCard
                        key={`${cat.id}-${product.id}`}
                        product={product}
                        lang={lang}
                        onOpenDetails={setDetailProduct}
                        onQuickOrder={(p) => {
                          setCheckoutSource('quick');
                          setCheckoutItems([{ product: p, quantity: 1 }]);
                        }}
                        onAddToCart={(p) => handleAddToCart(p, 1)}
                        onShare={handleShareProduct}
                      />
                    ))}
                  </div>
                </section>
              );
            })
          ) : (
            <section className="space-y-4 sm:space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D5] pb-3">
                <h2 className="font-display text-lg sm:text-2xl font-extrabold text-[#800020]">
                  {normalizedQuery
                    ? isAr
                      ? `نتائج البحث: "${searchQuery}" (${filteredProducts.length})`
                      : `Search Results: "${searchQuery}" (${filteredProducts.length})`
                    : getCategoryLabel(selectedCategory, lang, categories)}
                </h2>

                <div className="flex items-center gap-3 sm:gap-4">
                  <label className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#4A3E42]">
                    <ArrowUpDown className="w-3.5 h-3.5 text-[#800020] shrink-0" />
                    <span className="hidden sm:inline font-medium">{t.sortLabel}</span>
                    <select
                      value={filteredSort}
                      onChange={(e) => setFilteredSort(e.target.value as SortOption)}
                      aria-label={t.sortLabel}
                      className="h-9 px-2.5 rounded-lg border border-[#DFD7CC] bg-white text-xs sm:text-sm font-semibold text-[#1A1517] focus:border-[#800020] outline-none cursor-pointer"
                    >
                      <option value="popular">{t.sortPopular}</option>
                      <option value="price-asc">{t.sortPriceAsc}</option>
                      <option value="price-desc">{t.sortPriceDesc}</option>
                    </select>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setSearchQuery('');
                    }}
                    className="text-xs sm:text-sm font-bold text-[#800020] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    {t.backToAll}
                  </button>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center border border-[#EDE6DC] max-w-lg mx-auto my-8 space-y-3">
                  <h3 className="font-display font-bold text-lg text-[#1A1517]">
                    {t.noResultsTitle}
                  </h3>
                  <p className="text-sm text-[#6B5E62]">{t.noResultsSub}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setSearchQuery('');
                    }}
                    className="mt-2 h-10 px-5 rounded-xl bg-[#800020] text-white text-sm font-bold cursor-pointer"
                  >
                    {t.resetSearch}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      lang={lang}
                      onOpenDetails={setDetailProduct}
                      onQuickOrder={(p) => {
                        setCheckoutSource('quick');
                        setCheckoutItems([{ product: p, quantity: 1 }]);
                      }}
                      onAddToCart={(p) => handleAddToCart(p, 1)}
                      onShare={handleShareProduct}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      <Footer
        lang={lang}
        onOpenAdmin={() => setIsPinModalOpen(true)}
        isSheetsActive={syncState.source === 'sheets'}
      />

      <FloatingWhatsApp lang={lang} />

      {/* Product Details Modal with Customer Reviews */}
      <ProductDetailModal
        product={detailProduct}
        categories={categories}
        lang={lang}
        onClose={() => setDetailProduct(null)}
        onQuickOrder={(product, quantity) => {
          setCheckoutSource('quick');
          setCheckoutItems([{ product, quantity }]);
        }}
        onAddToCart={handleAddToCart}
        onShare={handleShareProduct}
      />

      {/* Cart Slide-Over Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        lang={lang}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCheckoutCart={() => {
          setIsCartOpen(false);
          setCheckoutSource('cart');
          setCheckoutItems(cart);
        }}
      />

      {/* One-Click WhatsApp COD Checkout Modal */}
      <QuickCheckoutModal
        items={checkoutItems}
        categories={categories}
        lang={lang}
        onClose={() => setCheckoutItems(null)}
        onOrderCompleted={() => {
          if (checkoutSource === 'cart') {
            setCart([]);
          }
        }}
      />

      {/* Passcode Protection Modal (PIN: 1234) */}
      <AdminPinModal
        isOpen={isPinModalOpen}
        lang={lang}
        onClose={() => setIsPinModalOpen(false)}
        onSuccess={() => {
          setIsPinModalOpen(false);
          setIsAdminOpen(true);
        }}
      />

      {/* Owner Google Sheets, Products & Branches Admin Modal */}
      <AdminSheetModal
        isOpen={isAdminOpen}
        lang={lang}
        products={products}
        categories={categories}
        syncState={syncState}
        onClose={() => setIsAdminOpen(false)}
        onSyncSheet={syncFromGoogleSheet}
        onUpdateProducts={handleUpdateProducts}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
        onResetDefault={handleResetDefault}
      />

      {/* Subtle Action Toast */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#1A1517] text-white text-xs sm:text-sm font-semibold shadow-xl inline-flex items-center gap-2 border border-[#D4AF37]/40">
          <Check className="w-4 h-4 text-[#D4AF37]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
