/**
 * PremiumTestimonials — Redesigned compact, accessible carousel
 *
 * DATA LOGIC (strict, no fabricated people):
 * - If there are published REAL testimonials: render them in the carousel.
 * - If there are NONE: render the SAME carousel design with 3 "commitment" cards
 *   from clientPromises.js (company statements, NOT customer quotes).
 * - As soon as at least 1 real testimonial is published, the commitment cards
 *   are replaced by the real testimonials.
 * - Never mix fabricated quotes with real ones.
 *
 * Empty state logos strip: shown UNDER carousel only if >= 2 published logos.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Check, Clock, Headphones } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useMotionPreference';
import { useTranslation } from '@/i18n/useTranslation';
import { useTestimonials, useClientLogos } from '@/hooks/useContent';
import { CLIENT_PROMISES } from '@/content/clientPromises';

/* ─── helpers ─────────────────────────────────────────────────────────────── */

/** Resolve the quote text: prefer active-language field, fall back to other. */
function resolveText(t, isRTL) {
  if (!t) return '';
  // New schema: quote_en / quote_ar
  // Old schema: testimonial_en / testimonial_ar / testimonial_text / testimonial_text_ar
  const ar = t.quote_ar || t.testimonial_ar || t.testimonial_text_ar || '';
  const en = t.quote_en || t.testimonial_en || t.testimonial_text || '';
  if (isRTL) return ar || en;
  return en || ar;
}

function resolveName(t, isRTL) {
  if (!t) return '';
  // New schema: author_name_en / author_name_ar
  // Old schema: client_name / client_name_ar
  const ar = t.author_name_ar || t.client_name_ar || '';
  const en = t.author_name_en || t.client_name || '';
  return isRTL ? (ar || en) : (en || ar);
}

function resolveRole(t, isRTL) {
  if (!t) return '';
  // New schema: role_en / role_ar
  // Old schema: client_role / client_position / client_role_ar / client_position_ar
  const ar = t.role_ar || t.client_role_ar || t.client_position_ar || '';
  const en = t.role_en || t.client_role || t.client_position || '';
  return isRTL ? (ar || en) : (en || ar);
}

function resolveCompany(t, isRTL) {
  if (!t) return '';
  // New schema: company_en / company_ar
  // Old schema: client_company / client_company_ar
  const ar = t.company_ar || t.client_company_ar || '';
  const en = t.company_en || t.client_company || '';
  return isRTL ? (ar || en) : (en || ar);
}

function resolveProjectTag(t, isRTL) {
  if (!t) return '';
  const ar = t.project_tag_ar || '';
  const en = t.project_tag_en || '';
  return isRTL ? (ar || en) : (en || ar);
}

/** How many cards to show at once — desktop responsive, phones always 1. */
function cardsPerView(count, isMobile) {
  if (isMobile) return 1;
  if (count === 1) return 1;
  if (count === 2) return 2;
  return 3;
}

/* ─── StarRating ──────────────────────────────────────────────────────────── */
function StarRating({ rating }) {
  if (!rating) return null;
  return (
    <div
      className="flex gap-0.5"
      aria-label={`Rating: ${rating} out of 5`}
      data-testid="star-rating"
    >
      {[1, 2, 3, 4, 5].map(i => (
        <svg
          key={i}
          width="16" height="16" viewBox="0 0 16 16"
          aria-hidden="true"
          fill={i <= rating ? 'var(--brand-400,#26B59A)' : 'none'}
          stroke={i <= rating ? 'var(--brand-400,#26B59A)' : 'var(--color-border,#ccc)'}
          strokeWidth="1.5"
        >
          <path d="M8 1.5l1.76 3.57 3.94.57-2.85 2.78.67 3.92L8 10.4l-3.52 1.84.67-3.92L2.3 5.64l3.94-.57L8 1.5z" />
        </svg>
      ))}
    </div>
  );
}

/* ─── Avatar ──────────────────────────────────────────────────────────────── */
function Avatar({ src, name }) {
  const initial = (name || '?').charAt(0).toUpperCase();
  return (
    <div
      style={{
        width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
        overflow: 'hidden', border: '1px solid rgba(13,158,130,0.30)',
        background: 'rgba(13,158,130,0.12)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {src ? (
        <img src={src} alt="" loading="lazy"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <span style={{
          fontSize: 18, fontWeight: 700,
          color: 'var(--brand-500,#0D9E82)',
          lineHeight: 1,
          fontFamily: 'sans-serif',
        }}>
          {initial}
        </span>
      )}
    </div>
  );
}

/* ─── PromiseCard (commitment card, no stars, no person) ─────────────────── */
function PromiseCard({ promise, isRTL, index, total }) {
  const title = isRTL ? promise.title_ar : promise.title_en;
  const text  = isRTL ? promise.text_ar : promise.text_en;

  // Map icon name to lucide icon component
  const iconMap = {
    check: Check,
    clock: Clock,
    support: Headphones,
  };
  const IconComp = iconMap[promise.icon] || Check;

  return (
    <article
      role="group"
      aria-label={`Commitment ${index + 1} of ${total}`}
      aria-roledescription="slide"
      style={{
        borderRadius: 20,
        border: '1px solid var(--color-border)',
        background: 'var(--testimonial-card, var(--color-background))',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        display: 'flex', flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
        padding: '28px',
      }}
      className="testimonial-card"
      data-testid="promise-card"
    >
      {/* Icon tile */}
      <div style={{
        width: 44, height: 44, borderRadius: 10, flexShrink: 0,
        background: 'rgba(13,158,130,0.12)',
        border: '1px solid rgba(13,158,130,0.20)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 16,
      }} aria-hidden="true">
        <IconComp width={22} height={22} strokeWidth={2.5} style={{ color: 'var(--brand-600,#06796A)' }} />
      </div>

      {/* Title */}
      <h3 style={{
        fontSize: isRTL ? 18 : 17, fontWeight: 700,
        color: 'var(--color-foreground)',
        lineHeight: 1.3, letterSpacing: '-0.01em',
        marginBottom: 10,
        textAlign: isRTL ? 'right' : 'left',
      }} dir="auto">
        {title}
      </h3>

      {/* Text */}
      <p style={{
        flex: '1 1 auto',
        margin: 0,
        fontSize: isRTL ? 16 : 15,
        lineHeight: 1.75,
        fontWeight: 400,
        color: 'var(--color-text-muted)',
        textAlign: isRTL ? 'right' : 'left',
      }} dir="auto">
        {text}
      </p>

      {/* Divider */}
      <div style={{
        height: 1,
        background: 'var(--color-border)',
        margin: '16px 0 14px',
        flexShrink: 0,
      }} />

      {/* Footer: Sentivra logo mark + "Sentivra Team" */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        flexDirection: isRTL ? 'row-reverse' : 'row',
        flexShrink: 0,
      }}>
        {/* Logo mark (placeholder SVG inline) */}
        <div style={{
          width: 28, height: 28, flexShrink: 0, borderRadius: 6,
          background: 'var(--brand-500,#0D9E82)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }} aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="white" />
            <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        {/* Team label */}
        <span style={{
          fontSize: 14, fontWeight: 600,
          color: 'var(--color-foreground)',
          lineHeight: 1.3,
        }} dir="auto">
          {isRTL ? 'فريق Sentivra' : 'Sentivra Team'}
        </span>
      </div>
    </article>
  );
}

/* ─── TestimonialCard ─────────────────────────────────────────────────────── */
function TestimonialCard({ testimonial, isRTL, isExpanded, onToggleExpand, index, total }) {
  const [over5, setOver5] = useState(false);
  const textRef = useRef(null);

  const text    = resolveText(testimonial, isRTL);
  const name    = resolveName(testimonial, isRTL);
  const role    = resolveRole(testimonial, isRTL);
  const company = resolveCompany(testimonial, isRTL);
  const tag     = resolveProjectTag(testimonial, isRTL);
  const hasRating = !!(testimonial.rating);

  // Measure whether text overflows 5 lines on desktop
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    // 5 lines × 1.75 lineHeight × 17px font ≈ 148.75px
    setOver5(el.scrollHeight > el.clientHeight + 4);
  }, [text]);

  return (
    <article
      role="group"
      aria-label={`Testimonial ${index + 1} of ${total}`}
      aria-roledescription="slide"
      style={{
        borderRadius: 20,
        border: '1px solid var(--color-border)',
        background: 'var(--testimonial-card, var(--color-background))',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        display: 'flex', flexDirection: 'column',
        height: '100%',          /* equal heights via grid align-items:stretch */
        overflow: 'hidden',
        padding: '28px',
      }}
      className="testimonial-card"
      data-testid="testimonial-card"
    >
      {/* Top row: stars (start) + decorative quote mark (end) */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        marginBottom: 14,
      }}>
        {/* Stars or spacer so quote mark stays on end even without stars */}
        <div data-testid="stars-slot">
          {hasRating ? <StarRating rating={testimonial.rating} /> : <span />}
        </div>

        {/* Decorative quote mark — NEVER overlaps stars, sits on END side */}
        <span
          aria-hidden="true"
          data-testid="quote-glyph"
          style={{
            fontSize: 28, lineHeight: 1,
            color: 'var(--brand-500,#0D9E82)',
            opacity: 0.12,
            fontFamily: 'Georgia, serif',
            fontWeight: 700,
            userSelect: 'none',
            marginInlineStart: 8,
            flexShrink: 0,
          }}
        >
          "
        </span>
      </div>

      {/* Quote text */}
      <blockquote
        dir="auto"
        lang={isRTL ? 'ar' : 'en'}
        ref={textRef}
        style={{
          flex: '1 1 auto',
          margin: 0,
          fontSize: 'clamp(15px, 1.2vw, 19px)',
          lineHeight: 1.75,
          fontWeight: 500,
          color: 'var(--color-foreground)',
          maxWidth: '62ch',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitBoxOrient: 'vertical',
          WebkitLineClamp: isExpanded ? 'unset' : 5,
          textAlign: isRTL ? 'right' : 'left',
        }}
      >
        {text}
      </blockquote>

      {/* Read more toggle — only if text overflows */}
      {over5 && !isExpanded && (
        <button
          onClick={onToggleExpand}
          style={{
            marginTop: 6, marginBottom: 0,
            background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            fontSize: 13, fontWeight: 600,
            color: 'var(--brand-600,#06796A)',
            textAlign: isRTL ? 'right' : 'left',
          }}
        >
          {isRTL ? 'اقرأ المزيد' : 'Read more'}
        </button>
      )}
      {isExpanded && (
        <button
          onClick={onToggleExpand}
          style={{
            marginTop: 6,
            background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            fontSize: 13, fontWeight: 600,
            color: 'var(--brand-600,#06796A)',
            textAlign: isRTL ? 'right' : 'left',
          }}
        >
          {isRTL ? 'عرض أقل' : 'Show less'}
        </button>
      )}

      {/* Divider */}
      <div style={{
        height: 1,
        background: 'var(--color-border)',
        margin: '16px 0 14px',
        flexShrink: 0,
      }} />

      {/* Footer row: avatar + name/role + optional project tag */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        flexDirection: isRTL ? 'row-reverse' : 'row',
        flexShrink: 0,
      }}>
        {/* Avatar or company logo */}
        {testimonial.company_logo_url ? (
          <div style={{
            width: 40, height: 40, flexShrink: 0, borderRadius: 8,
            overflow: 'hidden', border: '1px solid var(--color-border)',
            background: 'var(--color-surface-raised)',
          }}>
            <img
              src={testimonial.company_logo_url}
              alt={company || 'Company logo'}
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
        ) : (
          <Avatar src={testimonial.avatar_url || testimonial.client_photo_url || testimonial.client_photo} name={name} />
        )}

        {/* Name + role/company */}
        <div style={{
          flex: 1, minWidth: 0,
          textAlign: isRTL ? 'right' : 'left',
        }}>
          <div style={{
            fontSize: 15, fontWeight: 700,
            color: 'var(--color-foreground)',
            lineHeight: 1.3,
          }} dir="auto">{name}</div>
          {(role || company) && (
            <div style={{
              fontSize: 13, lineHeight: 1.4,
              color: 'var(--color-text-muted)',
              marginTop: 2,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }} dir="auto">
              {role}{role && company ? ' · ' : ''}{company}
            </div>
          )}
        </div>

        {/* Project tag chip (optional) */}
        {tag && (
          <div style={{
            flexShrink: 0,
            fontSize: 12, fontWeight: 600,
            color: 'var(--brand-600,#06796A)',
            background: 'rgba(13,158,130,0.10)',
            border: '1px solid rgba(13,158,130,0.20)',
            borderRadius: 6,
            padding: '3px 8px',
            lineHeight: 1.4,
            whiteSpace: 'nowrap',
          }} dir="auto">
            {tag}
          </div>
        )}
      </div>
    </article>
  );
}

/* ─── Progress bar ────────────────────────────────────────────────────────── */
function ProgressBar({ active, paused, duration }) {
  return (
    <div style={{
      height: 2, borderRadius: 1,
      background: 'var(--color-border)',
      overflow: 'hidden',
      marginTop: 12,
    }}>
      <div
        key={`${active}-${paused}`}
        style={{
          height: '100%',
          borderRadius: 1,
          background: 'var(--brand-500,#0D9E82)',
          transformOrigin: 'left',
          animation: paused
            ? 'none'
            : `hhm-prog ${duration}ms linear forwards`,
        }}
      />
    </div>
  );
}

/* ─── Logos strip (shown UNDER carousel, only if >= 2 published logos) ────── */
function LogosStrip({ logos, isRTL }) {
  if (!logos || logos.length < 2) return null;

  // Filter: published, real logo_url, name length >= 3, not matching test pattern
  const TEST_PATTERN = /^[a-z0-9]{3,6}$/i;
  const filtered = logos.filter(logo => {
    if (!logo) return false;
    // Check published
    const pub = logo.is_active !== false && logo.published !== false;
    if (!pub) return false;
    // Check has logo URL
    const url = logo.logo_url || logo.url;
    if (!url) return false;
    // Check name is real (not "rr34r" or similar)
    const name = logo.client_name || logo.name || '';
    if (name.length < 3) return false;
    if (TEST_PATTERN.test(name)) return false;
    // Check if it contains digits (another test pattern heuristic)
    if (/\d/.test(name) && name.length <= 6) return false;
    return true;
  });

  if (filtered.length < 2) return null;

  return (
    <div data-testid="logos-strip" style={{
      padding: '24px 0 0',
      textAlign: 'center',
      width: '100%',
    }}>
      <p style={{
        fontSize: 12, fontWeight: 700,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'var(--color-text-muted)',
        marginBottom: 16,
        margin: '0 auto 16px',
        textAlign: 'center',
      }}>
        {isRTL ? 'عملاء اشتغلنا معاهم' : "Clients we've worked with"}
      </p>
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '8px 12px',
        maxWidth: 800,
        margin: '0 auto',
      }}>
        {filtered.map(logo => {
          const url = logo.logo_url || logo.url;
          const name = logo.client_name || logo.name;
          return (
            <img
              key={logo.id}
              src={url}
              alt={name}
              loading="lazy"
              style={{
                height: 36,
                width: 'auto',
                objectFit: 'contain',
                opacity: 0.6,
                filter: 'grayscale(100%)',
                transition: 'opacity 0.2s, filter 0.2s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.opacity = '1';
                e.currentTarget.style.filter = 'grayscale(0%)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.opacity = '0.6';
                e.currentTarget.style.filter = 'grayscale(100%)';
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

/* ─── Skeleton ────────────────────────────────────────────────────────────── */
function Skeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading testimonials"
      style={{ padding: '64px 0 56px' }}
    >
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
        {/* Header skeleton */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ height: 13, background: 'var(--color-border)', borderRadius: 4, width: 120, margin: '0 auto 12px' }} />
          <div style={{ height: 34, background: 'var(--color-border)', borderRadius: 6, width: 320, margin: '0 auto 10px' }} />
          <div style={{ height: 18, background: 'var(--color-border)', borderRadius: 4, width: 440, margin: '0 auto' }} />
        </div>
        {/* Card skeleton */}
        <div style={{
          borderRadius: 20, border: '1px solid var(--color-border)',
          padding: 28, minHeight: 240,
          background: 'var(--color-background)',
        }} />
      </div>
    </section>
  );
}

/* ─── Arrow button ────────────────────────────────────────────────────────── */
function ArrowBtn({ onClick, label, dir }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      data-testid={`arrow-${dir}`}
      style={{
        width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--color-background)',
        border: '1px solid var(--color-border)',
        cursor: 'pointer',
        color: 'var(--color-foreground)',
        outline: 'none',
        transition: 'border-color 0.15s, background 0.15s',
      }}
      onFocus={e => e.currentTarget.style.outline = '2px solid var(--brand-500)'}
      onBlur={e => e.currentTarget.style.outline = 'none'}
    >
      {dir === 'prev'
        ? <ChevronLeft width={18} height={18} strokeWidth={2} />
        : <ChevronRight width={18} height={18} strokeWidth={2} />
      }
    </button>
  );
}

/* ─── INJECT CSS (animation keyframe, card mobile padding) ───────────────── */
const INJECT_CSS = `
@keyframes hhm-prog { from{transform:scaleX(0)} to{transform:scaleX(1)} }
.testimonial-card { padding: 28px; }
@media (max-width: 767px) {
  .testimonial-card { padding: 20px; }
  .testimonial-card blockquote { font-size: clamp(15px,4vw,16px); -webkit-line-clamp: 6; }
  .testimonials-arrow-col { display: none !important; }
  .testimonials-mobile-controls { display: flex !important; }
  .testimonials-desktop-controls { display: none !important; }
}
.testimonials-section { background: var(--testimonials-bg, var(--color-surface-raised)); }
:root {
  --testimonials-bg: rgba(246,250,249,1);
  --testimonial-card: #FFFFFF;
}
.dark {
  --testimonials-bg: var(--brand-900,#02231E);
  --testimonial-card: #02231E;
}
.dark .testimonial-card {
  background: rgba(3,56,48,0.45);
  border-color: rgba(13,158,130,0.18);
}
`;
let _injected = false;
function injectCSS() {
  if (_injected || typeof document === 'undefined') return;
  if (document.querySelector('[data-id="pt2"]')) { _injected = true; return; }
  const s = document.createElement('style');
  s.dataset.id = 'pt2';
  s.textContent = INJECT_CSS;
  document.head.appendChild(s);
  _injected = true;
}

/* ─── MAIN ────────────────────────────────────────────────────────────────── */
export default function PremiumTestimonials() {
  useEffect(() => { injectCSS(); }, []);

  const { language } = useTranslation();
  const isRTL = language === 'ar';
  const shouldReduceMotion = useReducedMotion();

  const { data: testimonials = [], isLoading, isError, error } = useTestimonials();
  const { data: logos = [] } = useClientLogos();

  const [current, setCurrent]   = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [expanded, setExpanded] = useState({});
  const autoRef    = useRef(null);
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(true);
  const [tabVis, setTabVis] = useState(true);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const fn = () => setIsMobile(mq.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);

  useEffect(() => {
    if (isError) console.warn('[PremiumTestimonials] Error:', error?.message || error);
  }, [isError, error]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const fn = () => setTabVis(!document.hidden);
    document.addEventListener('visibilitychange', fn);
    return () => document.removeEventListener('visibilitychange', fn);
  }, []);

  /* ── All hooks above — no early returns before this line ── */

  // Strip known demo/seed data at the code level
  const SEED_NAMES = ['Sarah Johnson', 'Michael Chen', 'Emma Williams'];
  const real = testimonials.filter(t => {
    const name = t.author_name_en || t.client_name || '';
    return !SEED_NAMES.includes(name);
  });

  const hasRealTestimonials = real.length > 0;
  const dataSource = hasRealTestimonials ? real : CLIENT_PROMISES;
  const count = dataSource.length;
  const perView  = cardsPerView(count, isMobile);
  const pageCount = Math.max(1, count - perView + 1);
  const AUTOPLAY_MS = 6000;
  const canAuto = !isPaused && inView && tabVis && !shouldReduceMotion && count > 1;

  const goTo = useCallback((idx) => {
    setCurrent(((idx % pageCount) + pageCount) % pageCount);
  }, [pageCount]);
  const goNext = useCallback(() => goTo(current + 1), [current, goTo]);
  const goPrev = useCallback(() => goTo(current - 1), [current, goTo]);

  useEffect(() => {
    if (!canAuto) { clearTimeout(autoRef.current); return; }
    autoRef.current = setTimeout(goNext, AUTOPLAY_MS);
    return () => clearTimeout(autoRef.current);
  }, [canAuto, current, goNext]);

  /* ── Conditional returns after ALL hooks ── */
  if (isError) return null;
  if (isLoading) return <Skeleton />;

  // Always show carousel (either real testimonials OR commitment cards)
  // Logos strip shows below if >= 2 valid logos

  /* ── Render carousel ── */
  const visibleIdxs = Array.from({ length: perView }, (_, k) => (current + k) % count);
  const toggleExpand = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  const prevLabel = isRTL ? 'الشريحة السابقة' : 'Previous';
  const nextLabel = isRTL ? 'الشريحة التالية'  : 'Next';

  // Section heading changes based on data source
  const eyebrow = hasRealTestimonials
    ? (isRTL ? 'آراء العملاء' : 'Client Testimonials')
    : (isRTL ? 'وعودنا' : 'Our Commitments');
  const heading = hasRealTestimonials
    ? (isRTL ? 'ماذا يقول عملاؤنا' : 'What Our Clients Say')
    : (isRTL ? 'ليه عملاؤنا بيختارونا' : 'Why clients choose Sentivra');
  const subtitle = hasRealTestimonials
    ? (isRTL ? 'ملاحظات حقيقية من شركات ساعدناها على النمو' : "Real feedback from businesses we've helped grow")
    : (isRTL ? 'اللي تقدر تتوقعه لما تشتغل معانا' : 'What you can expect when you work with us');

  return (
    <section
      ref={sectionRef}
      className="testimonials-section"
      style={{ padding: '64px 0 56px' }}
      aria-roledescription="carousel"
      aria-label={isRTL ? 'آراء العملاء' : 'Client testimonials'}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>

        {/* Section header — all elements full-width so text-center aligns correctly */}
        <div data-testid="section-header" style={{ textAlign: 'center', marginBottom: 24, width: '100%' }}>
          <p
            data-testid="eyebrow"
            style={{
              fontSize: 12, fontWeight: 700,
              letterSpacing: '0.08em', textTransform: 'uppercase',
              color: 'var(--brand-600,#06796A)',
              marginBottom: 10, lineHeight: 1,
              margin: '0 auto 10px',
            }}
          >
            {eyebrow}
          </p>
          <h2
            data-testid="heading"
            style={{
              fontSize: 'clamp(24px, 2.4vw, 34px)', fontWeight: 800,
              color: 'var(--color-foreground)',
              lineHeight: 1.2, letterSpacing: '-0.01em',
              margin: '0 auto 10px',
            }}
          >
            {heading}
          </h2>
          <p
            data-testid="subtitle"
            style={{
              display: 'block', width: '100%',
              fontSize: 15, color: 'var(--color-text-muted)',
              maxWidth: 540, margin: '0 auto', lineHeight: 1.6,
            }}
          >
            {subtitle}
          </p>
        </div>

        {/* Carousel: [arrow] [cards] [arrow] */}
        <div style={{ display: 'flex', alignItems: 'stretch', gap: 12 }} data-testid="carousel-wrapper">

          {/* Prev arrow — hidden on phones */}
          <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }} className="testimonials-arrow-col">
            {count > 1 && (
              isRTL
                ? <ArrowBtn onClick={goNext} label={nextLabel} dir="next" />
                : <ArrowBtn onClick={goPrev} label={prevLabel} dir="prev" />
            )}
          </div>

          {/* Cards + progress + mobile controls */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              data-testid="cards-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${perView}, 1fr)`,
                gap: 20,
                alignItems: 'stretch',
              }}
            >
              {visibleIdxs.map((idx) => {
                const item = dataSource[idx];
                // Render PromiseCard for CLIENT_PROMISES, TestimonialCard for real testimonials
                if (hasRealTestimonials) {
                  return (
                    <TestimonialCard
                      key={`${idx}-${current}`}
                      testimonial={item}
                      isRTL={isRTL}
                      isExpanded={!!expanded[item.id]}
                      onToggleExpand={() => toggleExpand(item.id)}
                      index={idx}
                      total={count}
                    />
                  );
                } else {
                  return (
                    <PromiseCard
                      key={`${item.id}-${current}`}
                      promise={item}
                      isRTL={isRTL}
                      index={idx}
                      total={count}
                    />
                  );
                }
              })}
            </div>

            {/* Progress bar */}
            {count > 1 && !shouldReduceMotion && (
              <ProgressBar active={current} paused={!canAuto} duration={AUTOPLAY_MS} />
            )}

            {/* Mobile controls: prev · dots · next · play */}
            {count > 1 && (
              <div data-testid="mobile-controls" className="testimonials-mobile-controls"
                style={{ display: 'none', marginTop: 12, justifyContent: 'center', alignItems: 'center', gap: 10 }}>
                {isRTL
                  ? <ArrowBtn onClick={goNext} label={nextLabel} dir="next" />
                  : <ArrowBtn onClick={goPrev} label={prevLabel} dir="prev" />
                }
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  {Array.from({ length: pageCount }).map((_, i) => (
                    <button key={i} onClick={() => goTo(i)}
                      aria-label={`Go to testimonial ${i + 1}`}
                      aria-current={i === current ? 'true' : undefined}
                      onFocus={e => e.currentTarget.style.outline = '2px solid var(--brand-500)'}
                      onBlur={e => e.currentTarget.style.outline = 'none'}
                      style={{
                        height: 8, width: i === current ? 24 : 8, borderRadius: 4,
                        border: 'none', cursor: 'pointer', padding: 0, outline: 'none',
                        transition: 'width 0.2s, background 0.2s',
                        background: i === current ? 'var(--brand-500,#0D9E82)' : 'var(--color-border)',
                      }} />
                  ))}
                </div>
                {isRTL
                  ? <ArrowBtn onClick={goPrev} label={prevLabel} dir="prev" />
                  : <ArrowBtn onClick={goNext} label={nextLabel} dir="next" />
                }
                {!shouldReduceMotion && (
                  <button onClick={() => setIsPaused(p => !p)}
                    aria-label={isPaused ? (isRTL ? 'تشغيل' : 'Play') : (isRTL ? 'إيقاف' : 'Pause')}
                    aria-pressed={isPaused}
                    onFocus={e => e.currentTarget.style.outline = '2px solid var(--brand-500)'}
                    onBlur={e => e.currentTarget.style.outline = 'none'}
                    style={{
                      width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'var(--color-background)', border: '1px solid var(--color-border)',
                      cursor: 'pointer', color: 'var(--color-foreground)', outline: 'none',
                    }}>
                    {isPaused
                      ? <Play width={16} height={16} fill="currentColor" />
                      : <Pause width={16} height={16} fill="currentColor" />
                    }
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Next arrow — hidden on phones */}
          <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }} className="testimonials-arrow-col">
            {count > 1 && (
              isRTL
                ? <ArrowBtn onClick={goPrev} label={prevLabel} dir="prev" />
                : <ArrowBtn onClick={goNext} label={nextLabel} dir="next" />
            )}
          </div>
        </div>

        {/* Desktop dots + play/pause — below the row */}
        {count > 1 && (
          <div data-testid="desktop-controls" className="testimonials-desktop-controls"
            style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 16 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {Array.from({ length: pageCount }).map((_, i) => (
                <button key={i} onClick={() => goTo(i)}
                  aria-label={`Go to testimonial ${i + 1}`}
                  aria-current={i === current ? 'true' : undefined}
                  onFocus={e => e.currentTarget.style.outline = '2px solid var(--brand-500)'}
                  onBlur={e => e.currentTarget.style.outline = 'none'}
                  style={{
                    height: 8, width: i === current ? 24 : 8, borderRadius: 4,
                    border: 'none', cursor: 'pointer', padding: 0, outline: 'none',
                    transition: 'width 0.2s, background 0.2s',
                    background: i === current ? 'var(--brand-500,#0D9E82)' : 'var(--color-border)',
                  }} />
              ))}
            </div>
            {!shouldReduceMotion && (
              <button onClick={() => setIsPaused(p => !p)}
                aria-label={isPaused ? (isRTL ? 'تشغيل' : 'Play') : (isRTL ? 'إيقاف' : 'Pause')}
                aria-pressed={isPaused}
                onFocus={e => e.currentTarget.style.outline = '2px solid var(--brand-500)'}
                onBlur={e => e.currentTarget.style.outline = 'none'}
                style={{
                  width: 32, height: 32, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'var(--color-background)', border: '1px solid var(--color-border)',
                  cursor: 'pointer', color: 'var(--color-foreground)', outline: 'none',
                }}>
                {isPaused
                  ? <Play width={14} height={14} fill="currentColor" />
                  : <Pause width={14} height={14} fill="currentColor" />
                }
              </button>
            )}
          </div>
        )}

        {/* Logos strip — shown UNDER carousel, only if >= 2 valid logos */}
        <LogosStrip logos={logos} isRTL={isRTL} />

      </div>
    </section>
  );
}
