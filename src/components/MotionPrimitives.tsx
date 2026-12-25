import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  animate,
} from 'framer-motion';

export const LUXE_EASE = [0.22, 1, 0.36, 1] as const;

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaLabel?: string;
  strength?: number;
}

export function MagneticButton({
  children,
  className = '',
  onClick,
  type = 'button',
  disabled = false,
  ariaLabel,
  strength = 0.22,
}: MagneticButtonProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      className={className}
    >
      {children}
    </motion.button>
  );
}

interface StaggerHeadlineProps {
  text: string;
  className?: string;
  delay?: number;
  as?: 'h1' | 'h2' | 'h3';
}

export function StaggerHeadline({
  text,
  className = '',
  delay = 0.1,
  as = 'h1',
}: StaggerHeadlineProps) {
  const prefersReduced = useReducedMotion();
  const words = text.split(' ').filter(Boolean);
  const Tag = motion[as];

  if (prefersReduced) {
    const Plain = as;
    return <Plain className={className}>{text}</Plain>;
  }

  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: 0.06, delayChildren: delay },
        },
      }}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-top me-[0.26em] pb-[0.06em]"
        >
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: '108%', opacity: 0 },
              visible: {
                y: '0%',
                opacity: 1,
                transition: { duration: 0.72, ease: LUXE_EASE },
              },
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({ children, className = '', delay = 0, y = 24 }: RevealProps) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.68, delay, ease: LUXE_EASE }}
    >
      {children}
    </motion.div>
  );
}

interface ClipRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function ClipReveal({ children, className = '', delay = 0 }: ClipRevealProps) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{ clipPath: 'inset(10% 0% 0% 0%)', opacity: 0.4, scale: 1.03 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.85, delay, ease: LUXE_EASE }}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  duration = 0.9,
  className = '',
}: AnimatedCounterProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    if (!inView) return;
    const controls = animate(0, value, {
      duration,
      ease: LUXE_EASE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, inView, duration, prefersReduced]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {new Intl.NumberFormat('en-US').format(display)}
      {suffix}
    </span>
  );
}

export function FlightRouteCanvas({ className = '' }: { className?: string }) {
  const prefersReduced = useReducedMotion();
  const routes = [
    { d: 'M 210 210 Q 430 60 660 170', code: 'IST', x: 660, y: 170, dur: 5.5 },
    { d: 'M 210 210 Q 560 90 890 250', code: 'DXB', x: 890, y: 250, dur: 6.8 },
    { d: 'M 210 210 Q 330 45 480 95', code: 'CDG', x: 480, y: 95, dur: 4.8 },
    { d: 'M 210 210 Q 260 155 345 190', code: 'TUN', x: 345, y: 190, dur: 3.9 },
    { d: 'M 210 210 Q 720 120 1160 315', code: 'KUL', x: 1160, y: 315, dur: 8.2 },
  ];

  return (
    <svg
      viewBox="0 0 1320 420"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="routeGold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#D9AD70" stopOpacity="0.15" />
          <stop offset="55%" stopColor="#D9AD70" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#F58220" stopOpacity="0.9" />
        </linearGradient>
        <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F58220" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#F58220" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Subtle meridian latitude arcs */}
      <ellipse cx="660" cy="240" rx="580" ry="180" stroke="#D9AD70" strokeOpacity="0.08" strokeDasharray="3 8" />
      <ellipse cx="660" cy="240" rx="410" ry="130" stroke="#FFFFFF" strokeOpacity="0.06" />

      {/* Great-circle routes */}
      {routes.map((r) => (
        <g key={r.code}>
          <motion.path
            d={r.d}
            stroke="url(#routeGold)"
            strokeWidth="1.25"
            strokeDasharray="5 7"
            initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 1.4, ease: LUXE_EASE }}
          />
          {!prefersReduced && (
            <circle r="3" fill="#F58220">
              <animateMotion dur={`${r.dur}s`} repeatCount="indefinite" path={r.d} />
            </circle>
          )}
          <circle cx={r.x} cy={r.y} r="3.5" fill="#D9AD70" />
          <circle cx={r.x} cy={r.y} r="9" fill="none" stroke="#D9AD70" strokeOpacity="0.35" />
          <text
            x={r.x + 14}
            y={r.y + 4}
            fill="#D9AD70"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
            opacity="0.9"
          >
            {r.code}
          </text>
        </g>
      ))}

      {/* Algiers hub */}
      <circle cx="210" cy="210" r="24" fill="url(#hubGlow)" />
      <circle cx="210" cy="210" r="5" fill="#F58220" />
      <circle cx="210" cy="210" r="12" fill="none" stroke="#F58220" strokeOpacity="0.55" />
      <text
        x="160"
        y="242"
        fill="#FFFFFF"
        fontSize="12"
        fontFamily="JetBrains Mono, monospace"
        letterSpacing="1.5"
      >
        ALG · HUB
      </text>
    </svg>
  );
}
