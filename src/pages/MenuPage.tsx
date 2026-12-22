import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChefHat, Phone, Plus, Search, Sparkles } from 'lucide-react';
import { DietaryTag, MenuItem } from '../types';
import { MENU_CATEGORIES } from '../data/menuData';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/translations';
import { formatKES, updatePageSEO } from '../lib/utils';
import { getMenuItemImage } from '../lib/images';
import { CoastalImage } from '../components/CoastalImage';
import { MenuItemModal } from '../components/MenuItemModal';
import { getCategoryIcon } from '../components/SocialIcons';

const FILTER_OPTIONS: ('all' | DietaryTag)[] = [
  'all',
  'vegetarian',
  'vegan',
  'halal',
  'gluten-free',
  'spicy',
  'alcohol',
];

export const MenuPage: React.FC = () => {
  const { lang, navigate, settings, menuItems, addToBasket, setBasketOpen } =
    useApp();
  const t = getCopy(lang);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | DietaryTag>('all');
  const [activeCat, setActiveCat] = useState<string>(MENU_CATEGORIES[0]);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    updatePageSEO({
      title: `Menu – ${settings.businessName} Diani Beach`,
      description:
        'Browse 27 categories of fresh Indian Ocean seafood, Swahili dishes, nyama choma, pizzas, coffees, cocktails, beers and wines in KES.',
    });
  }, [settings.businessName]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (activeFilter !== 'all' && !item.tags.includes(activeFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q)
      );
    });
  }, [menuItems, search, activeFilter]);

  const grouped = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const cat of MENU_CATEGORIES) {
      const items = filtered.filter((i) => i.category === cat);
      if (items.length > 0) map.set(cat, items);
    }
    for (const item of filtered) {
      if (!map.has(item.category)) {
        map.set(item.category, [item]);
      }
    }
    return Array.from(map.entries());
  }, [filtered]);

  const scrollToCat = (cat: string) => {
    setActiveCat(cat);
    const id = `cat-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#DCE1EC]"
      >
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A5E00] mb-2">
            <ChefHat className="w-4 h-4 text-[#D49400]" />
            <span>{lang === 'en' ? '27 Categories · Fresh to Order' : 'Makundi 27 · Hupikwa Kwa Oda'}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#06184B]">
            {t.menu.title}
          </h1>
          <p className="mt-3 text-base text-[#4D5975]">{t.menu.intro}</p>
        </div>
        <a
          href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#06184B] hover:bg-[#0B256B] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors shadow-sm"
        >
          <Phone className="w-4 h-4 text-[#F7C948]" />
          <span>{t.actions.callToOrder}</span>
        </a>
      </motion.div>

      {/* Search + Dietary Filters */}
      <div className="py-6 space-y-4">
        <div className="relative max-w-xl">
          <Search className="w-4 h-4 text-[#4D5975] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.menu.searchPlaceholder}
            aria-label={t.menu.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DCE1EC] rounded-lg text-[#0C1733] focus:border-[#06184B] focus:ring-2 focus:ring-[#D49400]/25 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Dietary filters">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setActiveFilter(f)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                activeFilter === f
                  ? 'bg-[#06184B] text-white shadow-sm'
                  : 'bg-white border border-[#DCE1EC] text-[#06184B] hover:bg-[#EEF2F9]'
              }`}
            >
              {t.menu.filters[f]}
            </button>
          ))}
        </div>
      </div>

      {/* Sticky 27-category jump links with icons */}
      <div className="sticky sticky-below-nav z-30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-[#F8F9FC]/95 backdrop-blur-md border-y border-[#DCE1EC] mb-10">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {MENU_CATEGORIES.map((cat) => {
            const active = activeCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => scrollToCat(cat)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#06184B] text-white'
                    : 'text-[#4D5975] hover:text-[#06184B] hover:bg-[#EEF2F9]'
                }`}
              >
                <span className={active ? 'text-[#F7C948]' : 'text-[#D49400]'}>
                  {getCategoryIcon(cat)}
                </span>
                <span>{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Sections */}
      {grouped.length === 0 ? (
        <div className="bg-white border border-[#DCE1EC] rounded-2xl p-12 text-center space-y-4">
          <p className="text-sm text-[#4D5975]">{t.menu.empty}</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setActiveFilter('all');
            }}
            className="px-5 py-2.5 rounded-lg bg-[#06184B] text-white text-sm font-semibold cursor-pointer hover:bg-[#0B256B]"
          >
            {t.actions.showAllItems}
          </button>
        </div>
      ) : (
        <div className="space-y-14">
          {grouped.map(([category, items]) => (
            <section
              key={category}
              id={`cat-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
              className="cat-section"
            >
              <div className="flex items-center justify-between border-b border-[#DCE1EC] pb-3 mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#EEF2F9] text-[#06184B] flex items-center justify-center shrink-0">
                    {getCategoryIcon(category)}
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#06184B]">
                    {category}
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#4D5975] tabular-nums">
                  {items.length} {items.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((item) => {
                  const photo = getMenuItemImage(item.category, item.image);
                  return (
                    <motion.article
                      key={item.id}
                      whileHover={{ y: -3 }}
                      transition={{ duration: 0.2 }}
                      className="glass-card rounded-xl p-3.5 flex flex-col justify-between gap-3 hover:border-[#D49400]/60 hover:shadow-lg transition-all group"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className="text-left flex gap-3.5 cursor-pointer"
                      >
                        <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-[#EEF2F9]">
                          <CoastalImage
                            src={photo}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-sm sm:text-base text-[#06184B] leading-snug group-hover:text-[#0B256B]">
                            {item.name}
                          </h3>
                          {item.description && (
                            <p className="mt-1 text-xs text-[#4D5975] line-clamp-2">
                              {item.description}
                            </p>
                          )}
                          <p className="mt-1.5 text-[11px] font-medium text-[#8A5E00]">
                            {[
                              item.chefsSpecial ? "Chef's special" : null,
                              item.chooseAccompaniment ? t.menu.chooseAccompaniment : null,
                              ...item.tags.map((tg) => t.menu.filters[tg]),
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#F0F2F7]">
                        <div>
                          <span className="text-sm font-bold text-[#06184B] tabular-nums">
                            {item.variants && item.variants.length > 0
                              ? `${t.rooms.from} ${formatKES(
                                  Math.min(...item.variants.map((v) => v.price)),
                                )}`
                              : formatKES(item.price)}
                          </span>
                          {item.variants && item.variants.length > 1 && (
                            <span className="block text-[11px] text-[#4D5975]">
                              {item.variants.map((v) => v.label).join(' / ')}
                            </span>
                          )}
                        </div>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => {
                            if (item.chooseAccompaniment || item.variants?.length) {
                              setSelectedItem(item);
                            } else {
                              addToBasket({
                                key: `${item.id}:std`,
                                id: item.id,
                                name: item.name,
                                price: item.price,
                                image: photo,
                              });
                              setBasketOpen(true);
                            }
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EEF2F9] hover:bg-[#06184B] text-[#06184B] hover:text-white text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t.actions.addToOrder}</span>
                        </motion.button>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Catering Cross-Link */}
      <div className="mt-16 p-6 sm:p-8 rounded-2xl bg-royal-navy text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative overflow-hidden">
        <div className="gold-rule absolute top-0 inset-x-0" />
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-[#F7C948] shrink-0 mt-0.5" />
          <p className="text-sm sm:text-base font-medium text-white/95">
            {t.menu.cateringCrossLink}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/catering')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F7C948] hover:bg-[#D49400] text-[#040E2E] text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          <span>{t.actions.exploreCatering}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <MenuItemModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
};
