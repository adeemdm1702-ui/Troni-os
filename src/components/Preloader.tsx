import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AGENCY_CONTACT } from '../lib/types';
import { LUXE_EASE } from './MotionPrimitives';

export function Preloader() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return !sessionStorage.getItem('troni_intro_shown');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    const duration = prefersReduced ? 180 : 1150;
    const timer = window.setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem('troni_intro_shown', '1');
      } catch {
        // Ignore session storage errors
      }
    }, duration);
    return () => window.clearTimeout(timer);
  }, [visible, prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="troni-preloader"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{
            clipPath: 'inset(0% 0% 100% 0%)',
            transition: { duration: 0.72, ease: LUXE_EASE },
          }}
          className="fixed inset-0 z-[100] bg-[#051226] flex flex-col items-center justify-center overflow-hidden"
          aria-hidden="true"
        >
          {/* Ambient radial glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(18,59,112,0.5)_0%,rgba(5,18,38,1)_68%)]" />

          <div className="relative flex flex-col items-center">
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r="56"
                  fill="none"
                  stroke="#D9AD70"
                  strokeOpacity="0.18"
                  strokeWidth="1.5"
                />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="56"
                  fill="none"
                  stroke="#F58220"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.95, ease: LUXE_EASE }}
                />
              </svg>
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, ease: LUXE_EASE }}
                className="w-20 h-20 rounded-full overflow-hidden border border-[#D9AD70]/50"
              >
                <img
                  src={AGENCY_CONTACT.logoPath}
                  alt="TRONI"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.55, ease: LUXE_EASE }}
              className="mt-6 font-display text-2xl sm:text-3xl tracking-[0.22em] text-white"
            >
              TRONI
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45, duration: 0.5 }}
              className="mt-2 text-xs text-[#D9AD70]/90 tracking-[0.18em]"
            >
              Explore Beyond Borders
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
