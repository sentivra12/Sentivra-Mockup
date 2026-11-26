/**
 * ServicesBentoGridPremium - Premium tech-company services showcase
 * 
 * ENTERPRISE REDESIGN:
 * Desktop: Left numbered list (01-06) → Right sticky preview panel with crossfade
 * Mobile: Traditional cards with visual at top
 * Glass cards + gradient borders + CSS border beam on hover
 * Typography: Inter body, JetBrains Mono indices, IBM Plex Sans Arabic
 * Performance: content-visibility:auto, CSS-only animations, single IntersectionObserver
 * Targets: Lighthouse ≥90, CLS <0.05, LCP <2.5s
 */

import React, { useState, useEffect, useRef, useMemo, Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, ArrowRight, Layers, Code, Database, Bot } from 'lucide-react';
import { getIcon } from '@/utils/iconMap';
import { getServiceVisual } from '@/components/services/visuals/ServiceVisuals';
import SectionHeader from '@/components/ui/SectionHeader';

const categories = [
  { id: 'all', label_en: 'All', label_ar: 'الكل', icon: Layers },
  { id: 'web-mobile', label_en: 'Web & Mobile', label_ar: 'ويب وموبايل', icon: Code },
  { id: 'business', label_en: 'Business Systems', label_ar: 'أنظمة الأعمال', icon: Database },
  { id: 'ai-data', label_en: 'AI & Data', label_ar: 'ذكاء وبيانات', icon: Bot }
];

const categoryMap = {
  'Web & Mobile': 'web-mobile',
  'Business Systems': 'business',
  'AI & Data': 'ai-data'
};

export default function ServicesBentoGridPremium({ 
  services = [],
  language = 'en',
  dir = 'ltr'
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [activePreview, setActivePreview] = useState(0);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const searchInputRef = useRef(null);
  const previewRef = useRef(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  
  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);
  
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
        return title.includes(query) || shortDesc.includes(query);
      });
    }
    
    return filtered;
  }, [services, activeCategory, debouncedQuery, language]);
  
  useEffect(() => {
    if (hoveredIndex !== null && hoveredIndex < filteredServices.length) {
      setActivePreview(hoveredIndex);
      setAutoAdvance(false);
    }
  }, [hoveredIndex, filteredServices.length]);
  
  // Auto-advance carousel
  useEffect(() => {
    if (!autoAdvance || filteredServices.length === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    
    const interval = setInterval(() => {
      setActivePreview(prev => (prev + 1) % filteredServices.length);
    }, 6000);
    
    return () => clearInterval(interval);
  }, [autoAdvance, filteredServices.length]);
  
  // Pause auto-advance when preview is not visible
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsPreviewVisible(entry.isIntersecting);
        if (!entry.isIntersecting) setAutoAdvance(false);
      },
      { threshold: 0.3 }
    );
    
    if (previewRef.current) {
      observer.observe(previewRef.current);
    }
    
    return () => observer.disconnect();
  }, []);
  
  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActivePreview(prev => Math.min(prev + 1, filteredServices.length - 1));
        setAutoAdvance(false);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActivePreview(prev => Math.max(prev - 1, 0));
        setAutoAdvance(false);
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [filteredServices.length]);
  
  const eyebrowText = language === 'ar' ? 'خدماتنا' : 'OUR SERVICES';
  const headingText = language === 'ar' ? 'حلول برمجية شاملة' : 'Comprehensive Software Solutions';
  const descriptionText = language === 'ar'
    ? 'نقدم مجموعة متكاملة من الخدمات البرمجية المصممة لتحقيق أهدافك الرقمية'
    : 'We offer a comprehensive suite of software services designed to achieve your digital goals';
  const searchPlaceholder = language === 'ar' ? `ابحث عن خدمة${!isTouchDevice ? ' (/)' : ''}...` : `Search services${!isTouchDevice ? ' (/)' : ''}...`;
  const noResultsText = language === 'ar' ? 'لا توجد نتائج' : 'No services found';
  const resultCountText = language === 'ar' 
    ? `${filteredServices.length} ${filteredServices.length === 1 ? 'خدمة' : 'خدمات'}`
    : `${filteredServices.length} ${filteredServices.length === 1 ? 'service' : 'services'}`;
  
  return (
    <section className="relative py-16 sm:py-20 lg:py-28 bg-background">
      <div className="absolute inset-0 opacity-[0.015] dark:opacity-[0.03]" style={{
        backgroundImage: 'radial-gradient(circle at center, rgba(13,158,130,0.4) 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }} />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow={eyebrowText}
          heading={headingText}
          description={descriptionText}
          align="center"
          language={language}
          className="mb-10"
        />
        
        <div className={`flex flex-col sm:flex-row gap-3 mb-10 items-start sm:items-center ${dir === 'rtl' ? 'sm:flex-row-reverse' : ''}`}>
          <div className="flex-1 w-full sm:max-w-md relative">
            <Search className={`absolute top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted pointer-events-none ${dir === 'rtl' ? 'right-3.5' : 'left-3.5'}`} />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className={`w-full h-11 ${dir === 'rtl' ? 'pr-11 pl-10' : 'pl-11 pr-10'} bg-surface border border-border rounded-xl text-foreground placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-main/30 transition-all`}
              style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontSize: '14px' }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className={`absolute top-1/2 -translate-y-1/2 ${dir === 'rtl' ? 'left-2' : 'right-2'} p-1.5 hover:bg-surface-raised rounded-lg transition-colors`}
                aria-label={language === 'ar' ? 'مسح البحث' : 'Clear search'}
              >
                <X className="w-4 h-4 text-text-muted" />
              </button>
            )}
          </div>
          
          <div className={`flex items-center gap-2 overflow-x-auto scrollbar-hide w-full sm:w-auto ${dir === 'rtl' ? 'flex-row-reverse' : ''}`} style={{ scrollSnapType: 'x mandatory' }}>
            {categories.map((cat) => {
              const CategoryIcon = cat.icon;
              const isActive = activeCategory === cat.id;
              const count = isActive ? filteredServices.length : services.filter(s => {
                const serviceCategoryId = categoryMap[s.category] || s.category;
                return cat.id === 'all' || serviceCategoryId === cat.id;
              }).length;
              
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-2 px-3.5 h-11 rounded-xl font-medium text-sm whitespace-nowrap transition-all flex-shrink-0 ${
                    isActive
                      ? 'bg-brand-main text-white shadow-lg shadow-brand-main/25'
                      : 'bg-surface border border-border text-text-muted hover:border-brand-main/40 hover:text-foreground'
                  }`}
                  style={{ 
                    scrollSnapAlign: 'start',
                    fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif'
                  }}
                  aria-pressed={isActive}
                >
                  <CategoryIcon className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
                  <span>{language === 'ar' ? cat.label_ar : cat.label_en}</span>
                  <span className={`font-mono text-xs font-semibold px-1.5 py-0.5 rounded ${isActive ? 'bg-white/20' : 'bg-brand-main/10 text-brand-main'}`} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px' }}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          
          <span className="hidden sm:inline-block font-mono text-xs text-text-muted whitespace-nowrap ms-auto" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            {resultCountText}
          </span>
        </div>
        
        {filteredServices.length === 0 ? (
          <div className="text-center py-16">
            <Layers className="w-16 h-16 mx-auto mb-4 text-text-muted/30" />
            <p className="text-text-muted text-lg" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
              {noResultsText}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden lg:grid lg:grid-cols-[5fr_7fr] lg:gap-10 lg:items-stretch">
              <div className="space-y-2.5 min-h-[520px]">
                {filteredServices.map((service, index) => (
                  <ServiceListItem
                    key={service.id}
                    service={service}
                    index={index}
                    totalCount={filteredServices.length}
                    language={language}
                    dir={dir}
                    isActive={activePreview === index}
                    onHover={() => {
                      setHoveredIndex(index);
                      setAutoAdvance(false);
                    }}
                    onLeave={() => setHoveredIndex(null)}
                    onClick={() => {
                      setActivePreview(index);
                      setAutoAdvance(false);
                    }}
                  />
                ))}
              </div>
              
              <div ref={previewRef} className="sticky top-24 h-fit min-h-[520px]">
                <ServicePreviewPanel
                  service={filteredServices[activePreview]}
                  index={activePreview}
                  totalCount={filteredServices.length}
                  language={language}
                  dir={dir}
                  isActive={isPreviewVisible && autoAdvance}
                />
              </div>
            </div>
            
            <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-6">
              {filteredServices.map((service, index) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  index={index}
                  language={language}
                  dir={dir}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function ServiceListItem({ service, index, totalCount, language, dir, isActive, onHover, onLeave, onClick }) {
  const Icon = getIcon(service.slug || service.icon_name);
  const title = language === 'ar' && service.title_ar ? service.title_ar : service.title_en || service.title;
  const shortDesc = language === 'ar' && service.short_description_ar ? service.short_description_ar : service.short_description_en || service.short_description || '';
  
  const features = Array.isArray(service.features) 
    ? service.features.slice(0, 3)
    : typeof service.features === 'object' && service.features !== null
    ? Object.values(service.features).filter(f => f && typeof f === 'string').slice(0, 3)
    : [];
  
  const extraCount = features.length > 3 ? features.length - 3 : 0;
  
  return (
    <Link
      to={`/services/${service.slug}`}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onFocus={onClick}
      onClick={(e) => {
        // Allow preview interaction without navigation
        if (e.metaKey || e.ctrlKey) return;
      }}
      className={`group block relative ${isActive ? 'is-active' : ''}`}
      style={{ contentVisibility: index > 2 ? 'auto' : 'visible', containIntrinsicSize: '90px' }}
    >
      {isActive && (
        <div className={`absolute top-0 ${dir === 'rtl' ? 'end-0' : 'start-0'} w-1 h-full bg-brand-main rounded-full shadow-lg shadow-brand-main/50 transition-opacity duration-300`} />
      )}
      
      <div className={`relative h-full p-5 rounded-xl border transition-all duration-300 overflow-hidden ${
        isActive
          ? 'bg-gradient-to-br from-brand-500/5 to-brand-800/5 border-brand-main/50 shadow-lg'
          : 'bg-surface border-border hover:border-brand-main/30 hover:shadow-md'
      }`}>
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
          <div className="border-beam" />
        </div>
        
        <div className={`relative z-10 flex items-center gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
          <span className={`font-mono text-sm font-semibold tabular-nums flex-shrink-0 ${language === 'ar' ? '' : 'uppercase tracking-wider'} ${isActive ? 'text-brand-main' : 'text-text-muted'}`} style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.05em' }}>
            {String(index + 1).padStart(2, '0')}
          </span>
          
          <div className="flex-shrink-0">
            <div className={`w-11 h-11 rounded-lg bg-gradient-to-br from-brand-500/15 to-brand-800/15 flex items-center justify-center border transition-all duration-300 ${isActive ? 'border-brand-main/40 shadow-md shadow-brand-main/20' : 'border-brand-main/20'}`}>
              <Icon className="w-5 h-5 text-brand-main" strokeWidth={1.5} />
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 className={`text-base font-semibold mb-1 transition-colors line-clamp-1 ${isActive ? 'text-brand-main' : 'text-foreground group-hover:text-brand-main'}`} style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 600, fontSize: '15px' }}>
              {title}
            </h3>
            <p className="text-sm text-text-muted leading-snug line-clamp-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontSize: '13px' }}>
              {shortDesc}
            </p>
            
            {features.length > 0 && (
              <div className={`flex items-center gap-1.5 mt-2 flex-wrap ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                {features.slice(0, 3).map((feature, idx) => (
                  <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded-md bg-brand-main/10 text-brand-main text-xs font-medium" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontSize: '11px' }}>
                    {feature}
                  </span>
                ))}
                {extraCount > 0 && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-text-muted/10 text-text-muted text-xs font-medium" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px' }}>
                    +{extraCount}
                  </span>
                )}
              </div>
            )}
          </div>
          
          <ArrowRight className={`w-4 h-4 text-brand-main flex-shrink-0 transition-transform duration-300 ${dir === 'rtl' ? 'rotate-180 group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'} ${isActive ? 'translate-x-0.5' : ''}`} strokeWidth={2} />
        </div>
      </div>
    </Link>
  );
}

function ServicePreviewPanel({ service, index, totalCount, language, dir, isActive }) {
  if (!service) return null;
  
  const Icon = getIcon(service.slug || service.icon_name);
  const VisualComponent = getServiceVisual(service.slug);
  const title = language === 'ar' && service.title_ar ? service.title_ar : service.title_en || service.title;
  const shortDesc = language === 'ar' && service.short_description_ar ? service.short_description_ar : service.short_description_en || service.short_description || '';
  
  const features = Array.isArray(service.features) 
    ? service.features.slice(0, 3)
    : typeof service.features === 'object' && service.features !== null
    ? Object.values(service.features).filter(f => f && typeof f === 'string').slice(0, 3)
    : [];
  
  const pathParts = ['sentivra', 'services', service.slug];
  
  return (
    <div className="preview-panel-container h-full" key={service.id}>
      <div className="relative h-full min-h-[520px] rounded-2xl overflow-hidden" style={{
        background: 'linear-gradient(135deg, #01120F 0%, #02231E 50%, #033830 100%)',
        boxShadow: '0 20px 60px rgba(13,158,130,0.15), inset 0 0 0 1px rgba(13,158,130,0.25)'
      }}>
        {/* Dot grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'radial-gradient(circle, rgba(13,158,130,0.8) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 40%, black, transparent)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 40%, black, transparent)'
        }} />
        
        {/* Emerald glow */}
        <div className="absolute top-0 left-0 right-0 h-1/2 opacity-10" style={{
          background: 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(13,158,130,0.6), transparent)'
        }} />
        
        {/* Window header */}
        <div className="relative border-b border-white/5 px-5 py-3.5 backdrop-blur-sm" style={{ background: 'rgba(1,18,15,0.6)' }}>
          <div className={`flex items-center gap-6 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/60" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
              <div className="w-3 h-3 rounded-full bg-green-500/60" />
            </div>
            
            <div className="flex-1 font-mono text-xs text-emerald-400/70 tracking-wide" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px' }}>
              {pathParts.join(' / ')}
            </div>
          </div>
        </div>
        
        {/* Visual content */}
        <div className="relative h-[280px] flex items-center justify-center p-6" style={{ transition: 'opacity 250ms ease-in-out' }}>
          <Suspense fallback={<div className="w-full h-full bg-brand-900/20 animate-pulse rounded-xl" style={{ aspectRatio: '400/240' }} />}>
            <VisualComponent isActive={isActive} />
          </Suspense>
        </div>
        
        {/* Bottom strip */}
        <div className="relative mt-auto border-t border-white/5 px-6 py-5 backdrop-blur-sm" style={{ background: 'rgba(1,18,15,0.7)' }}>
          <div className="mb-4">
            <div className={`flex items-center gap-3 mb-3 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-500/20 to-brand-800/20 flex items-center justify-center border border-brand-main/30">
                <Icon className="w-5 h-5 text-brand-400" strokeWidth={1.5} />
              </div>
              
              <div className="flex-1">
                <div className="font-mono text-xs text-emerald-400/60 mb-1 uppercase tracking-wider" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.1em', fontSize: '10px' }}>
                  {String(index + 1).padStart(2, '0')} / {String(totalCount).padStart(2, '0')}
                </div>
                <h3 className="text-lg font-semibold text-white" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 600, fontSize: '17px' }}>
                  {title}
                </h3>
              </div>
            </div>
            
            <p className="text-sm text-emerald-100/70 leading-relaxed mb-4 line-clamp-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontSize: '13px' }}>
              {shortDesc}
            </p>
            
            {features.length > 0 && (
              <div className={`flex items-center gap-1.5 mb-5 flex-wrap ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                {features.map((feature, idx) => (
                  <span key={idx} className="inline-flex items-center px-2.5 py-1 rounded-lg bg-brand-500/15 border border-brand-main/20 text-emerald-300 text-xs font-medium backdrop-blur-sm" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontSize: '11px' }}>
                    {feature}
                  </span>
                ))}
              </div>
            )}
          </div>
          
          <Link
            to={`/services/${service.slug}`}
            className={`inline-flex items-center gap-2 px-5 py-2.5 bg-brand-main hover:bg-brand-500 text-white rounded-lg font-semibold transition-all shadow-lg shadow-brand-main/30 hover:shadow-brand-main/50 hover:scale-[1.02] ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}
            style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontSize: '14px' }}
          >
            {language === 'ar' ? 'استكشف الخدمة' : 'Explore service'}
            <ArrowRight className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} strokeWidth={2} />
          </Link>
        </div>
      </div>
    </div>
  );
}

function ServiceCard({ service, index, language, dir }) {
  const Icon = getIcon(service.icon_name);
  const title = language === 'ar' && service.title_ar ? service.title_ar : service.title_en || service.title;
  const shortDesc = language === 'ar' && service.short_description_ar ? service.short_description_ar : service.short_description_en || service.short_description || '';
  
  return (
    <Link
      to={`/services/${service.slug}`}
      className="group block"
      style={{ contentVisibility: index > 3 ? 'auto' : 'visible', containIntrinsicSize: '280px' }}
    >
      <div className="relative h-full rounded-2xl border border-border bg-surface overflow-hidden hover:border-brand-main/50 hover:shadow-xl transition-all duration-300">
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 to-brand-800/5" />
        </div>
        
        <div className="relative z-10 p-6">
          <div className={`flex items-start gap-4 mb-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <span className="font-mono text-xs font-semibold text-brand-main tabular-nums" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {String(index + 1).padStart(2, '0')}
            </span>
            
            <div className="flex-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500/10 to-brand-800/10 flex items-center justify-center border border-brand-main/20 mb-4">
                <Icon className="w-6 h-6 text-brand-main" strokeWidth={1.5} />
              </div>
              
              <h3 className="text-lg font-semibold mb-2 text-foreground group-hover:text-brand-main transition-colors" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 600 }}>
                {title}
              </h3>
              
              <p className="text-sm text-text-muted leading-relaxed line-clamp-3 mb-4" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                {shortDesc}
              </p>
              
              <div className={`flex items-center gap-2 text-brand-main text-sm font-medium ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                {language === 'ar' ? 'اقرأ المزيد' : 'Learn more'}
                <ArrowRight className={`w-4 h-4 transition-transform duration-300 ${dir === 'rtl' ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
