/**
 * ServiceDetailPagePremium - Premium service details pages
 * Complete out-of-the-box experience with default visuals, content, SEO
 * 
 * Features:
 * - Dark hero with ServiceVisual in app window
 * - 9 sections: Hero, Overview, Features, Deliverables, Process, Tech, FAQ, Related, CTA
 * - Complete EN/AR content system
 * - SEO with JSON-LD (Service, BreadcrumbList, FAQPage)
 * - Sticky CTA bar on mobile
 * - Prev/Next service navigation
 * - Performance: content-visibility, lazy visuals, single IntersectionObserver
 */

import React, { useState, useEffect, useRef, useMemo, Suspense, lazy } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { ChevronLeft, ChevronRight, Check, X as CloseIcon, ArrowRight, ExternalLink } from 'lucide-react';
import { getIcon } from '@/utils/iconMap';
import { getServiceVisual } from '@/components/services/visuals/ServiceVisuals';
import { getServiceContent, getAllServiceSlugs } from '@/i18n/serviceContent';
import { useServices } from '@/hooks/useContent';
import { useTranslation } from '@/i18n/useTranslation';
import HowWeWorkTimelinePremium from '@/components/services/HowWeWorkTimelinePremium';
import { Button } from '@/components/ui/button';

const ServiceVisualLazy = lazy(() => import('@/components/services/visuals/ServiceVisuals').then(module => ({ default: module.ServiceVisualLazy })));

export default function ServiceDetailPagePremium() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useTranslation();
  const isRTL = language === 'ar';
  const dir = isRTL ? 'rtl' : 'ltr';
  
  const { data: services = [], isLoading } = useServices();
  const service = services.find(s => s.slug === slug && s.is_active);
  
  const [showMobileCTA, setShowMobileCTA] = useState(false);
  const [openFAQ, setOpenFAQ] = useState(0);
  const heroRef = useRef(null);
  
  // Get default content
  const content = getServiceContent(slug);
  const VisualComponent = getServiceVisual(slug);
  const Icon = service ? getIcon(service.slug || service.icon_name) : getIcon(slug);
  
  // All service slugs for prev/next
  const allSlugs = useMemo(() => getAllServiceSlugs(), []);
  const currentIndex = allSlugs.indexOf(slug);
  const prevSlug = currentIndex > 0 ? allSlugs[currentIndex - 1] : allSlugs[allSlugs.length - 1];
  const nextSlug = currentIndex < allSlugs.length - 1 ? allSlugs[currentIndex + 1] : allSlugs[0];
  
  // Mobile sticky CTA
  useEffect(() => {
    const onScroll = () => {
      if (heroRef.current) {
        const heroBottom = heroRef.current.getBoundingClientRect().bottom;
        setShowMobileCTA(heroBottom < 0);
      }
    };
    
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  
  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    // Don't focus H1 to avoid green outline box
  }, [slug]);
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-brand-main/20 border-t-brand-main rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text-muted">{isRTL ? 'جارٍ التحميل...' : 'Loading...'}</p>
        </div>
      </div>
    );
  }
  
  if (!content) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24 px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-surface border border-border flex items-center justify-center mx-auto mb-6">
            <CloseIcon className="w-10 h-10 text-text-muted" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-4">
            {isRTL ? 'الخدمة غير موجودة' : 'Service Not Found'}
          </h1>
          <p className="text-text-muted mb-8">
            {isRTL 
              ? 'عذراً، لم نتمكن من العثور على الخدمة المطلوبة.'
              : 'Sorry, we couldn\'t find the service you\'re looking for.'}
          </p>
          <Button onClick={() => navigate('/services')} variant="default">
            {isRTL ? 'عرض كل الخدمات' : 'View All Services'}
          </Button>
        </div>
      </div>
    );
  }
  
  const title = service ? (isRTL ? (service.title_ar || service.title) : (service.title_en || service.title)) : (isRTL ? content.eyebrow.ar : content.eyebrow.en);
  const shortDesc = service ? (isRTL ? (service.short_description_ar || service.short_description) : (service.short_description_en || service.short_description)) : content.overview[language];
  
  const seoTitle = `${title} - Sentivra`;
  const seoDescription = shortDesc?.substring(0, 160);
  const canonicalUrl = `https://sentivra.com/services/${slug}`;
  
  // WhatsApp message
  const whatsappMessage = encodeURIComponent(isRTL 
    ? `مرحباً، أنا مهتم بخدمة ${title}`
    : `Hello, I'm interested in ${title}`);
  const whatsappLink = `https://wa.me/201558952126?text=${whatsappMessage}`;
  
  // JSON-LD
  const jsonLd = useMemo(() => {
    if (typeof window === 'undefined') return null;
    
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          'name': title,
          'description': seoDescription,
          'provider': {
            '@type': 'Organization',
            'name': 'Sentivra',
            'url': 'https://sentivra.com'
          },
          'serviceType': title,
          'areaServed': 'EG'
        },
        {
          '@type': 'BreadcrumbList',
          'itemListElement': [
            { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://sentivra.com' },
            { '@type': 'ListItem', 'position': 2, 'name': 'Services', 'item': 'https://sentivra.com/services' },
            { '@type': 'ListItem', 'position': 3, 'name': title, 'item': canonicalUrl }
          ]
        },
        {
          '@type': 'FAQPage',
          'mainEntity': content.faqs.map(faq => ({
            '@type': 'Question',
            'name': faq.q[language],
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': faq.a[language]
            }
          }))
        }
      ]
    };
  }, [title, seoDescription, canonicalUrl, content.faqs, language]);
  
  return (
    <>
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDescription} />
        {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
      </Helmet>
      
      <div className="min-h-screen" dir={dir}>
        {/* Hero Section - Dark */}
        <section 
          ref={heroRef}
          data-hero-dark="true"
          className="relative pt-24 pb-16 sm:pb-20 lg:pb-24 overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #01120F 0%, #02231E 50%, #033830 100%)'
          }}
        >
          {/* Dot grid */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: 'radial-gradient(circle, rgba(13,158,130,0.8) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
            maskImage: 'radial-gradient(ellipse 80% 60% at 50% 40%, black, transparent)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 40%, black, transparent)'
          }} />
          
          {/* Emerald glow */}
          <div className="absolute top-0 left-0 right-0 h-1/2 opacity-10" style={{
            background: 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(13,158,130,0.6), transparent)'
          }} />
          
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <nav 
              className={`flex items-center gap-2 text-sm text-emerald-100/70 mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}
              aria-label="Breadcrumb"
            >
              <Link to="/" className="hover:text-emerald-300 transition-colors">
                {isRTL ? 'الرئيسية' : 'Home'}
              </Link>
              <span>/</span>
              <Link to="/services" className="hover:text-emerald-300 transition-colors">
                {isRTL ? 'الخدمات' : 'Services'}
              </Link>
              <span>/</span>
              <span className="text-white font-medium">{title}</span>
            </nav>
            
            <div className={`grid grid-cols-1 lg:grid-cols-[1fr_480px] gap-12 items-start ${isRTL ? 'lg:grid-flow-dense' : ''}`}>
              {/* Left: Content */}
              <div className={isRTL ? 'lg:col-start-2' : ''}>
                <div className="mb-6">
                  <span className="font-mono text-xs text-emerald-400/70 uppercase tracking-wider" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.15em' }}>
                    {content.eyebrow[language]}
                  </span>
                </div>
                
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6 outline-none focus:outline-none" tabIndex={-1} style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 700 }}>
                  {title}
                </h1>
                
                <p className="text-lg sm:text-xl text-emerald-100/80 leading-relaxed mb-8" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                  {shortDesc}
                </p>
                
                {/* Trust badges */}
                <div className={`flex items-center gap-3 mb-8 flex-wrap ${isRTL ? 'flex-row-reverse' : ''}`}>
                  {content.badges.map((badge, idx) => (
                    <span key={idx} className="inline-flex items-center px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold uppercase tracking-wide" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.1em' }}>
                      {badge[language]}
                    </span>
                  ))}
                </div>
                
                {/* CTA Buttons */}
                <div className={`flex items-center gap-4 flex-wrap ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <Link
                    to={`/contact?service=${slug}`}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-brand-main hover:bg-brand-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-brand-main/30 hover:shadow-brand-main/50 hover:scale-[1.02]"
                    style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
                  >
                    {isRTL ? 'ابدأ مشروعك' : 'Start Your Project'}
                    <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
                  </Link>
                  
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-transparent border-2 border-emerald-500/30 hover:border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/10 rounded-xl font-semibold transition-all"
                    style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
                  >
                    {isRTL ? 'الدردشة عبر واتساب' : 'Chat on WhatsApp'}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
              
              {/* Right: Visual in app window */}
              <div className={`${isRTL ? 'lg:col-start-1 lg:row-start-1' : ''}`}>
                <div className="relative rounded-2xl overflow-hidden" style={{
                  background: 'linear-gradient(135deg, #01120F 0%, #02231E 50%, #033830 100%)',
                  boxShadow: '0 20px 60px rgba(13,158,130,0.2), inset 0 0 0 1px rgba(13,158,130,0.3)'
                }}>
                  {/* Window header */}
                  <div className="border-b border-white/5 px-5 py-3.5 backdrop-blur-sm" style={{ background: 'rgba(1,18,15,0.6)' }}>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500/60" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                      <div className="w-3 h-3 rounded-full bg-green-500/60" />
                    </div>
                  </div>
                  
                  {/* Visual */}
                  <div className="relative h-[280px] flex items-center justify-center p-6">
                    <Suspense fallback={<div className="w-full h-full bg-brand-900/20 animate-pulse rounded-xl" />}>
                      <VisualComponent isActive={true} />
                    </Suspense>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Overview Section */}
        <section className="relative py-16 sm:py-20 lg:py-24 bg-background" style={{ contentVisibility: 'auto', containIntrinsicSize: '400px' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl">
              <div className="mb-6">
                <span className="font-mono text-xs text-brand-main uppercase tracking-wider" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {isRTL ? '01 نظرة عامة' : '01 OVERVIEW'}
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-6" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 700 }}>
                {isRTL ? 'ما نقدمه لك' : 'What You Get'}
              </h2>
              <p className="text-lg text-text leading-relaxed" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                {content.overview[language]}
              </p>
            </div>
          </div>
        </section>
        
        {/* Key Features Section */}
        <section className="relative py-16 sm:py-20 lg:py-24 bg-surface" style={{ contentVisibility: 'auto', containIntrinsicSize: '600px' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12">
              <span className="font-mono text-xs text-brand-main uppercase tracking-wider" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {isRTL ? '02 المميزات' : '02 FEATURES'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mt-3 mb-4" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 700 }}>
                {isRTL ? 'المميزات الرئيسية' : 'Key Features'}
              </h2>
              <p className="text-lg text-text-muted max-w-2xl" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                {isRTL ? 'ما يجعل هذه الخدمة مميزة' : 'What makes this service stand out'}
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {content.features.map((feature, idx) => (
                <div
                  key={idx}
                  className="group relative p-6 rounded-2xl border border-border bg-background hover:border-brand-main/50 hover:shadow-xl transition-all duration-300 overflow-hidden"
                >
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 to-brand-800/5" />
                  </div>
                  
                  <div className="relative z-10">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500/15 to-brand-800/15 flex items-center justify-center border border-brand-main/30 mb-4">
                      <Check className="w-6 h-6 text-brand-main" strokeWidth={2.5} />
                    </div>
                    
                    <h3 className="text-lg font-semibold text-foreground mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 600 }}>
                      {feature.title[language]}
                    </h3>
                    
                    <p className="text-sm text-text-muted leading-relaxed" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                      {feature.desc[language]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* What We Deliver */}
        <section className="relative py-16 sm:py-20 lg:py-24 bg-background" style={{ contentVisibility: 'auto', containIntrinsicSize: '500px' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12">
              <span className="font-mono text-xs text-brand-main uppercase tracking-wider" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {isRTL ? '03 ما نقدمه' : '03 WHAT WE DELIVER'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mt-3 mb-4" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 700 }}>
                {isRTL ? 'الحلول المتاحة' : 'Available Solutions'}
              </h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {content.deliverables.map((item, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl border border-border bg-surface hover:border-brand-main/40 hover:shadow-lg transition-all duration-300"
                >
                  <div className="font-mono text-xs text-brand-main mb-3 uppercase tracking-wider" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  
                  <h3 className="text-base font-semibold text-foreground mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 600 }}>
                    {item.title[language]}
                  </h3>
                  
                  <p className="text-sm text-text-muted leading-relaxed" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                    {item.desc[language]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* Process Timeline */}
        <HowWeWorkTimelinePremium language={language} dir={dir} />
        
        {/* Technologies */}
        <section className="relative py-16 sm:py-20 lg:py-24 bg-surface overflow-hidden" style={{ contentVisibility: 'auto', containIntrinsicSize: '300px' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12">
              <span className="font-mono text-xs text-brand-main uppercase tracking-wider" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {isRTL ? '05 التقنيات' : '05 TECHNOLOGIES'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mt-3 mb-4" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 700 }}>
                {isRTL ? 'التقنيات المستخدمة' : 'Technologies We Use'}
              </h2>
            </div>
            
            <div className="tech-marquee">
              <div className="tech-marquee-content">
                {[...content.tech[language], ...content.tech[language]].map((tech, idx) => (
                  <span key={idx} className="inline-flex items-center px-5 py-3 mx-2 rounded-xl bg-background border border-border text-foreground font-medium whitespace-nowrap" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
        
        {/* FAQ */}
        <section className="relative py-16 sm:py-20 lg:py-24 bg-background" style={{ contentVisibility: 'auto', containIntrinsicSize: '600px' }}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12">
              <span className="font-mono text-xs text-brand-main uppercase tracking-wider" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {isRTL ? '06 الأسئلة الشائعة' : '06 FAQ'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mt-3 mb-4" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 700 }}>
                {isRTL ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
              </h2>
            </div>
            
            <div className="space-y-4">
              {content.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-border bg-surface overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFAQ(openFAQ === idx ? -1 : idx)}
                    className={`w-full p-6 text-left flex items-center justify-between hover:bg-surface-raised transition-colors ${isRTL ? 'flex-row-reverse text-right' : ''}`}
                    aria-expanded={openFAQ === idx}
                    aria-controls={`faq-${idx}`}
                  >
                    <span className="text-lg font-semibold text-foreground pr-4" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 600 }}>
                      {faq.q[language]}
                    </span>
                    
                    <ChevronRight className={`w-5 h-5 text-brand-main flex-shrink-0 transition-transform ${openFAQ === idx ? 'rotate-90' : ''} ${isRTL ? 'rotate-180' : ''}`} />
                  </button>
                  
                  <div
                    id={`faq-${idx}`}
                    className="grid transition-all duration-300 ease-in-out"
                    style={{
                      gridTemplateRows: openFAQ === idx ? '1fr' : '0fr'
                    }}
                  >
                    <div className="overflow-hidden">
                      <div className="px-6 pb-6 text-text-muted leading-relaxed" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                        {faq.a[language]}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* Related Services */}
        {((prevSlug || nextSlug) || services.filter(s => s.slug !== slug && s.is_active).length > 0) && (
          <section className="relative py-16 sm:py-20 lg:py-24 bg-surface" style={{ contentVisibility: 'auto', containIntrinsicSize: '400px' }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-12">
                <span className="font-mono text-xs text-brand-main uppercase tracking-wider" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {isRTL ? '07 خدمات ذات صلة' : '07 RELATED SERVICES'}
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold text-foreground mt-3 mb-4" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 700 }}>
                  {isRTL ? 'خدمات أخرى' : 'Other Services'}
                </h2>
                <p className="text-lg text-text-muted" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                  {isRTL ? 'خدمات قد تهمك أيضاً' : 'Services you might also be interested in'}
                </p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {allSlugs.filter(s => s !== slug).slice(0, 3).map((relatedSlug, idx) => {
                  const relatedContent = getServiceContent(relatedSlug);
                  const RelatedVisual = getServiceVisual(relatedSlug);
                  const relatedService = services.find(s => s.slug === relatedSlug);
                  const relatedTitle = relatedService ? (isRTL ? (relatedService.title_ar || relatedService.title) : (relatedService.title_en || relatedService.title)) : relatedSlug;
                  const relatedDesc = relatedService ? (isRTL ? (relatedService.short_description_ar || relatedService.short_description) : (relatedService.short_description_en || relatedService.short_description)) : relatedContent.overview[language].substring(0, 100);
                  
                  return (
                    <Link
                      key={relatedSlug}
                      to={`/services/${relatedSlug}`}
                      className="group block rounded-2xl border border-border bg-background hover:border-brand-main/50 hover:shadow-xl transition-all duration-300 overflow-hidden"
                    >
                      <div className="relative h-40 bg-gradient-to-br from-brand-500/5 to-brand-800/5 p-6 flex items-center justify-center">
                        <div className="w-full h-full max-w-[200px]">
                          <RelatedVisual isActive={false} />
                        </div>
                      </div>
                      
                      <div className="p-6">
                        <div className="flex items-center gap-2 mb-3 flex-wrap">
                          <span className="font-mono text-xs text-brand-main uppercase tracking-wider" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                            {String(relatedContent.index).padStart(2, '0')}
                          </span>
                          {relatedContent.badges.slice(0, 2).map((badge, bidx) => (
                            <span key={bidx} className="inline-flex items-center px-2 py-0.5 rounded-md bg-brand-main/10 text-brand-main text-xs font-medium" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontSize: '11px' }}>
                              {badge[language]}
                            </span>
                          ))}
                        </div>
                        
                        <h3 className="text-xl font-semibold text-foreground group-hover:text-brand-main mb-2 transition-colors" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 600 }}>
                          {relatedTitle}
                        </h3>
                        
                        <p className="text-sm text-text-muted line-clamp-2 mb-4" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                          {relatedDesc}
                        </p>
                        
                        <div className={`flex items-center gap-2 text-brand-main text-sm font-medium ${isRTL ? 'flex-row-reverse' : ''}`}>
                          {isRTL ? 'اقرأ المزيد' : 'Learn more'}
                          <ArrowRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${isRTL ? 'rotate-180 group-hover:-translate-x-1' : ''}`} />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}
        
        {/* Final CTA Band */}
        <section className="relative py-16 sm:py-20 lg:py-24 overflow-hidden" style={{
          background: 'linear-gradient(135deg, #055A4F 0%, #06796A 50%, #0D9E82 100%)'
        }}>
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }} />
          
          <div className="absolute top-0 left-0 right-0 h-1/2 opacity-20" style={{
            background: 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(255,255,255,0.4), transparent)'
          }} />
          
          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 700 }}>
              {isRTL ? 'جاهز لبدء مشروعك؟' : 'Ready to Start Your Project?'}
            </h2>
            
            <p className="text-lg sm:text-xl text-white/90 mb-10 max-w-2xl mx-auto" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
              {isRTL 
                ? 'دعنا نحول فكرتك إلى واقع. تواصل معنا اليوم لبدء رحلة النجاح.'
                : 'Let\'s turn your idea into reality. Contact us today to start your success journey.'}
            </p>
            
            <div className={`flex items-center justify-center gap-4 flex-wrap ${isRTL ? 'flex-row-reverse' : ''}`}>
              <Link
                to={`/contact?service=${slug}`}
                className="inline-flex items-center gap-2 px-8 py-4 bg-white hover:bg-white/95 text-brand-800 rounded-xl font-semibold transition-all shadow-2xl hover:shadow-white/30 hover:scale-[1.02]"
                style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
              >
                {isRTL ? 'ابدأ مشروعك' : 'Start Your Project'}
                <ArrowRight className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`} />
              </Link>
              
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-4 bg-transparent border-2 border-white/40 hover:border-white/60 text-white hover:bg-white/10 rounded-xl font-semibold transition-all"
                style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
              >
                {isRTL ? 'الدردشة عبر واتساب' : 'Chat on WhatsApp'}
                <ExternalLink className="w-5 h-5" />
              </a>
            </div>
          </div>
        </section>
        
        {/* Prev/Next Navigation */}
        {(prevSlug || nextSlug) && (
          <section className="relative py-12 bg-background border-t border-border">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className={`flex items-stretch ${prevSlug && nextSlug ? 'justify-between' : prevSlug ? 'justify-start' : 'justify-end'} gap-4 flex-wrap`}>
                {prevSlug && (
                  <Link
                    to={`/services/${prevSlug}`}
                    className={`group flex items-center gap-3 p-4 rounded-xl border border-border hover:border-brand-main/50 hover:bg-surface transition-all flex-1 max-w-sm ${isRTL ? 'flex-row-reverse text-right' : ''}`}
                  >
                    <ChevronLeft className={`w-5 h-5 text-brand-main flex-shrink-0 transition-transform group-hover:-translate-x-1 ${isRTL ? 'rotate-180 group-hover:translate-x-1' : ''}`} />
                    <div className="flex-1">
                      <div className="text-xs text-text-muted uppercase tracking-wider font-mono mb-1" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        {isRTL ? 'السابق' : 'Previous'}
                      </div>
                      <div className="font-semibold text-foreground" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                        {getServiceContent(prevSlug).eyebrow[language].split('·')[1]?.trim() || prevSlug}
                      </div>
                    </div>
                  </Link>
                )}
                
                {nextSlug && (
                  <Link
                    to={`/services/${nextSlug}`}
                    className={`group flex items-center gap-3 p-4 rounded-xl border border-border hover:border-brand-main/50 hover:bg-surface transition-all flex-1 max-w-sm ${isRTL ? 'flex-row-reverse text-right' : 'text-right justify-end'}`}
                  >
                    <div className="flex-1">
                      <div className="text-xs text-text-muted uppercase tracking-wider font-mono mb-1" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        {isRTL ? 'التالي' : 'Next'}
                      </div>
                      <div className="font-semibold text-foreground" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                        {getServiceContent(nextSlug).eyebrow[language].split('·')[1]?.trim() || nextSlug}
                      </div>
                    </div>
                    <ChevronRight className={`w-5 h-5 text-brand-main flex-shrink-0 transition-transform group-hover:translate-x-1 ${isRTL ? 'rotate-180 group-hover:-translate-x-1' : ''}`} />
                  </Link>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
      
      {/* Mobile Sticky CTA */}
      {showMobileCTA && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 p-4 bg-white/95 dark:bg-brand-950/95 backdrop-blur-md border-t border-border shadow-2xl">
          <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <Link
              to={`/contact?service=${slug}`}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-brand-main hover:bg-brand-500 text-white rounded-xl font-semibold transition-all shadow-lg"
              style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
            >
              {isRTL ? 'ابدأ الآن' : 'Get Started'}
              <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
            </Link>
            
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 bg-surface border border-border hover:border-brand-main/40 text-foreground rounded-xl font-semibold transition-all"
            >
              <ExternalLink className="w-5 h-5" />
            </a>
          </div>
        </div>
      )}
    </>
  );
}
