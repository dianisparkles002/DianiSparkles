import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus } from 'lucide-react';
import { MenuItem } from '../types';
import { ACCOMPANIMENT_OPTIONS } from '../data/menuData';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/translations';
import { formatKES } from '../lib/utils';
import { getMenuItemImage } from '../lib/images';
import { CoastalImage } from './CoastalImage';

interface MenuItemModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export const MenuItemModal: React.FC<MenuItemModalProps> = ({ item, onClose }) => {
  const { lang, addToBasket, setBasketOpen } = useApp();
  const t = getCopy(lang);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [accompaniment, setAccompaniment] = useState(ACCOMPANIMENT_OPTIONS[0].name);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setAccompaniment(ACCOMPANIMENT_OPTIONS[0].name);
  }, [item?.id]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040E2E]/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={item.name}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 28, stiffness: 360 }}
            className="w-full max-w-lg glass-card rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const variant = item.variants?.[selectedVariantIdx];
              const activePrice = variant ? variant.price : item.price;
              const selectedAcc =
                ACCOMPANIMENT_OPTIONS.find((a) => a.name === accompaniment) ??
                ACCOMPANIMENT_OPTIONS[0];
              const accPrice = item.chooseAccompaniment ? selectedAcc.price : 0;
              const totalUnitPrice = activePrice + accPrice;
              const accDisplayLabel =
                selectedAcc.price > 0
                  ? `${selectedAcc.name} (+${formatKES(selectedAcc.price)})`
                  : t.menu.noAccompaniment;
              const imgUrl = getMenuItemImage(item.category, item.image);

              const handleAdd = () => {
                addToBasket({
                  key: `${item.id}:${variant?.label || 'std'}:${
                    item.chooseAccompaniment ? selectedAcc.name : ''
                  }`,
                  id: item.id,
                  name: item.name,
                  variantLabel: variant?.label,
                  accompaniment: item.chooseAccompaniment ? accDisplayLabel : undefined,
                  price: totalUnitPrice,
                  image: imgUrl,
                });
                onClose();
                setBasketOpen(true);
              };

              return (
                <>
                  <div className="relative">
                    <CoastalImage
                      src={imgUrl}
                      alt={item.name}
                      eager
                      className="w-full h-56 object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040E2E]/50 to-transparent" />
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label={t.actions.close}
                      className="absolute top-3 right-3 p-2 rounded-full bg-white/95 text-[#06184B] hover:bg-[#F7C948] transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-6 overflow-y-auto space-y-5">
                    <div>
                      <p className="text-xs font-semibold text-[#8A5E00]">{item.category}</p>
                      <div className="mt-1 flex items-baseline justify-between gap-4">
                        <h2 className="font-display text-2xl font-semibold text-[#06184B]">
                          {item.name}
                        </h2>
                        <span className="text-lg font-semibold text-[#06184B] tabular-nums shrink-0">
                          {formatKES(totalUnitPrice)}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-[#4D5975]">
                        {[
                          item.chefsSpecial ? "Chef's special" : null,
                          item.available ? 'Available' : 'Unavailable',
                          ...item.tags.map((tg) => t.menu.filters[tg]),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>

                    {(item.description || item.notes) && (
                      <div className="border-t border-[#DCE1EC] pt-4">
                        <h3 className="text-xs font-semibold text-[#06184B] mb-1.5">
                          {t.menu.ingredientsNotes}
                        </h3>
                        <p className="text-sm text-[#4D5975] leading-relaxed">
                          {item.description || item.notes}
                        </p>
                        {item.description && item.notes && (
                          <p className="text-xs text-[#4D5975] mt-1.5">{item.notes}</p>
                        )}
                      </div>
                    )}

                    {item.variants && item.variants.length > 0 && (
                      <div className="border-t border-[#DCE1EC] pt-4">
                        <h3 className="text-xs font-semibold text-[#06184B] mb-2">
                          {t.menu.sizePrice}
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                          {item.variants.map((v, idx) => (
                            <button
                              key={v.label}
                              type="button"
                              onClick={() => setSelectedVariantIdx(idx)}
                              className={`px-3 py-2.5 rounded-lg border text-left text-xs cursor-pointer transition-all ${
                                selectedVariantIdx === idx
                                  ? 'border-[#06184B] bg-[#06184B] text-[#F7C948] font-semibold'
                                  : 'border-[#DCE1EC] bg-[#F8F9FC] text-[#0C1733] hover:bg-[#EEF2F9]'
                              }`}
                            >
                              <span className="block">{v.label}</span>
                              <span className="tabular-nums font-semibold">
                                {formatKES(v.price)}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.chooseAccompaniment && (
                      <div className="border-t border-[#DCE1EC] pt-4">
                        <label
                          htmlFor="modal-accompaniment"
                          className="block text-xs font-semibold text-[#06184B] mb-2"
                        >
                          {t.menu.chooseAccompaniment}
                        </label>
                        <select
                          id="modal-accompaniment"
                          value={accompaniment}
                          onChange={(e) => setAccompaniment(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-lg focus:border-[#06184B] focus:outline-none"
                        >
                          {ACCOMPANIMENT_OPTIONS.map((opt) => (
                            <option key={opt.name} value={opt.name}>
                              {opt.price === 0
                                ? t.menu.noAccompaniment
                                : `${opt.name} (+${formatKES(opt.price)})`}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="px-6 py-4 border-t border-[#DCE1EC] bg-[#F8F9FC] space-y-2">
                    {accPrice > 0 && (
                      <div className="flex items-center justify-between text-xs text-[#4D5975] tabular-nums">
                        <span>
                          {item.name} ({formatKES(activePrice)}) + {selectedAcc.name} (
                          {formatKES(accPrice)})
                        </span>
                        <span className="font-semibold text-[#06184B]">
                          {formatKES(totalUnitPrice)}
                        </span>
                      </div>
                    )}
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      disabled={!item.available}
                      onClick={handleAdd}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#06184B] hover:bg-[#0B256B] disabled:opacity-50 text-[#F7C948] font-semibold text-sm cursor-pointer transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>
                        {t.actions.addToOrder} · {formatKES(totalUnitPrice)}
                      </span>
                    </motion.button>
                  </div>
                </>
              );
            })()}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
