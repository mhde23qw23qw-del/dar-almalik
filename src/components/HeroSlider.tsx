import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowLeft, ArrowRight } from 'lucide-react';
import { CategoryId, HeroSlide, Language } from '../types/store';

interface HeroSliderProps {
  slides: HeroSlide[];
  lang: Language;
  onSelectCategory: (category: CategoryId) => void;
}

export function HeroSlider({ slides, lang, onSelectCategory }: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const current = slides[activeIndex] ?? slides[0];
  const isRtl = lang === 'ar';

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-3">
      <div className="relative rounded-3xl overflow-hidden bg-[#24060D] shadow-xl min-h-[260px] sm:min-h-[340px] lg:min-h-[390px] flex items-end">
        {/* Background photography */}
        <img
          src={current.image}
          alt={isRtl ? current.titleAr : current.titleEn}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
        />

        {/* Measured directional contrast scrim */}
        <div
          className={`absolute inset-0 ${
            isRtl
              ? 'bg-gradient-to-l from-[#1A0409]/92 via-[#1A0409]/65 to-transparent'
              : 'bg-gradient-to-r from-[#1A0409]/92 via-[#1A0409]/65 to-transparent'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A0409]/85 via-transparent to-transparent" />

        {/* Editorial Content */}
        <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12 flex flex-col justify-end">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-semibold text-[#D4AF37] mb-2.5 tracking-wide">
              {isRtl ? current.badgeAr : current.badgeEn}
            </p>
            <h1 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-white leading-tight [text-wrap:balance] mb-3">
              {isRtl ? current.titleAr : current.titleEn}
            </h1>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed mb-6 line-clamp-2 sm:line-clamp-none">
              {isRtl ? current.subtitleAr : current.subtitleEn}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectCategory(current.targetCategory)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#e1be49] text-[#1A1517] font-bold text-sm transition-transform active:scale-[0.98] cursor-pointer shadow-lg"
              >
                <span>{isRtl ? current.ctaAr : current.ctaEn}</span>
                {isRtl ? (
                  <ArrowLeft className="w-4 h-4" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Controls */}
        <div
          className={`absolute bottom-5 z-10 flex items-center gap-2 ${
            isRtl ? 'left-5 sm:left-8' : 'right-5 sm:right-8'
          }`}
        >
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous slide"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            {isRtl ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-1.5 px-2">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex ? 'w-6 bg-[#D4AF37]' : 'w-2 bg-white/45 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next slide"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            {isRtl ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </section>
  );
}
