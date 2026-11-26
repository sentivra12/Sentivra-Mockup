import React, { useEffect, useRef, useMemo } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronRight, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/i18n/useTranslation';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import InverseSurface from './InverseSurface';

/**
 * PremiumHero - Compact cinematic hero for Services and other pages
 * 
 * Features:
 * - Inverse dark surface (stays dark in both themes)
 * - Aurora gradient glow with grain texture
 * - Faint grid with radial mask
 * - Services constellation with parallax on desktop
 * - Horizontal scrollable chips on mobile
 * - Breadcrumb with structured data
 * - Eyebrow pill label
 * - Gradient accent words in title
 * - Smooth scroll to anchor support
 * - Full RTL support
 * 
 * Props:
 * @param {Array} breadcrumbs - [{label, href}]
 * @param {String} label - Eyebrow text
 * @param {String} title - Main headline
 * @param {String} titleAccent - Highlighted word(s) with gradient
 * @param {String} description - Paragraph text
 * @param {Object} primaryButton - {label, href, onClick}
 * @param {Object} secondaryButton - {label, href, onClick}
 * @param {String} backgroundImageUrl - Optional background overlay image
 * @param {Array} constellationItems - Service items for floating chips [{icon, name, id}]
 * @param {Number} height - Hero height (default 560 on desktop, auto on mobile)
 */
const PremiumHero = ({
  breadcrumbs = [],
  label,
  title,
  titleAccent,
  description,
  primaryButton,
  secondaryButton,
  backgroundImageUrl,
  constellationItems = [],
  height = 560,
}) => {
  const { t, language } = useTranslation();
  const isRTL = language === 'ar';
  const { allowHeavy, allowLoop } = useMotionPreference();
  
  // Fallbacks for missing content
  const isDev = import.meta.env.DEV;
  const safeLabel = label || '';
  const safeTitle = title || '';
  const safeTitleAccent = titleAccent || '';
  const safeDescription = description || '';
  const safePrimaryButton = primaryButton?.label ? primaryButton : null;
  const safeSecondaryButton = secondaryButton?.label ? secondaryButton : null;
  
  // Dev warnings in useEffect (not on every render)
  useEffect(() => {
    if (isDev) {
      if (!label) console.warn('[PremiumHero] Missing prop: label');
      if (!title) console.warn('[PremiumHero] Missing prop: title');
      if (!description) console.warn('[PremiumHero] Missing prop: description');
      if (primaryButton && !primaryButton.label) console.warn('[PremiumHero] Primary button has no label');
      if (secondaryButton && !secondaryButton.label) console.warn('[PremiumHero] Secondary button has no label');
    }
  }, [isDev, label, title, description, primaryButton, secondaryButton]);

  const containerRef = useRef(null);

  // Parallax mouse tracking (desktop only, disabled in calm mode)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { damping: 50, stiffness: 100 });
  const smoothMouseY = useSpring(mouseY, { damping: 50, stiffness: 100 });
  
  // Apply parallax transform to constellation (small subtle movement)
  const constellationX = useTransform(smoothMouseX, (value) => value * 0.3);
  const constellationY = useTransform(smoothMouseY, (value) => value * 0.3);

  const handleMouseMove = (e) => {
    if (!allowHeavy || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / 25;
    const y = (e.clientY - rect.top - rect.height / 2) / 25;
    
    mouseX.set(x);
    mouseY.set(y);
  };

  // Unified link/button click handler
  const handleClick = (e, href, onClick) => {
    // Handle anchor links with smooth scroll
    if (href?.startsWith('#')) {
      e.preventDefault();
      const targetId = href.slice(1);
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: allowHeavy ? 'smooth' : 'auto' });
        // Move focus for accessibility
        element.setAttribute('tabindex', '-1');
        element.focus();
      }
    }
    if (onClick) onClick(e);
  };

  // Unified button/link wrapper
  const ButtonWrapper = ({ button, variant = 'default' }) => {
    if (!button) return null;
    
    const isExternal = button.href?.startsWith('http');
    const isAnchor = button.href?.startsWith('#');
    const isInternal = button.href && !isExternal && !isAnchor;
    
    const buttonClasses = variant === 'default'
      ? 'bg-inverse-accent hover:bg-inverse-accent/90 text-inverse-bg font-semibold px-8 py-6 text-base rounded-lg group shadow-lg hover:shadow-xl transition-all'
      : 'border-2 border-inverse-accent/50 hover:border-inverse-accent text-inverse-fg hover:bg-inverse-accent/10 font-semibold px-8 py-6 text-base rounded-lg group backdrop-blur-sm shadow-md';
    
    const arrowClasses = `h-5 w-5 transition-transform ${
      isRTL 
        ? 'me-2 rotate-180 group-hover:-translate-x-1' 
        : 'ms-2 group-hover:translate-x-1'
    }`;

    const content = (
      <>
        {button.label}
        <ArrowRight className={arrowClasses} />
      </>
    );

    if (isExternal) {
      return (
        <Button
          size="lg"
          variant={variant === 'default' ? 'default' : 'outline'}
          onClick={(e) => handleClick(e, button.href, button.onClick)}
          asChild
          className={buttonClasses}
        >
          <a href={button.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center">
            {content}
          </a>
        </Button>
      );
    }

    if (isInternal) {
      return (
        <Button
          size="lg"
          variant={variant === 'default' ? 'default' : 'outline'}
          asChild
          className={buttonClasses}
        >
          <Link to={button.href} className="inline-flex items-center">
            {content}
          </Link>
        </Button>
      );
    }

    // Anchor or onClick only
    return (
      <Button
        size="lg"
        variant={variant === 'default' ? 'default' : 'outline'}
        onClick={(e) => handleClick(e, button.href, button.onClick)}
        className={buttonClasses}
      >
        {content}
      </Button>
    );
  };

  // Breadcrumb JSON-LD (memoized, guard window access)
  const breadcrumbJsonLd = useMemo(() => {
    if (breadcrumbs.length === 0) return null;
    
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      'itemListElement': breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'name': crumb.label,
        ...(crumb.href && typeof window !== 'undefined' && { 
          'item': `${window.location.origin}${crumb.href}` 
        }),
      })),
    };
  }, [breadcrumbs]);

  return (
    <InverseSurface 
      as="section" 
      withTopGlow={false} 
      withGrid={true}
      className="relative lg:min-h-[560px]"
    >
      {/* Optional background image with heavy overlay */}
      {backgroundImageUrl && (
        <div className="absolute inset-0 opacity-10 pointer-events-none" aria-hidden="true">
          <img
            src={backgroundImageUrl}
            alt=""
            className="w-full h-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-inverse-bg via-inverse-bg/90 to-inverse-bg" />
        </div>
      )}

      {/* Aurora glow - brand emerald */}
      <div 
        className="absolute inset-0 opacity-30 pointer-events-none"
        aria-hidden="true"
        style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(16, 185, 129, 0.25), transparent 70%)',
        }}
      />

      {/* Grain texture - very subtle */}
      <div 
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '200px',
        }}
      />

      {/* Main content */}
      <div 
        ref={containerRef}
        onMouseMove={handleMouseMove}
        className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 lg:py-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left: Text Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: allowHeavy ? 0.6 : 0.3 }}
            className={isRTL ? 'lg:order-2' : ''}
          >
            {/* Breadcrumb - JSON-LD only (no microdata) */}
            {breadcrumbs.length > 0 && (
              <nav 
                className="flex items-center text-sm text-inverse-fg-muted mb-4"
                aria-label="Breadcrumb"
              >
                <ol className="flex items-center gap-2">
                  {breadcrumbs.map((crumb, index) => (
                    <li key={index} className="flex items-center">
                      {index > 0 && (
                        <ChevronRight 
                          className={`h-4 w-4 mx-2 text-inverse-fg-subtle ${isRTL ? 'rotate-180' : ''}`} 
                          aria-hidden="true"
                        />
                      )}
                      {crumb.href ? (
                        <Link
                          to={crumb.href}
                          className="hover:text-inverse-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inverse-accent rounded px-1"
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span className="text-inverse-fg font-medium">
                          {crumb.label}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            {/* Eyebrow pill - no uppercase for Arabic */}
            {safeLabel && (
              <div className="mb-6">
                <span className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-inverse-accent/15 border border-inverse-accent/30 text-inverse-accent text-sm font-bold backdrop-blur-sm shadow-sm ${isRTL ? 'normal-case tracking-normal' : 'uppercase tracking-wider'}`}>
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  {safeLabel}
                </span>
              </div>
            )}

            {/* Title with gradient accent - better line-height for Arabic */}
            {safeTitle && (
              <h1 className={`text-4xl md:text-5xl lg:text-6xl font-bold text-inverse-fg mb-6 ${isRTL ? 'leading-[1.4]' : 'leading-[1.15]'}`}>
                {safeTitle}
                {safeTitleAccent && (
                  <>
                    {' '}
                    <span 
                      className={`bg-gradient-to-r from-inverse-accent via-brand-400 to-brand-300 ${isRTL ? 'rtl:bg-gradient-to-l' : ''} bg-clip-text text-transparent relative inline-block`}
                      style={{ paddingBottom: '0.1em' }}
                    >
                      {safeTitleAccent}
                      {/* Underline accent */}
                      <span 
                        className={`absolute bottom-0 ${isRTL ? 'right-0 left-0' : 'left-0 right-0'} h-1 bg-gradient-to-r ${isRTL ? 'rtl:bg-gradient-to-l' : ''} from-inverse-accent/40 via-brand-400/40 to-brand-300/40 rounded-full`} 
                        aria-hidden="true" 
                      />
                    </span>
                  </>
                )}
              </h1>
            )}

            {/* Description - use inverse-fg-muted token */}
            {safeDescription && (
              <p className="text-lg md:text-xl text-inverse-fg-muted leading-relaxed mb-10 max-w-2xl">
                {safeDescription}
              </p>
            )}

            {/* Buttons */}
            {(safePrimaryButton || safeSecondaryButton) && (
              <div className="flex flex-col sm:flex-row gap-4">
                <ButtonWrapper button={safePrimaryButton} variant="default" />
                <ButtonWrapper button={safeSecondaryButton} variant="outline" />
              </div>
            )}
          </motion.div>

          {/* Right: Constellation (desktop) or horizontal chips (mobile) */}
          <div className={`relative ${isRTL ? 'lg:order-1' : ''}`}>
            {/* Desktop: Floating constellation */}
            <motion.div
              className="hidden lg:block relative aspect-square w-full max-w-md mx-auto"
              initial={allowHeavy ? { opacity: 0, scale: 0.9 } : { opacity: 1, scale: 1 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: allowHeavy ? 0.8 : 0 , delay: allowHeavy ? 0.2 : 0 }}
              style={allowHeavy ? { x: constellationX, y: constellationY } : {}}
              aria-hidden={constellationItems.every(item => !item.id)}
            >
              {/* Center mark - Sentivra S */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-28 h-28 rounded-2xl bg-inverse-fg/5 backdrop-blur-md border border-inverse-border-subtle flex items-center justify-center shadow-2xl hover:bg-inverse-fg/10 transition-all">
                  <svg width="56" height="56" viewBox="0 0 100 100" fill="none" className="text-inverse-accent" aria-hidden="true">
                    <path 
                      d="M 50 15 C 65 15, 75 25, 75 40 C 75 50, 70 55, 60 57 C 70 59, 75 64, 75 74 C 75 89, 65 99, 50 99 C 35 99, 25 89, 25 74 L 35 74 C 35 83, 41 89, 50 89 C 59 89, 65 83, 65 74 C 65 67, 61 63, 50 63 L 50 53 C 61 53, 65 49, 65 42 C 65 33, 59 25, 50 25 C 41 25, 35 31, 35 40 L 25 40 C 25 25, 35 15, 50 15 Z"
                      fill="currentColor"
                      opacity="0.9"
                    />
                  </svg>
                </div>
              </div>

              {/* Orbit rings */}
              <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="32.5" fill="none" stroke="currentColor" strokeWidth="0.3" className="text-inverse-fg-subtle" strokeDasharray="1.5 1.5" />
                <circle cx="50" cy="50" r="47.5" fill="none" stroke="currentColor" strokeWidth="0.3" className="text-inverse-fg-subtle" strokeDasharray="1.5 1.5" />
                {/* Connection dots */}
                <circle cx="50" cy="2.5" r="0.5" fill="currentColor" className="text-inverse-accent" opacity="0.5" />
                <circle cx="97.5" cy="50" r="0.5" fill="currentColor" className="text-inverse-accent" opacity="0.5" />
                <circle cx="50" cy="97.5" r="0.5" fill="currentColor" className="text-inverse-accent" opacity="0.5" />
                <circle cx="2.5" cy="50" r="0.5" fill="currentColor" className="text-inverse-accent" opacity="0.5" />
              </svg>

              {/* Floating service chips - positioned on orbit */}
              {constellationItems.slice(0, 6).map((item, index) => {
                const totalItems = Math.min(constellationItems.length, 6);
                // Distribute evenly around circle, starting from top
                const angle = (index / totalItems) * Math.PI * 2 - Math.PI / 2;
                // Alternate between inner (32.5%) and outer (47.5%) radius
                const radius = index % 2 === 0 ? 32.5 : 47.5;
                // Convert to percentages (viewBox is 100x100)
                const x = 50 + Math.cos(angle) * radius;
                const y = 50 + Math.sin(angle) * radius;

                const Icon = item.icon;
                const isLink = !!item.id;

                const chipContent = (
                  <motion.div
                    animate={allowLoop ? { y: [0, -10, 0] } : {}}
                    transition={{
                      duration: 3 + index * 0.3,
                      repeat: allowLoop ? Infinity : 0,
                      ease: 'easeInOut',
                    }}
                    className={`min-w-[10rem] max-w-[14rem] h-14 rounded-xl bg-inverse-fg/15 backdrop-blur-md border border-inverse-border shadow-lg transition-all ${
                      isLink ? 'hover:shadow-xl hover:bg-inverse-fg/20 hover:border-inverse-accent/40 hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inverse-accent' : ''
                    } flex items-center justify-center px-4`}
                  >
                    <div className="flex items-center gap-3">
                      {Icon && <Icon className="h-6 w-6 text-inverse-accent flex-shrink-0" strokeWidth={2} aria-hidden="true" />}
                      <span className="text-sm font-bold text-inverse-fg whitespace-nowrap truncate">
                        {item.name}
                      </span>
                    </div>
                  </motion.div>
                );

                return (
                  <motion.div
                    key={item.id || index}
                    className="absolute"
                    initial={allowHeavy ? { opacity: 0, scale: 0 } : { opacity: 1, scale: 1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: allowHeavy ? 0.8 : 0,
                      delay: allowHeavy ? 0.4 + index * 0.1 : 0,
                      type: allowHeavy ? 'spring' : 'tween',
                      stiffness: 100,
                    }}
                    style={{
                      left: `${x}%`,
                      top: `${y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    {isLink ? (
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => handleClick(e, `#${item.id}`, null)}
                        className="block"
                      >
                        {chipContent}
                      </a>
                    ) : (
                      chipContent
                    )}
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Mobile: Horizontal scrollable chips */}
            <motion.div
              initial={allowHeavy ? { opacity: 0, y: 20 } : { opacity: 1, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: allowHeavy ? 0.6 : 0, delay: allowHeavy ? 0.3 : 0 }}
              className="lg:hidden overflow-x-auto scrollbar-hide -mx-4 sm:-mx-6 px-4 sm:px-6 scroll-smooth"
              style={{
                scrollSnapType: 'x mandatory',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              <div className="flex gap-3 pb-2">
                {constellationItems.map((item, index) => {
                  const Icon = item.icon;
                  const isLink = !!item.id;

                  const chipContent = (
                    <div
                      className={`flex-shrink-0 h-14 px-5 rounded-xl bg-inverse-fg/15 backdrop-blur-md border border-inverse-border shadow-lg flex items-center ${
                        isLink ? 'active:bg-inverse-fg/20' : ''
                      }`}
                      style={{ scrollSnapAlign: 'start' }}
                    >
                      <div className="flex items-center gap-3">
                        {Icon && <Icon className="h-6 w-6 text-inverse-accent flex-shrink-0" strokeWidth={2} aria-hidden="true" />}
                        <span className="text-sm font-bold text-inverse-fg whitespace-nowrap">
                          {item.name}
                        </span>
                      </div>
                    </div>
                  );

                  return isLink ? (
                    <a
                      key={item.id || index}
                      href={`#${item.id}`}
                      onClick={(e) => handleClick(e, `#${item.id}`, null)}
                      className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inverse-accent rounded-xl"
                    >
                      {chipContent}
                    </a>
                  ) : (
                    <div key={item.id || index}>
                      {chipContent}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Smooth fade at bottom */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-inverse-bg/80 to-transparent pointer-events-none" 
        aria-hidden="true" 
      />

      {/* Structured data for breadcrumb - JSON-LD only */}
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}
    </InverseSurface>
  );
};

export default PremiumHero;
