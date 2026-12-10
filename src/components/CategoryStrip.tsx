import { LayoutGrid, Smartphone, Lamp, FolderKanban } from 'lucide-react';
import { CategoryDefinition, CategoryId, Language } from '../types/store';
import { getCategoryLabel } from '../utils/i18n';

interface CategoryStripProps {
  categories: CategoryDefinition[];
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  lang: Language;
}

export function CategoryStrip({
  categories,
  selectedCategory,
  onSelectCategory,
  lang,
}: CategoryStripProps) {
  const renderIcon = (id: string, iconKey?: string) => {
    if (id === 'all') return <LayoutGrid className="w-6 h-6 sm:w-7 sm:h-7 stroke-[1.75]" />;
    if (id === 'electronics' || iconKey === 'electronics') {
      return <Smartphone className="w-6 h-6 sm:w-7 sm:h-7 stroke-[1.75]" />;
    }
    if (id === 'home' || iconKey === 'home') {
      return <Lamp className="w-6 h-6 sm:w-7 sm:h-7 stroke-[1.75]" />;
    }
    return <FolderKanban className="w-6 h-6 sm:w-7 sm:h-7 stroke-[1.75]" />;
  };

  const items: { id: string; label: string; iconKey?: string }[] = [
    { id: 'all', label: getCategoryLabel('all', lang, categories) },
    ...categories.map((cat) => ({
      id: cat.id,
      label: lang === 'ar' ? cat.nameAr : cat.nameEn,
      iconKey: cat.iconKey,
    })),
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
      <div className="flex items-center justify-center gap-6 sm:gap-10 overflow-x-auto no-scrollbar py-2">
        {items.map((item) => {
          const isActive = selectedCategory === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectCategory(item.id)}
              className="group flex flex-col items-center gap-2 shrink-0 cursor-pointer focus:outline-none"
            >
              <span
                className={`w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full flex items-center justify-center transition-all duration-200 border-2 ${
                  isActive
                    ? 'bg-[#800020] text-[#D4AF37] border-[#D4AF37] shadow-md scale-[1.04]'
                    : 'bg-white text-[#800020] border-[#EDE6DC] group-hover:border-[#D4AF37] group-hover:-translate-y-0.5 shadow-sm'
                }`}
              >
                {renderIcon(item.id, item.iconKey)}
              </span>
              <span
                className={`text-xs sm:text-sm whitespace-nowrap transition-colors ${
                  isActive
                    ? 'font-bold text-[#800020]'
                    : 'font-medium text-[#4A3E42] group-hover:text-[#800020]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
