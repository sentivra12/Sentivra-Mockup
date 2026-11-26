/**
 * ServicesBentoGrid - Compact row-based services list
 * 
 * RADICAL REDESIGN:
 * - Single-column stacked rows (not bento grid)
 * - Each row: index + icon + title + description + tags + visual panel + arrow
 * - Custom inline SVG schematics (browser, phone, ERP modules, CRM pipeline, charts, chat)
 * - Category filters with "All" as first chip
 * - Search with 200ms debounce
 * - Desktop: 150-170px rows, 240x132px visual panels
 * - Mobile: 190-220px rows, full-width 112px panels at top
 * - IntersectionObserver entrance animation (fade-up 12px, 50ms stagger)
 * - Full RTL, light/dark themes, reduced-motion, a11y
 * - No backdrop-filter, no framer-motion on mobile, no infinite animations
 * - content-visibility:auto for below-fold rows
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, ArrowRight, Layers, Code, Database, Bot } from 'lucide-react';
import { getIcon } from '@/utils/iconMap';
import SectionHeader from '@/components/ui/SectionHeader';

// Category definitions
const categories = [
  { id: 'all', label_en: 'All', label_ar: 'الكل', icon: Layers },
  { id: 'web-mobile', label_en: 'Web & Mobile', label_ar: 'ويب وموبايل', icon: Code },
  { id: 'business', label_en: 'Business Systems', label_ar: 'أنظمة الأعمال', icon: Database },
  { id: 'ai-data', label_en: 'AI & Data', label_ar: 'ذكاء وبيانات', icon: Bot }
];

// Map service categories to filter IDs
const categoryMap = {
  'Web & Mobile': 'web-mobile',
  'Business Systems': 'business',
  'AI & Data': 'ai-data'
};

export default function ServicesBentoGrid({ 
  services = [],
  language = 'en',
  dir = 'ltr'
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const searchInputRef = useRef(null);
  const [resultCount, setResultCount] = useState(services.length);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  
  // Detect touch device
  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);
  
  // Debounce search (200ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);
  
  // "/" keyboard shortcut (not on touch devices)
  useEffect(() => {
    if (isTouchDevice) return;
    
    const handleKeyDown = (e) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isTouchDevice]);
  
  // Filter services
  const filteredServices = useMemo(() => {
    let filtered = services;
    
    if (activeCategory !== 'all') {
      filtered = filtered.filter(service => {
        const serviceCategoryId = categoryMap[service.category] || service.category;
        return serviceCategoryId === activeCategory;
      });
    }
    
    if (debouncedQuery.trim()) {
      const query = debouncedQuery.toLowerCase().trim();
      filtered = filtered.filter(service => {
        const title = (language === 'ar' && service.title_ar ? service.title_ar : service.title_en || service.title).toLowerCase();
        const shortDesc = (language === 'ar' && service.short_description_ar ? service.short_description_ar : service.short_description_en || service.short_description || '').toLowerCase();
        const category = (service.category || '').toLowerCase();
        
        return title.includes(query) || shortDesc.includes(query) || category.includes(query);
      });
    }
    
    return filtered;
  }, [services, activeCategory, debouncedQuery, language]);
  
  useEffect(() => {
    setResultCount(filteredServices.length);
  }, [filteredServices]);
  
  const eyebrowText = language === 'ar' ? 'خدماتنا' : 'OUR SERVICES';
  const headingText = language === 'ar' ? 'حلول برمجية شاملة' : 'Comprehensive Software Solutions';
  const descriptionText = language === 'ar'
    ? 'نقدم مجموعة متكاملة من الخدمات التقنية المصممة خصيصاً لتلبية احتياجات عملك وتحقيق أهدافك الرقمية'
    : 'We offer a comprehensive suite of technology services tailored to meet your business needs and achieve your digital goals';
  
  const isRTL = dir === 'rtl';
  
  return (
    <section 
      id="services-grid" 
      className="relative scroll-mt-20 py-14 sm:py-16 lg:py-20 bg-color-background dark:bg-surface"
      data-motion="services-list"
    >
      {/* Subtle grid pattern */}
      <div 
        className="absolute inset-0 opacity-[0.015] dark:opacity-[0.03]" 
        style={{
          backgroundImage: 'linear-gradient(var(--color-border) 1px, transparent 1px), linear-gradient(90deg, var(--color-border) 1px, transparent 1px)',
          backgroundSize: '48px 48px'
        }} 
      />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="mb-8 lg:mb-10">
            <SectionHeader
              eyebrow={eyebrowText}
              heading={headingText}
              description={descriptionText}
              align={isRTL ? 'right' : 'left'}
              language={language}
            />
          </div>
          
          {/* Toolbar: Category Filters + Search */}
          <div className="flex flex-col gap-4 mb-6">
            {/* Category chips with horizontal scroll on mobile */}
            <div 
              className="flex gap-2 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-2"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {categories.map(cat => {
                const CategoryIcon = cat.icon;
                const isActive = activeCategory === cat.id;
                const label = language === 'ar' ? cat.label_ar : cat.label_en;
                
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`
                      inline-flex items-center gap-2 px-4 h-9 rounded-lg font-medium transition-all whitespace-nowrap snap-start
                      ${isActive 
                        ? 'bg-brand-accent text-white' 
                        : 'bg-surface border border-border text-text-secondary hover:border-brand-accent/50 hover:text-primary'
                      }
                    `}
                    style={{ minHeight: '44px', minWidth: '44px', fontSize: '13px' }}
                    aria-pressed={isActive}
                    aria-label={`${language === 'ar' ? 'تصفية حسب' : 'Filter by'} ${label}`}
                  >
                    <CategoryIcon className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            
            {/* Search */}
            <div className="relative">
              <div className="flex items-center gap-3 px-4 h-10 rounded-lg border border-border bg-surface focus-within:ring-2 focus-within:ring-brand-accent/50 focus-within:border-brand-accent/50 transition-all">
                <Search 
                  className="w-4 h-4 text-text-muted flex-shrink-0" 
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`${language === 'ar' ? 'بحث' : 'Search'}${!isTouchDevice ? ' (/)' : ''}...`}
                  className="flex-1 bg-transparent border-none outline-none text-primary-deep dark:text-white placeholder:text-text-muted"
                  style={{ fontSize: '14.5px' }}
                  aria-label={language === 'ar' ? 'بحث الخدمات' : 'Search services'}
                  dir={dir}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-text-muted hover:text-primary transition-colors p-1"
                    style={{ minWidth: '44px', minHeight: '44px' }}
                    aria-label={language === 'ar' ? 'مسح' : 'Clear'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
          
          {/* Result count (aria-live) */}
          <div
            className="sr-only"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {language === 'ar'
              ? `تم العثور على ${resultCount} ${resultCount === 1 ? 'خدمة' : 'خدمات'}`
              : `Found ${resultCount} ${resultCount === 1 ? 'service' : 'services'}`}
          </div>
          
          {/* Services List - Single Column Rows */}
          {filteredServices.length > 0 ? (
            <div className="space-y-3">
              {filteredServices.map((service, idx) => (
                <ServiceRow
                  key={service.id}
                  service={service}
                  index={idx}
                  language={language}
                  dir={dir}
                  isRTL={isRTL}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-accent/10 mb-4">
                <Search className="w-8 h-8 text-brand-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-primary-deep dark:text-white">
                {language === 'ar' ? 'لا توجد نتائج' : 'No Results Found'}
              </h3>
              <p className="mb-6 text-text-muted" style={{ fontSize: '15px' }}>
                {searchQuery
                  ? (language === 'ar' 
                      ? `لا توجد خدمات تطابق "${searchQuery}"`
                      : `No services match "${searchQuery}"`)
                  : (language === 'ar' 
                      ? 'لا توجد خدمات في هذه الفئة'
                      : 'No services in this category')}
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="px-6 h-11 bg-brand-accent hover:bg-brand-accent-hover text-white rounded-lg font-semibold transition-colors"
                style={{ fontSize: '14.5px' }}
              >
                {language === 'ar' ? 'مسح البحث' : 'Clear Search'}
              </button>
            </div>
          )}
      </div>
    </section>
  );
}


/**
 * ServiceRow - Compact single-column row (desktop: 150-170px, mobile: 190-220px)
 * Structure: [index + icon] [title + description + tags] [visual panel + arrow]
 * Mobile: visual panel full-width at top, then content below
 */
function ServiceRow({ service, index, language, dir, isRTL }) {
  const rowRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  const IconComponent = getIcon(service.icon);
  const title = language === 'ar' && service.title_ar ? service.title_ar : service.title_en || service.title;
  const shortDesc = language === 'ar' && service.short_description_ar 
    ? service.short_description_ar 
    : service.short_description_en || service.short_description || '';
  
  //Parse features (max 3)
  const features = Array.isArray(service.features) 
    ? service.features.slice(0, 3)
    : typeof service.features === 'object' && service.features !== null
    ? Object.values(service.features).slice(0, 3)
    : [];
  
  // IntersectionObserver for entrance animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1, rootMargin: '50px' }
    );
    
    if (rowRef.current) {
      observer.observe(rowRef.current);
    }
    
    return () => observer.disconnect();
  }, [isVisible]);
  
  // Check if motion is enabled
  const motionEnabled = typeof document !== 'undefined' && 
    document.documentElement.dataset.motion !== 'calm';
  
  const entranceDelay = motionEnabled ? index * 50 : 0;
  
  return (
    <article
      ref={rowRef}
      id={service.slug}
      className="service-row group relative scroll-mt-24"
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(12px)',
        transition: `opacity 350ms ease-out ${entranceDelay}ms, transform 350ms ease-out ${entranceDelay}ms`,
        contentVisibility: 'auto',
        containIntrinsicSize: '0 170px'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link
        to={`/services/${service.slug}`}
        className="block relative bg-surface border border-border rounded-xl transition-all duration-300 hover:border-brand-accent/40 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent active:scale-[0.995]"
        style={{
          boxShadow: isHovered ? '0 2px 8px rgba(0,0,0,0.04)' : 'none'
        }}
        aria-label={title}
      >
        {/* Mobile: Visual Panel at Top */}
        <div className="block md:hidden">
          <VisualPanel 
            slug={service.slug} 
            isHovered={isHovered}
            className="w-full h-28"
          />
        </div>
        
        {/* Row Content */}
        <div className={`flex gap-4 p-4 md:p-5 ${isRTL ? 'flex-row-reverse' : ''}`}>
          {/* Left: Index + Icon (Desktop only, mobile has these in content) */}
          <div className="hidden md:flex flex-col items-center gap-2 flex-shrink-0">
            <div 
              className="font-mono text-brand-accent/60 dark:text-brand-accent-muted/60"
              style={{ 
                fontSize: '13px',
                fontVariantNumeric: 'tabular-nums',
                lineHeight: 1 
              }}
            >
              {String(index + 1).padStart(2, '0')}
            </div>
            <div className="w-11 h-11 rounded-xl bg-brand-accent/10 dark:bg-brand-accent/5 border border-brand-accent/20 flex items-center justify-center group-hover:bg-brand-accent/15 transition-colors">
              <IconComponent 
                className="w-5 h-5 text-brand-accent dark:text-brand-accent-muted" 
                strokeWidth={2}
              />
            </div>
          </div>
          
          {/* Middle: Content */}
          <div className="flex-1 min-w-0 flex flex-col justify-center gap-2">
            {/* Mobile: Index + Icon + Title on same line */}
            <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''} md:block`}>
              <div className="flex md:hidden items-center gap-2 flex-shrink-0">
                <div 
                  className="font-mono text-brand-accent/60 dark:text-brand-accent-muted/60"
                  style={{ 
                    fontSize: '13px',
                    fontVariantNumeric: 'tabular-nums'
                  }}
                >
                  {String(index + 1).padStart(2, '0')}
                </div>
                <div className="w-11 h-11 rounded-xl bg-brand-accent/10 dark:bg-brand-accent/5 border border-brand-accent/20 flex items-center justify-center">
                  <IconComponent 
                    className="w-5 h-5 text-brand-accent dark:text-brand-accent-muted" 
                    strokeWidth={2}
                  />
                </div>
              </div>
              
              <h3 
                className="font-semibold text-primary-deep dark:text-white min-w-0"
                style={{ 
                  fontSize: '18px',
                  lineHeight: 1.3
                }}
                lang={language}
                dir="auto"
              >
                {title}
              </h3>
            </div>
            
            {/* Description */}
            <p 
              className="text-text-secondary dark:text-text-muted line-clamp-2"
              style={{ 
                fontSize: language === 'ar' ? '15px' : '14.5px',
                lineHeight: language === 'ar' ? 1.8 : 1.6
              }}
              lang={language}
              dir="auto"
            >
              {shortDesc}
            </p>
            
            {/* Tags */}
            {features.length > 0 && (
              <div className={`flex flex-wrap gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                {features.map((feature, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 h-7 inline-flex items-center rounded-md bg-surface-elevated border border-border text-text-muted group-hover:border-brand-accent/30 transition-colors"
                    style={{ fontSize: '12px' }}
                    lang={language}
                    dir="auto"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            )}
          </div>
          
          {/* Right: Visual Panel + Arrow (Desktop only) */}
          <div className={`hidden md:flex items-center gap-4 flex-shrink-0 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <VisualPanel 
              slug={service.slug} 
              isHovered={isHovered}
              className="w-60 h-33"
            />
            <ArrowRight 
              className={`w-5 h-5 text-brand-accent dark:text-brand-accent-muted transition-transform duration-300 group-hover:translate-x-1 ${isRTL ? 'rotate-180 group-hover:-translate-x-1' : ''}`}
              strokeWidth={2.5}
            />
          </div>
          
          {/* Mobile: Arrow at end of title line (inline) */}
          <ArrowRight 
            className={`md:hidden w-5 h-5 text-brand-accent dark:text-brand-accent-muted flex-shrink-0 ${isRTL ? 'rotate-180' : ''}`}
            strokeWidth={2.5}
          />
        </div>
      </Link>
      
      {/* CSS fallback for entrance (1.5s delay ensures final state) */}
      <style jsx>{`
        @media (prefers-reduced-motion: reduce) {
          .service-row {
            opacity: 1 !important;
            transform: none !important;
          }
        }
        @keyframes ensure-visible {
          to { opacity: 1; transform: translateY(0); }
        }
        .service-row {
          animation: ensure-visible 0s 1.5s forwards;
        }
      `}</style>
    </article>
  );
}

/**
 * VisualPanel - Dark emerald panel with inline SVG schematic
 * Lightweight <2KB per visual, currentColor-based
 */
function VisualPanel({ slug, isHovered, className }) {
  const getVisualType = (slug = '') => {
    const s = slug.toLowerCase();
    if (s.includes('web')) return 'web';
    if (s.includes('mobile') || s.includes('app')) return 'mobile';
    if (s.includes('erp')) return 'erp';
    if (s.includes('crm')) return 'crm';
    if (s.includes('data') || s.includes('analysis') || s.includes('business-intelligence') || s.includes('bi')) return 'data';
    if (s.includes('ai') || s.includes('chat') || s.includes('bot')) return 'ai';
    return 'generic';
  };
  
  const type = getVisualType(slug);
  
  return (
    <div 
      className={`relative rounded-xl overflow-hidden ${className}`}
      style={{
        background: 'linear-gradient(135deg, rgb(4, 77, 64) 0%, rgb(6, 95, 70) 100%)',
        backgroundImage: `
          linear-gradient(135deg, rgb(4, 77, 64) 0%, rgb(6, 95, 70) 100%),
          repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(16, 185, 129, 0.03) 2px, rgba(16, 185, 129, 0.03) 4px),
          repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(16, 185, 129, 0.03) 2px, rgba(16, 185, 129, 0.03) 4px)
        `,
        border: '1px solid rgba(16, 185, 129, 0.25)'
      }}
      aria-hidden="true"
    >
      <div className="absolute inset-0 p-4 flex items-center justify-center">
        {type === 'web' && <WebVisual isHovered={isHovered} />}
        {type === 'mobile' && <MobileVisual isHovered={isHovered} />}
        {type === 'erp' && <ERPVisual isHovered={isHovered} />}
        {type === 'crm' && <CRMVisual isHovered={isHovered} />}
        {type === 'data' && <DataVisual isHovered={isHovered} />}
        {type === 'ai' && <AIVisual isHovered={isHovered} />}
        {type === 'generic' && <GenericVisual isHovered={isHovered} />}
      </div>
    </div>
  );
}

// Lightweight SVG schematics (each <2KB)

function WebVisual({ isHovered }) {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full">
      <rect x="10" y="10" width="180" height="100" rx="4" fill="none" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1.5" />
      <rect x="10" y="10" width="180" height="20" rx="4" fill="rgba(16, 185, 129, 0.15)" />
      <circle cx="20" cy="20" r="3" fill="rgba(16, 185, 129, 0.5)" />
      <circle cx="30" cy="20" r="3" fill="rgba(16, 185, 129, 0.5)" />
      <circle cx="40" cy="20" r="3" fill="rgba(16, 185, 129, 0.5)" />
      <rect x="20" y="40" width="160" height="30" rx="2" fill="rgba(16, 185, 129, 0.2)" />
      <rect x="20" y="78" width="70" height="24" rx="2" fill="rgba(16, 185, 129, 0.15)" />
      <rect x="98" y="78" width="82" height="24" rx="2" fill="rgba(16, 185, 129, 0.15)" />
      <text x="170" y="97" fill="rgba(255, 255, 255, 0.6)" fontSize="14" fontFamily="monospace" style={{ transform: isHovered ? 'translateX(2px)' : 'none', transition: 'transform 300ms' }}>&lt;/&gt;</text>
    </svg>
  );
}

function MobileVisual({ isHovered }) {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full">
      <rect x="60" y="10" width="50" height="100" rx="6" fill="none" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="1.5" />
      <rect x="65" y="18" width="40" height="84" rx="2" fill="rgba(16, 185, 129, 0.1)" />
      <rect x="68" y="22" width="34" height="12" rx="1" fill="rgba(16, 185, 129, 0.25)" />
      <rect x="68" y="38" width="34" height="18" rx="2" fill="rgba(16, 185, 129, 0.2)" />
      <rect x="68" y="60" width="34" height="18" rx="2" fill="rgba(16, 185, 129, 0.2)" />
      <rect x="68" y="82" width="34" height="12" rx="1" fill="rgba(16, 185, 129, 0.15)" />
      <rect x="90" y="20" width="45" height="90" rx="5" fill="none" stroke="rgba(16, 185, 129, 0.25)" strokeWidth="1.2" style={{ transform: isHovered ? 'translateX(4px) translateY(4px)' : 'translateX(2px) translateY(2px)', transition: 'transform 300ms' }} />
      <circle cx="82" cy="102" r="3" fill="rgba(16, 185, 129, 0.3)" />
    </svg>
  );
}

function ERPVisual({ isHovered }) {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full">
      <rect x="40" y="20" width="30" height="30" rx="3" fill="rgba(16, 185, 129, 0.2)" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="1" />
      <rect x="85" y="20" width="30" height="30" rx="3" fill="rgba(16, 185, 129, 0.2)" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="1" />
      <rect x="130" y="20" width="30" height="30" rx="3" fill="rgba(16, 185, 129, 0.2)" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="1" />
      <rect x="40" y="70" width="30" height="30" rx="3" fill="rgba(16, 185, 129, 0.2)" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="1" />
      <rect x="85" y="70" width="30" height="30" rx="3" fill="rgba(16, 185, 129, 0.2)" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="1" />
      <rect x="130" y="70" width="30" height="30" rx="3" fill="rgba(16, 185, 129, 0.2)" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="1" />
      <circle cx="100" cy="60" r="8" fill="rgba(16, 185, 129, 0.3)" stroke="rgba(16, 185, 129, 0.6)" strokeWidth="1.5" style={{ transform: isHovered ? 'scale(1.1)' : 'scale(1)', transformOrigin: '100px 60px', transition: 'transform 300ms' }} />
      <line x1="55" y1="50" x2="93" y2="58" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" />
      <line x1="100" y1="52" x2="100" y2="20" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" />
      <line x1="107" y1="58" x2="145" y2="50" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" />
      <line x1="55" y1="70" x2="93" y2="62" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" />
      <line x1="107" y1="62" x2="145" y2="70" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" />
    </svg>
  );
}

function CRMVisual({ isHovered }) {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full">
      <rect x="20" y="30" width="40" height="70" rx="2" fill="none" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" />
      <rect x="80" y="30" width="40" height="70" rx="2" fill="none" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" />
      <rect x="140" y="30" width="40" height="70" rx="2" fill="none" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" />
      <rect x="25" y="40" width="30" height="20" rx="2" fill="rgba(16, 185, 129, 0.2)" />
      <rect x="25" y="65" width="30" height="20" rx="2" fill="rgba(16, 185, 129, 0.15)" />
      <rect x="85" y="40" width="30" height="20" rx="2" fill="rgba(16, 185, 129, 0.25)" style={{ transform: isHovered ? 'translateY(-2px)' : 'none', transition: 'transform 300ms' }}>
        <circle cx="90" cy="45" r="2" fill="rgba(255, 255, 255, 0.5)" />
      </rect>
      <rect x="145" y="40" width="30" height="20" rx="2" fill="rgba(16, 185, 129, 0.15)" />
      <text x="30" y="25" fill="rgba(255, 255, 255, 0.4)" fontSize="8" fontWeight="600">LEADS</text>
      <text x="88" y="25" fill="rgba(255, 255, 255, 0.4)" fontSize="8" fontWeight="600">ACTIVE</text>
      <text x="148" y="25" fill="rgba(255, 255, 255, 0.4)" fontSize="8" fontWeight="600">CLOSED</text>
    </svg>
  );
}

function DataVisual({ isHovered }) {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full">
      <line x1="30" y1="20" x2="30" y2="100" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="1.5" />
      <line x1="30" y1="100" x2="180" y2="100" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="1.5" />
      <rect x="45" y="70" width="20" height="30" rx="1" fill="rgba(16, 185, 129, 0.3)" style={{ transform: isHovered ? 'scaleY(1.1)' : 'scaleY(1)', transformOrigin: '55px 100px', transition: 'transform 300ms' }} />
      <rect x="75" y="45" width="20" height="55" rx="1" fill="rgba(16, 185, 129, 0.35)" style={{ transform: isHovered ? 'scaleY(1.1)' : 'scaleY(1)', transformOrigin: '85px 100px', transition: 'transform 300ms' }} />
      <rect x="105" y="55" width="20" height="45" rx="1" fill="rgba(16, 185, 129, 0.3)" style={{ transform: isHovered ? 'scaleY(1.1)' : 'scaleY(1)', transformOrigin: '115px 100px', transition: 'transform 300ms' }} />
      <rect x="135" y="30" width="20" height="70" rx="1" fill="rgba(16, 185, 129, 0.4)" style={{ transform: isHovered ? 'scaleY(1.1)' : 'scaleY(1)', transformOrigin: '145px 100px', transition: 'transform 300ms' }} />
      <polyline points="55,70 85,45 115,55 145,30" fill="none" stroke="rgba(134, 239, 172, 0.6)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="145" cy="30" r="4" fill="rgba(16, 185, 129, 0.8)" stroke="rgba(255, 255, 255, 0.5)" strokeWidth="1.5" />
    </svg>
  );
}

function AIVisual({ isHovered }) {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full">
      <rect x="30" y="40" width="70" height="30" rx="15" fill="rgba(16, 185, 129, 0.2)" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="1" />
      <rect x="100" y="60" width="70" height="30" rx="15" fill="rgba(16, 185, 129, 0.15)" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" />
      <circle cx="45" cy="55" r="2" fill="rgba(16, 185, 129, 0.5)" style={{ opacity: isHovered ? 0.3 : 0.5, transition: 'opacity 300ms 0ms' }} />
      <circle cx="55" cy="55" r="2" fill="rgba(16, 185, 129, 0.5)" style={{ opacity: isHovered ? 0.3 : 0.5, transition: 'opacity 300ms 100ms' }} />
      <circle cx="65" cy="55" r="2" fill="rgba(16, 185, 129, 0.5)" style={{ opacity: isHovered ? 0.3 : 0.5, transition: 'opacity 300ms 200ms' }} />
      <path d="M 180 25 L 185 20 M 180 25 L 175 20 M 180 25 L 180 18 M 180 25 L 185 30" stroke="rgba(134, 239, 172, 0.6)" strokeWidth="1.5" strokeLinecap="round" fill="none" style={{ opacity: isHovered ? 1 : 0.6, transform: isHovered ? 'scale(1.15)' : 'scale(1)', transformOrigin: '180px 25px', transition: 'all 300ms' }} />
    </svg>
  );
}

function GenericVisual({ isHovered }) {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full">
      <rect x="60" y="30" width="80" height="60" rx="4" fill="none" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1.5" style={{ transform: isHovered ? 'scale(1.05)' : 'scale(1)', transformOrigin: '100px 60px', transition: 'transform 300ms' }} />
      <circle cx="100" cy="60" r="15" fill="rgba(16, 185, 129, 0.2)" stroke="rgba(16, 185, 129, 0.5)" strokeWidth="1.5" />
      <line x1="85" y1="60" x2="70" y2="45" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" />
      <line x1="115" y1="60" x2="130" y2="45" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" />
      <line x1="85" y1="60" x2="70" y2="75" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" />
      <line x1="115" y1="60" x2="130" y2="75" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" />
    </svg>
  );
}
