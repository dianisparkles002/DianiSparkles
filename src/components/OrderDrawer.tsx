import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, Phone, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/translations';
import { formatKES, normalizeWhatsAppUrl } from '../lib/utils';
import { LOGO_DIANI } from '../lib/images';
import { WhatsAppIcon } from './SocialIcons';

export const OrderDrawer: React.FC = () => {
  const {
    lang,
    settings,
    basket,
    basketOpen,
    setBasketOpen,
    updateBasketQty,
    removeFromBasket,
    clearBasket,
    basketTotal,
    trackInteraction,
  } = useApp();
  const t = getCopy(lang);
  const [notes, setNotes] = useState('');

  const orderLines = basket.map((item) => {
    const details = [item.variantLabel, item.accompaniment].filter(Boolean).join(', ');
    return `- ${item.quantity}× ${item.name}${details ? ` (${details})` : ''}: ${formatKES(
      item.price * item.quantity,
    )}`;
  });

  const waMessage = [
    lang === 'en'
      ? 'Hello Diani Sparkles, I would like to place an order:'
      : 'Habari Diani Sparkles, ningependa kuweka oda:',
    '',
    ...orderLines,
    '',
    `${t.menu.total}: ${formatKES(basketTotal)}`,
    notes.trim() ? `${t.menu.orderNotes}: ${notes.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <AnimatePresence>
      {basketOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#040E2E]/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={t.menu.yourOrder}
          onClick={() => setBasketOpen(false)}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 360 }}
            className="w-full max-w-md bg-[#F8F9FC]/92 dark:bg-[#06143A]/92 backdrop-blur-2xl h-full flex flex-col shadow-2xl border-l border-white/30"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#06184B] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={LOGO_DIANI}
                  alt="Diani Sparkles"
                  loading="lazy"
                  decoding="async"
                  className="w-9 h-9 rounded-full bg-white p-0.5 object-contain"
                />
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    {t.menu.yourOrder}
                  </h2>
                  <p className="text-[11px] text-[#F7C948]">WhatsApp order basket</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBasketOpen(false)}
                aria-label={t.actions.close}
                className="p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {basket.length === 0 ? (
                <div className="text-center py-16 space-y-3 text-[#4D5975]">
                  <ShoppingBag className="w-10 h-10 mx-auto text-[#D49400]/60" />
                  <p className="text-sm">{t.menu.orderEmpty}</p>
                </div>
              ) : (
                <>
                  <ul className="divide-y divide-[#DCE1EC]">
                    {basket.map((item) => (
                      <motion.li
                        key={item.key}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="py-3.5 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0C1733] leading-snug">
                            {item.name}
                          </p>
                          {(item.variantLabel || item.accompaniment) && (
                            <p className="text-xs text-[#4D5975] mt-0.5">
                              {[item.variantLabel, item.accompaniment]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          )}
                          <p className="text-xs font-semibold text-[#06184B] mt-1 tabular-nums">
                            {formatKES(item.price * item.quantity)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => updateBasketQty(item.key, -1)}
                            className="w-7 h-7 rounded-md border border-[#DCE1EC] bg-white flex items-center justify-center hover:bg-[#EEF2F9] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5 text-[#06184B]" />
                          </button>
                          <span className="w-6 text-center text-sm font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => updateBasketQty(item.key, 1)}
                            className="w-7 h-7 rounded-md border border-[#DCE1EC] bg-white flex items-center justify-center hover:bg-[#EEF2F9] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 text-[#06184B]" />
                          </button>
                          <button
                            type="button"
                            aria-label="Remove item"
                            onClick={() => removeFromBasket(item.key)}
                            className="ml-1 p-1.5 text-[#9B2C2C] hover:bg-[#FEF8E7] rounded-md cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </motion.li>
                    ))}
                  </ul>

                  <div className="pt-2">
                    <label
                      htmlFor="order-notes"
                      className="block text-xs font-semibold text-[#0C1733] mb-1.5"
                    >
                      {t.menu.orderNotes}
                    </label>
                    <textarea
                      id="order-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.menu.orderNotesPlaceholder}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#DCE1EC] rounded-lg focus:border-[#06184B] focus:outline-none"
                    />
                  </div>
                </>
              )}
            </div>

            {basket.length > 0 && (
              <div className="px-5 py-4 border-t border-[#DCE1EC] bg-white space-y-3">
                <div className="flex items-center justify-between text-base font-semibold">
                  <span>{t.menu.total}</span>
                  <span className="text-[#06184B] tabular-nums">{formatKES(basketTotal)}</span>
                </div>
                <a
                  href={normalizeWhatsAppUrl(settings.whatsappDigits, waMessage)}
                  onClick={() => {
                    trackInteraction('ordersSent');
                    trackInteraction('whatsapp');
                  }}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#25D366] hover:bg-[#1FB858] text-white font-semibold text-sm transition-colors shadow-sm"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>{t.actions.sendOrderWhatsApp}</span>
                </a>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
                    onClick={() => trackInteraction('calls')}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-[#DCE1EC] text-xs font-semibold text-[#06184B] hover:bg-[#EEF2F9]"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#D49400]" />
                    <span>{t.actions.callToOrder}</span>
                  </a>
                  <button
                    type="button"
                    onClick={clearBasket}
                    className="py-2 px-3 rounded-lg border border-[#DCE1EC] text-xs font-semibold text-[#9B2C2C] hover:bg-[#FEF8E7] cursor-pointer"
                  >
                    {t.actions.clearBasket}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
