 /**
 * HomeHeroMobileSlider — phones ONLY (≤768px) Round 3
 *
 * AUTOPLAY CAROUSEL with 4-point sparkle visuals, floating particles,
 * segmented progress bars, swipe/keyboard/controls navigation.
 *
 * HEIGHT: exactly 100svh (dvh/vh fallback chain).
 *
 * LAYOUT (top → bottom, all in one flex-col):
 *   [1] Navbar clearance padding (safe-area aware)
 *   [2] Sparkle visual (~clamp(150px, 30svh, 240px))
 *   [3] Keyword (WEB/ERP...) — emerald gradient, bold
 *   [4] Title (service name) — white, 28-34px
 *   [5] Description — 2-3 lines
 *   [6] CTA button — full-width pill
 *   [7] Progress bars + prev/next controls
 *
 * SPARKLE VISUAL:
 *   - SOLID 4-point star with concave curves (like "✦" / Gemini sparkle)
 *   - NO inner circle, NO thin lines
 *   - Gradient fill: dark = near-white → light-silver-mint, light = deep emerald
 *   - Radial glow around it (CSS radial-gradient, ~35% emerald dark, ~20% light)
 *   - Gentle pulse + 20deg rotate between slides (600ms)
 *   - Same sparkle for all slides OR unique per service (keeping sparkle language)
 *
 * AUTOPLAY:
 *   - Advances every 4.5s
 *   - Crossfade + translateY(12px → 0) keyword/title/desc, 60ms stagger, 500ms ease-out
 *   - Sparkle pulse + rotate 20deg (600ms)
 *   - Progress bar fills via scaleX over 4.5s
 *   - Loop forever
 *   - PAUSE: touch/hold, focus, hidden tab, off-screen (IntersectionObserver),
 *     reduced-motion, calm, saveData
 *   - Swipe/prev/next/keyboard still work when paused
 *
 * FLOATING PARTICLES (cheap GPU-only):
 *   - 14-18 small dots (2-5px, emerald/white 20-60% opacity)
 *   - Absolutely-positioned spans OR single inline SVG group
 *   - pointer-events:none layer behind content
 *   - CSS keyframes with transform: translate3d only (no top/left, no filter, no box-shadow, no blur)
 *   - Different durations 14-30s, different delays, alternate infinite ease-in-out
 *   - 3 depth layers (far = smaller/slower/dimmer, near = bigger/faster/brighter) for parallax WITHOUT scroll/pointer JS
 *   - Some dots twinkle via opacity only (4-7s)
 *   - will-change: transform only on layer containers (not per dot)
 *   - Pause when off-screen or tab hidden
 *   - Disabled entirely under reduced-motion/calm/saveData
 *
 * DEPTH & POLISH:
 *   - Slow (>= 16s) opacity/translate drift on radial glow behind sparkle
 *   - Keyword gets subtle emerald gradient fill with solid fallback
 *   - No overlap at 360x640, 390x844, 412x915, 430x932
 *   - Height = 100svh with 100vh fallback
 *
 * SERVICES DATA:
 *   - useServices() filtered is_active, ordered, max 6 slides
 *   - Fallback: 1 static slide if loading/empty
 *   - Keyword derived from title (first word or slug)
 *
 * BACKGROUND (CSS-only, 0 images):
 *   - Dark: vertical gradient near-black-green → deep-emerald, radial glow
 *   - Light: soft emerald-tinted surface
 *   - Optional skyline silhouette at bottom (static)
 *
 * MOTION budget:
 *   - Total animated elements <= sparkle + 3 particle layers + slide transition + progress bar
 *   - No long task > 50ms, no dropped frames on 4x CPU slowdown
 *   - All infinite loops disabled when off-screen/hidden/reduced-motion/calm/saveData
 *
 * RTL: dir="rtl" on section, logical properties, swipe direction reversed
 *
 * A11Y: aria-roledescription="carousel", slide role="group", aria-live="off" autoplay / "polite" paused
 *       Non-active slides inert + aria-hidden
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useTranslation } from '@/i18n/useTranslation';
import { useThemeContext } from '@/theme/ThemeContext';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { useServices } from '@/hooks/useContent';

/* ═══════════════════════════════════════════════════════════════════════════
   CSS — injected once
═══════════════════════════════════════════════════════════════════════════ */
const CSS = `
/* Height fallback chain */
.hmsl-root { height:100vh; height:100dvh; height:100svh; }

/* Slide transition (one-shot crossfade + translateY, always allowed) */
.hmsl-slide {
  position: absolute; inset: 0;
  display: flex; flex-direction: column;
  opacity: 0;
  transform: translateY(12px);
  transition: opacity 0.5s ease-out, transform 0.5s ease-out;
  pointer-events: none;
}
.hmsl-slide.hmsl-active {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
  z-index: 1;
}

/* Stagger delays for keyword/title/desc */
.hmsl-keyword { transition-delay: 0ms; }
.hmsl-title   { transition-delay: 60ms; }
.hmsl-desc    { transition-delay: 120ms; }

/* Calm/reducedMotion: skip transition */
[data-motion="calm"] .hmsl-slide,
[data-motion="calm"] .hmsl-slide.hmsl-active {
  transition: none !important;
  opacity: 1 !important;
  transform: none !important;
}

/* Progress bar scaleX animation */
@keyframes hmsl-progress {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}
.hmsl-bar-fill {
  transform-origin: left;
  transform: scaleX(0);
}
.hmsl-bar-fill.hmsl-running {
  animation: hmsl-progress 4.5s linear forwards;
}
.hmsl-bar-fill.hmsl-paused {
  animation-play-state: paused;
}
[data-motion="calm"] .hmsl-bar-fill {
  animation: none !important;
  transform: scaleX(1) !important;
}

/* Sparkle pulse + rotate between slides */
@keyframes hmsl-sparkle-pulse {
  0%   { transform: scale(1) rotate(0deg); opacity: 1; }
  50%  { transform: scale(1.08) rotate(10deg); opacity: 0.9; }
  100% { transform: scale(1) rotate(20deg); opacity: 1; }
}
.hmsl-sparkle-animate {
  animation: hmsl-sparkle-pulse 0.6s ease-out forwards;
}
[data-motion="calm"] .hmsl-sparkle-animate {
  animation: none !important;
}

/* Radial glow slow drift */
@keyframes hmsl-glow-drift {
  0%,100% { opacity: 0.35; transform: scale(1) translateY(0); }
  50%     { opacity: 0.5; transform: scale(1.1) translateY(-8px); }
}
.hmsl-glow {
  animation: hmsl-glow-drift 16s ease-in-out infinite;
}
.hmsl-glow-paused { animation-play-state: paused; }
[data-motion="calm"] .hmsl-glow {
  animation: none !important;
  opacity: 0.35;
}

/* ── Floating particles (3 depth layers) ── */

/* Far layer: smallest, slowest, dimmest */
@keyframes hmsl-drift-far {
  0%,100% { transform: translate3d(0, 0, 0); }
  25%     { transform: translate3d(20px, -30px, 0); }
  50%     { transform: translate3d(-15px, -50px, 0); }
  75%     { transform: translate3d(25px, -35px, 0); }
}

/* Mid layer: medium */
@keyframes hmsl-drift-mid {
  0%,100% { transform: translate3d(0, 0, 0); }
  33%     { transform: translate3d(-25px, 40px, 0); }
  66%     { transform: translate3d(30px, -35px, 0); }
}

/* Near layer: largest, fastest, brightest */
@keyframes hmsl-drift-near {
  0%,100% { transform: translate3d(0, 0, 0); }
  40%     { transform: translate3d(35px, 45px, 0); }
  80%     { transform: translate3d(-30px, -40px, 0); }
}

/* Twinkle (opacity only) */
@keyframes hmsl-twinkle {
  0%,100% { opacity: var(--dot-opacity-base); }
  50%     { opacity: calc(var(--dot-opacity-base) * 1.6); }
}

.hmsl-particles-far { animation: hmsl-drift-far 28s ease-in-out infinite alternate; will-change: transform; }
.hmsl-particles-mid { animation: hmsl-drift-mid 20s ease-in-out infinite alternate; will-change: transform; }
.hmsl-particles-near { animation: hmsl-drift-near 16s ease-in-out infinite alternate; will-change: transform; }

.hmsl-particles-paused * { animation-play-state: paused !important; }

[data-motion="calm"] .hmsl-particles-far,
[data-motion="calm"] .hmsl-particles-mid,
[data-motion="calm"] .hmsl-particles-near {
  animation: none !important;
}

/* Individual dot twinkle */
.hmsl-dot-twinkle {
  animation: hmsl-twinkle 5s ease-in-out infinite;
}
`;

let _cssInjected = false;
function ensureCSS() {
  if (_cssInjected || typeof document === 'undefined') return;
  if (document.querySelector('[data-id="hmsl-css"]')) { _cssInjected = true; return; }
  const s = document.createElement('style');
  s.textContent = CSS;
  s.dataset.id = 'hmsl-css';
  document.head.appendChild(s);
  _cssInjected = true;
}

/* ═══════════════════════════════════════════════════════════════════════════
   4-POINT SPARKLE STAR (SOLID, concave curves, NO circle)
═══════════════════════════════════════════════════════════════════════════ */
const Sparkle4Point = ({ isDark, size = 200 }) => {
  const gradId = `hmsl-sparkle-grad-${isDark ? 'dark' : 'light'}-${size}`;
  
  // Gradient: dark = near-white → light-silver-mint, light = deep emerald
  const gradStops = isDark
    ? [{ offset: '0%', color: '#F8FFFE' }, { offset: '100%', color: '#C5E8E0' }]
    : [{ offset: '0%', color: '#0D9E82' }, { offset: '100%', color: '#044D40' }];

  // Radial glow: dark ~35% emerald, light ~20%
  const glowOpacity = isDark ? 0.35 : 0.20;
  const glowColor = isDark ? '#0D9E82' : '#26B59A';

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      {/* Radial glow (CSS radial-gradient, slow drift) */}
      <div
        className="hmsl-glow"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-30%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`,
          opacity: glowOpacity,
          pointerEvents: 'none',
        }}
      />

      {/* 4-point sparkle star SVG (concave curves, long vertical, slightly shorter horizontal) */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ position: 'relative', display: 'block' }}
      >
        <defs>
          <linearGradient id={gradId} x1="50%" y1="0%" x2="50%" y2="100%">
            {gradStops.map((stop, i) => (
              <stop key={i} offset={stop.offset} stopColor={stop.color} />
            ))}
          </linearGradient>
        </defs>

        {/* Single <path> with concave curves bending inward to center */}
        {/* Four points: top (long), right (shorter), bottom (long), left (shorter) */}
        {/* Using quadratic Bezier curves (Q) to create concave inward bends */}
        <path
          d="M 50,10 Q 52,35 50,40 Q 65,42 90,50 Q 65,58 50,60 Q 52,65 50,90 Q 48,65 50,60 Q 35,58 10,50 Q 35,42 50,40 Q 48,35 50,10 Z"
          fill={`url(#${gradId})`}
        />
      </svg>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   FLOATING PARTICLES (14-18 dots, 3 depth layers)
═══════════════════════════════════════════════════════════════════════════ */
const FloatingParticles = ({ isDark, paused }) => {
  // Generate 16 dots (within 14-18 range)
  const dots = useMemo(() => {
    const result = [];
    for (let i = 0; i < 16; i++) {
      const layer = i % 3; // 0=far, 1=mid, 2=near
      const size = layer === 0 ? 2 : layer === 1 ? 3.5 : 5;
      const opacity = layer === 0 ? 0.25 : layer === 1 ? 0.4 : 0.55;
      const color = isDark ? '#55C8B1' : '#FFFFFF';
      const x = 5 + (i * 5.8) % 90; // Spread across width
      const y = 8 + (i * 7.3) % 84; // Spread across height
      const twinkle = i % 4 === 0; // ~25% twinkle
      const twinkleDelay = `${(i * 0.7) % 5}s`;
      
      result.push({ layer, size, opacity, color, x, y, twinkle, twinkleDelay });
    }
    return result;
  }, [isDark]);

  // Group by layer
  const layerDots = {
    far: dots.filter(d => d.layer === 0),
    mid: dots.filter(d => d.layer === 1),
    near: dots.filter(d => d.layer === 2),
  };

  const layerClass = (name) => `hmsl-particles-${name}${paused ? ' hmsl-particles-paused' : ''}`;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 0,
      }}
    >
      {/* Far layer */}
      <div className={layerClass('far')} style={{ position: 'absolute', inset: 0 }}>
        {layerDots.far.map((dot, i) => (
          <span
            key={`far-${i}`}
            data-particle="true"
            className={dot.twinkle ? 'hmsl-dot-twinkle' : ''}
            style={{
              '--dot-opacity-base': dot.opacity,
              position: 'absolute',
              left: `${dot.x}%`,
              top: `${dot.y}%`,
              width: dot.size,
              height: dot.size,
              borderRadius: '50%',
              backgroundColor: dot.color,
              opacity: dot.opacity,
              ...(dot.twinkle ? { animationDelay: dot.twinkleDelay } : {}),
            }}
          />
        ))}
      </div>

      {/* Mid layer */}
      <div className={layerClass('mid')} style={{ position: 'absolute', inset: 0 }}>
        {layerDots.mid.map((dot, i) => (
          <span
            key={`mid-${i}`}
            data-particle="true"
            className={dot.twinkle ? 'hmsl-dot-twinkle' : ''}
            style={{
              '--dot-opacity-base': dot.opacity,
              position: 'absolute',
              left: `${dot.x}%`,
              top: `${dot.y}%`,
              width: dot.size,
              height: dot.size,
              borderRadius: '50%',
              backgroundColor: dot.color,
              opacity: dot.opacity,
              ...(dot.twinkle ? { animationDelay: dot.twinkleDelay } : {}),
            }}
          />
        ))}
      </div>

      {/* Near layer */}
      <div className={layerClass('near')} style={{ position: 'absolute', inset: 0 }}>
        {layerDots.near.map((dot, i) => (
          <span
            key={`near-${i}`}
            data-particle="true"
            className={dot.twinkle ? 'hmsl-dot-twinkle' : ''}
            style={{
              '--dot-opacity-base': dot.opacity,
              position: 'absolute',
              left: `${dot.x}%`,
              top: `${dot.y}%`,
              width: dot.size,
              height: dot.size,
              borderRadius: '50%',
              backgroundColor: dot.color,
              opacity: dot.opacity,
              ...(dot.twinkle ? { animationDelay: dot.twinkleDelay } : {}),
            }}
          />
        ))}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════════════ */
export default function HomeHeroMobileSlider({ hero, trustBadges = [] }) {
  useEffect(() => { ensureCSS(); }, []);

  const { t, language } = useTranslation();
  const isRTL = language === 'ar';
  const { isDark } = useThemeContext();
  const { mode } = useMotionPreference();
  const isCalm = mode === 'calm';
  const saveData = typeof navigator !== 'undefined' &&
    (navigator.connection?.saveData === true || navigator.connection?.effectiveType === 'slow-2g');

  /* ── Services data ────────────────────────────────────────────────────── */
  const { data: services = [] } = useServices();
  const publishedServices = useMemo(
    () => services.filter(s => s.is_active !== false).slice(0, 6),
    [services]
  );

  const slides = useMemo(() => {
    if (publishedServices.length === 0) {
      // Fallback slide
      return [{
        id: 'fallback',
        keyword: language === 'ar' ? 'خدمات' : 'WEB',
        title: language === 'ar' ? 'خدمات البرمجيات' : 'Software Services',
        description: language === 'ar'
          ? 'حلول رقمية متكاملة لأعمالك'
          : 'Complete digital solutions for your business',
      }];
    }

    return publishedServices.map(s => {
      const title = language === 'ar' ? (s.title_ar || s.title_en || s.title) : (s.title_en || s.title);
      const desc = language === 'ar' ? (s.description_ar || s.description_en || s.description) : (s.description_en || s.description);
      
      // Derive keyword from slug (first segment) or first word of title
      let keyword = '';
      if (s.slug) {
        keyword = s.slug.split('-')[0].toUpperCase();
      } else {
        keyword = (title || '').trim().split(/\s+/)[0].toUpperCase();
      }

      return {
        id: s.id,
        keyword: keyword || (language === 'ar' ? 'خدمة' : 'SERVICE'),
        title: title || '',
        description: desc || '',
      };
    });
  }, [publishedServices, language]);

  /* ── Carousel state ───────────────────────────────────────────────────── */
  const [active, setActive] = useState(0);
  const total = slides.length;

  /* ── Autoplay logic ───────────────────────────────────────────────────── */
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [touching, setTouching] = useState(false);
  const [focused, setFocused] = useState(false);

  // IntersectionObserver
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Visibility change
  useEffect(() => {
    const fn = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', fn);
    return () => document.removeEventListener('visibilitychange', fn);
  }, []);

  // Pause conditions
  const shouldAutoplay = inView && tabVisible && !touching && !focused && !isCalm && !saveData && total > 1;

  // Autoplay interval
  useEffect(() => {
    if (!shouldAutoplay) return;
    const id = setInterval(() => {
      setActive(prev => (prev + 1) % total);
    }, 4500);
    return () => clearInterval(id);
  }, [shouldAutoplay, total]);

  /* ── Navigation ────────────────────────────────────────────────────────── */
  const goNext = useCallback(() => setActive(prev => (prev + 1) % total), [total]);
  const goPrev = useCallback(() => setActive(prev => (prev - 1 + total) % total), [total]);

  // Swipe
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const onTouchStart = (e) => {
    setTouching(true);
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };
  const onTouchEnd = (e) => {
    setTouching(false);
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      // Horizontal swipe
      if ((dx > 0 && !isRTL) || (dx < 0 && isRTL)) goPrev();
      else goNext();
    }
  };

  // Keyboard
  useEffect(() => {
    const fn = (e) => {
      if (e.key === 'ArrowLeft') { isRTL ? goNext() : goPrev(); }
      if (e.key === 'ArrowRight') { isRTL ? goPrev() : goNext(); }
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [isRTL, goNext, goPrev]);

  // Sparkle animation trigger
  const sparkleKey = useRef(0);
  useEffect(() => {
    sparkleKey.current += 1;
  }, [active]);

  return (
    <section
      ref={sectionRef}
      data-hero-mobile="true"
      data-motion={isCalm ? 'calm' : 'normal'}
      aria-label={language === 'ar' ? 'القسم الرئيسي' : 'Hero section'}
      aria-roledescription="carousel"
      aria-live={shouldAutoplay ? 'off' : 'polite'}
      dir={isRTL ? 'rtl' : 'ltr'}
      className="hmsl-root"
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: isDark
          ? 'linear-gradient(155deg, #0D9E82 0%, #06796A 35%, #055A4F 65%, #02231E 100%)'
          : 'linear-gradient(155deg, #C5E8E0 0%, #E0F4EF 50%, #F8FFFE 100%)',
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {/* Background scrim */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: isDark
            ? 'radial-gradient(ellipse 100% 55% at 50% 0%, rgba(1,18,15,0) 0%, rgba(1,18,15,0.60) 100%)'
            : 'radial-gradient(ellipse 100% 60% at 50% 0%, rgba(255,255,255,0) 0%, rgba(197,232,224,0.50) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Floating particles */}
      {!isCalm && !saveData && (
        <FloatingParticles isDark={isDark} paused={!inView || !tabVisible} />
      )}

      {/* Slide stack */}
      <div style={{
        position: 'relative',
        height: '100%',
        display: 'grid',
        gridTemplateColumns: '1fr',
        gridTemplateRows: '1fr',
      }}>
        {slides.map((slide, i) => {
          const isActive = i === active;
          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`Slide ${i + 1} of ${total}`}
              aria-hidden={!isActive}
              {...(!isActive ? { inert: '' } : {})}
              className={`hmsl-slide${isActive ? ' hmsl-active' : ''}`}
              style={{
                gridRow: 1,
                gridColumn: 1,
                paddingTop: 'max(68px, calc(60px + env(safe-area-inset-top, 0px)))',
                paddingBottom: 'max(24px, env(safe-area-inset-bottom, 0px))',
                paddingInlineStart: 20,
                paddingInlineEnd: 20,
                ...(!isActive ? { visibility: 'hidden', pointerEvents: 'none' } : {}),
              }}
            >
              {/* Sparkle visual */}
              <div style={{
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: 'clamp(150px, 30svh, 240px)',
                marginBottom: 'clamp(16px, 3svh, 28px)',
              }}>
                <div
                  key={`sparkle-${sparkleKey.current}`}
                  className={isActive && !isCalm && !saveData ? 'hmsl-sparkle-animate' : ''}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Sparkle4Point isDark={isDark} size={Math.min(window.innerWidth * 0.5, 220)} />
                </div>
              </div>

              {/* Keyword */}
              <div
                className="hmsl-keyword"
                style={{
                  flexShrink: 0,
                  textAlign: 'center',
                  marginBottom: 12,
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: 'clamp(11px, 2.8vw, 14px)',
                    fontWeight: 800,
                    letterSpacing: '0.18em',
                    textTransform: 'uppercase',
                    background: isDark
                      ? 'linear-gradient(135deg, #26B59A 0%, #55C8B1 100%)'
                      : 'linear-gradient(135deg, #0D9E82 0%, #06796A 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    color: '#0D9E82', // solid fallback
                  }}
                >
                  {slide.keyword}
                </span>
              </div>

              {/* Title */}
              <h1
                className="hmsl-title"
                style={{
                  flexShrink: 0,
                  margin: '0 0 14px',
                  textAlign: 'center',
                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                  fontSize: 'clamp(28px, 7.5vw, 34px)',
                  lineHeight: language === 'ar' ? 1.4 : 1.2,
                  letterSpacing: language === 'ar' ? 0 : '-0.02em',
                  fontWeight: 800,
                  color: isDark ? '#FFFFFF' : '#01120F',
                  textWrap: 'balance',
                }}
                dir="auto"
              >
                {slide.title}
              </h1>

              {/* Description */}
              <p
                className="hmsl-desc"
                style={{
                  flexShrink: 0,
                  margin: '0 auto 24px',
                  textAlign: 'center',
                  maxWidth: '42ch',
                  fontSize: 'clamp(14px, 3.8vw, 16px)',
                  lineHeight: 1.5,
                  color: isDark ? 'rgba(255,255,255,0.78)' : 'rgba(1,18,15,0.80)',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
                dir="auto"
              >
                {slide.description}
              </p>

              {/* CTA button */}
              <div style={{
                flexShrink: 0,
                marginBottom: 'auto',
                paddingBottom: 24,
              }}>
                <a
                  href={hero?.cta_primary_link || '/contact'}
                  style={{
                    display: 'block',
                    width: '100%',
                    height: 52,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    borderRadius: 26,
                    fontSize: 16,
                    fontWeight: 700,
                    background: isDark ? '#FFFFFF' : '#0D9E82',
                    color: isDark ? '#01120F' : '#FFFFFF',
                    textDecoration: 'none',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  }}
                  onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.98)'; }}
                  onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  {hero?.cta_primary_text || t('hero.ctaPrimary')}
                  <span aria-hidden="true" style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }}>→</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls row (progress bars + prev/next) */}
      <div
        style={{
          position: 'absolute',
          bottom: 'max(16px, env(safe-area-inset-bottom, 0px))',
          left: 20,
          right: 20,
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        {/* Prev button */}
        <button
          onClick={goPrev}
          aria-label={isRTL ? 'الشريحة التالية' : 'Previous slide'}
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(13,158,130,0.15)',
            border: `1px solid ${isDark ? 'rgba(255,255,255,0.25)' : 'rgba(13,158,130,0.35)'}`,
            color: isDark ? '#FFFFFF' : '#044D40',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <span aria-hidden="true" style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }}>←</span>
        </button>

        {/* Progress bars */}
        <div style={{
          flex: 1,
          display: 'flex',
          gap: 6,
          minWidth: 0,
        }}>
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              aria-label={`Go to slide ${i + 1}`}
              style={{
                flex: 1,
                height: 3,
                background: isDark ? 'rgba(255,255,255,0.20)' : 'rgba(13,158,130,0.25)',
                borderRadius: 2,
                overflow: 'hidden',
                position: 'relative',
                cursor: 'pointer',
                border: 'none',
                padding: 0,
              }}
            >
              <div
                className={`hmsl-bar-fill${i === active && shouldAutoplay ? ' hmsl-running' : i === active ? ' hmsl-paused' : ''}`}
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: isDark ? '#FFFFFF' : '#0D9E82',
                  ...(i < active ? { transform: 'scaleX(1)' } : i === active ? {} : { transform: 'scaleX(0)' }),
                }}
              />
            </button>
          ))}
        </div>

        {/* Next button */}
        <button
          onClick={goNext}
          aria-label={isRTL ? 'الشريحة السابقة' : 'Next slide'}
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(13,158,130,0.15)',
            border: `1px solid ${isDark ? 'rgba(255,255,255,0.25)' : 'rgba(13,158,130,0.35)'}`,
            color: isDark ? '#FFFFFF' : '#044D40',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <span aria-hidden="true" style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }}>→</span>
        </button>
      </div>

      {/* Curved divider at bottom */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          lineHeight: 0,
          zIndex: 5,
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 40"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          style={{ display: 'block', width: '100%', height: 'clamp(20px,3vw,36px)' }}
        >
          <path
            d="M0,20 C360,40 720,0 1080,20 C1260,30 1380,10 1440,20 L1440,40 L0,40 Z"
            fill={isDark ? '#01120F' : '#FFFFFF'}
          />
        </svg>
      </div>
    </section>
  );
}
