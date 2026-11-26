import {
  ArrowRight,
  Car,
  Compass,
  Cpu,
  HeartPulse,
  Landmark,
  ShoppingBag,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react';
import { Business, CategoryId } from '../types';
import { CATEGORIES } from '../data/demoData';

interface CategoriesSectionProps {
  businesses: Business[];
  selectedCategory: CategoryId;
  onSelectCategory: (categoryId: CategoryId) => void;
}

const CATEGORY_ICONS: Record<
  Exclude<CategoryId, 'all'>,
  typeof UtensilsCrossed
> = {
  restaurants: UtensilsCrossed,
  shopping: ShoppingBag,
  'home-services': Wrench,
  automotive: Car,
  'financial-services': Landmark,
  technology: Cpu,
  travel: Compass,
  'health-wellness': HeartPulse,
};

export function CategoriesSection({
  businesses,
  selectedCategory,
  onSelectCategory,
}: CategoriesSectionProps) {
  const handlePickCategory = (categoryId: CategoryId) => {
    onSelectCategory(categoryId);
    document
      .getElementById('featured-businesses')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="categories"
      className="py-16 sm:py-22 bg-white border-b border-[#E5E2DA]"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#0D4F3C] mb-2">
              Popular categories
            </p>
            <h2
              className="font-display font-semibold text-[#151B18] tracking-[-0.02em] leading-[1.12]"
              style={{
                fontSize: 'clamp(1.7rem, 2.9vw, 2.4rem)',
                textWrap: 'balance',
              }}
            >
              Explore businesses by what you need
            </h2>
          </div>

          {selectedCategory !== 'all' && (
            <button
              type="button"
              onClick={() => handlePickCategory('all')}
              className="text-sm font-medium text-[#0D4F3C] hover:underline underline-offset-4 self-start sm:self-auto whitespace-nowrap"
            >
              Show all categories
            </button>
          )}
        </div>

        {/* Architectural Hairline-Divided Directory Grid (2x4 on mobile, 4x2 on desktop) */}
        <div className="mt-9 rounded-2xl border border-[#E5E2DA] overflow-hidden bg-[#E5E2DA] grid grid-cols-2 lg:grid-cols-4 gap-px">
          {CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.id];
            const isSelected = selectedCategory === category.id;
            const count = businesses.filter(
              (b) => b.categoryId === category.id
            ).length;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() =>
                  handlePickCategory(isSelected ? 'all' : category.id)
                }
                aria-pressed={isSelected}
                className={`group relative text-left p-5 sm:p-6 transition-colors duration-150 flex flex-col justify-between min-h-[152px] sm:min-h-[168px] focus-visible:z-10 ${
                  isSelected
                    ? 'bg-[#EDF4F1]'
                    : 'bg-white hover:bg-[#FAF9F6]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`w-10 h-10 rounded-xl inline-flex items-center justify-center transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#0D4F3C] text-white'
                        : 'bg-[#F3F1EC] text-[#0D4F3C] group-hover:bg-[#0D4F3C] group-hover:text-white'
                    }`}
                  >
                    <Icon
                      className="w-[18px] h-[18px]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>

                  <span className="text-[11px] sm:text-xs text-[#6C7771] tabular-nums">
                    {count} {count === 1 ? 'listing' : 'listings'}
                  </span>
                </div>

                <div className="mt-6">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-[16px] sm:text-[17px] font-semibold text-[#151B18] group-hover:text-[#0D4F3C] transition-colors tracking-[-0.015em] leading-snug">
                      {category.name}
                    </h3>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 transition-all duration-150 ${
                        isSelected
                          ? 'text-[#0D4F3C] opacity-100 translate-x-0'
                          : 'text-[#0D4F3C] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#57625C] line-clamp-2">
                    {category.description}
                  </p>
                </div>

                {/* Active Bottom Hairline Bar */}
                {isSelected && (
                  <span
                    className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#0D4F3C]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
