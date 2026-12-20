import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { LOGO_DIANI } from '../lib/images';

interface PWAInstallButtonProps {
  variant?: 'header' | 'drawer' | 'footer';
  overHero?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  overHero = false,
}) => {
  const { lang } = useApp();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  // In header, only surface when native prompt or iOS flow is ready to keep nav clean
  if (variant === 'header' && !isInstallable && !isIOS) {
    return null;
  }

  const label = lang === 'en' ? 'Install App' : 'Pakua App';

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const buttonClass =
    variant === 'header'
      ? `inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
          overHero
            ? 'border-[#F7C948]/60 bg-[#06184B]/55 text-[#F7C948] hover:bg-[#06184B]/80 backdrop-blur-md'
            : 'border-[#D49400]/50 bg-[#F8F9FC] dark:bg-[#0E2052] text-[#06184B] dark:text-[#F7C948] hover:border-[#D49400]'
        }`
      : variant === 'drawer'
      ? 'inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#D49400]/50 bg-[#06184B]/5 dark:bg-[#F7C948]/10 text-[#06184B] dark:text-[#F7C948] cursor-pointer transition-colors'
      : 'inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#F7C948]/45 bg-white/10 hover:bg-[#F7C948] text-[#F7C948] hover:text-[#040E2E] text-xs font-semibold cursor-pointer transition-colors';

  const modal = (
    <AnimatePresence>
      {showGuide && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShowGuide(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#040E2E]/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-[#F7C948]/40 bg-white dark:bg-[#081A4B] p-6 shadow-2xl text-[#0C1733] dark:text-white"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={LOGO_DIANI}
                  alt="Diani Sparkles"
                  className="w-11 h-11 rounded-full bg-white p-0.5 ring-2 ring-[#F7C948]/70 object-contain shrink-0"
                />
                <div>
                  <h3
                    id="pwa-install-title"
                    className="font-display text-lg font-semibold leading-tight text-[#06184B] dark:text-white"
                  >
                    {lang === 'en' ? 'Install Diani Sparkles' : 'Pakua Diani Sparkles'}
                  </h3>
                  <p className="text-xs text-[#4D5975] dark:text-[#CBD3E6]">
                    {lang === 'en'
                      ? 'Add to your home screen for quick access'
                      : 'Ongeza kwenye skrini yako ya mwanzo'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={lang === 'en' ? 'Close' : 'Funga'}
                className="p-1 rounded-lg text-[#4D5975] dark:text-[#CBD3E6] hover:bg-[#EEF2F9] dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-5 space-y-3 text-sm text-[#0C1733] dark:text-[#E8ECF5]">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 w-6 h-6 rounded-full bg-[#06184B] dark:bg-[#F7C948] text-[#F7C948] dark:text-[#040E2E] text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="leading-relaxed">
                    {lang === 'en' ? (
                      <>
                        Tap the <Share className="inline w-4 h-4 text-[#D49400] mx-0.5 -mt-0.5" />{' '}
                        <strong>Share</strong> button in your Safari toolbar.
                      </>
                    ) : (
                      <>
                        Bonyeza kitufe cha{' '}
                        <Share className="inline w-4 h-4 text-[#D49400] mx-0.5 -mt-0.5" />{' '}
                        <strong>Share</strong> chini ya Safari.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 w-6 h-6 rounded-full bg-[#06184B] dark:bg-[#F7C948] text-[#F7C948] dark:text-[#040E2E] text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span className="leading-relaxed">
                    {lang === 'en' ? (
                      <>
                        Scroll down and tap{' '}
                        <PlusSquare className="inline w-4 h-4 text-[#D49400] mx-0.5 -mt-0.5" />{' '}
                        <strong>Add to Home Screen</strong>.
                      </>
                    ) : (
                      <>
                        Shuka chini kisha bonyeza{' '}
                        <PlusSquare className="inline w-4 h-4 text-[#D49400] mx-0.5 -mt-0.5" />{' '}
                        <strong>Add to Home Screen</strong>.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 w-6 h-6 rounded-full bg-[#06184B] dark:bg-[#F7C948] text-[#F7C948] dark:text-[#040E2E] text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span className="leading-relaxed">
                    {lang === 'en' ? (
                      <>
                        Tap <strong>Add</strong> in the top right to finish.
                      </>
                    ) : (
                      <>
                        Bonyeza <strong>Add</strong> juu kulia kumaliza.
                      </>
                    )}
                  </span>
                </li>
              </ol>
            ) : (
              <div className="mt-5 space-y-3 text-sm text-[#0C1733] dark:text-[#E8ECF5]">
                <p className="flex items-start gap-2.5 leading-relaxed">
                  <Smartphone className="w-4 h-4 text-[#D49400] shrink-0 mt-1" />
                  <span>
                    {lang === 'en'
                      ? 'Open this site in Chrome, Edge, or Safari on your phone or computer to install it as an app.'
                      : 'Fungua tovuti hii kwenye Chrome, Edge, au Safari kwenye simu au kompyuta yako ili kuipakua kama app.'}
                  </span>
                </p>
                <p className="flex items-start gap-2.5 leading-relaxed">
                  <MoreVertical className="w-4 h-4 text-[#D49400] shrink-0 mt-1" />
                  <span>
                    {lang === 'en' ? (
                      <>
                        In Chrome / Edge, open the browser menu and select{' '}
                        <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                      </>
                    ) : (
                      <>
                        Kwenye Chrome / Edge, fungua menyu ya kivinjari kisha chagua{' '}
                        <strong>Install app</strong> au <strong>Add to Home screen</strong>.
                      </>
                    )}
                  </span>
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full py-2.5 rounded-xl bg-[#06184B] dark:bg-[#F7C948] text-[#F7C948] dark:text-[#040E2E] text-sm font-semibold hover:bg-[#0B256B] dark:hover:bg-[#E5B42F] cursor-pointer transition-colors"
            >
              {lang === 'en' ? 'Got it' : 'Sawa'}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        title={label}
        className={buttonClass}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className={variant === 'header' ? 'hidden sm:inline' : ''}>
          {label}
        </span>
      </button>
      {typeof document !== 'undefined' ? createPortal(modal, document.body) : null}
    </>
  );
};
