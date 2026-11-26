/**
 * WhyUsCompactPremium - Premium bento grid with emerald icon tiles
 * 
 * ENTERPRISE REDESIGN:
 * - Bento grid layout (2 tall + 2 wide)
 * - Glass cards with gradient borders
 * - Emerald icon tiles with subtle glow
 * - Mono index labels (uppercase, wide tracking)
 * - CSS-only animations
 * - Performance optimized
 */

import React, { useState, useEffect, useRef } from 'react';
import { Lightbulb, Award, Target, Users } from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';

export default function WhyUsCompactPremium({ language = 'en', dir = 'ltr' }) {
  const [visibleCards, setVisibleCards] = useState([]);
  const sectionRef = useRef(null);
  
  const reasons = [
    {
      id: 'innovation',
      icon: Lightbulb,
      title: language === 'ar' ? 'الابتكار والإبداع' : 'Innovation & Creativity',
      description: language === 'ar' 
        ? 'نستخدم أحدث التقنيات لبناء حلول مبتكرة تميز عملك في السوق الرقمي'
        : 'We leverage cutting-edge technologies to build innovative solutions that set your business apart'
    },
    {
      id: 'quality',
      icon: Award,
      title: language === 'ar' ? 'الجودة والتميز' : 'Quality & Excellence',
      description: language === 'ar' 
        ? 'نلتزم بأعلى معايير الجودة في كل مرحلة من مراحل التطوير والتسليم'
        : 'We commit to the highest quality standards at every stage of development and delivery'
    },
    {
      id: 'focus',
      icon: Target,
      title: language === 'ar' ? 'التركيز على النجاح' : 'Focus on Success',
      description: language === 'ar' 
        ? 'نجاح مشروعك هو هدفنا الأساسي ونعمل بكل طاقتنا لتحقيقه'
        : 'Your project success is our primary goal and we work with full dedication to achieve it'
    },
    {
      id: 'partnership',
      icon: Users,
      title: language === 'ar' ? 'شراكة طويلة الأمد' : 'Long-Term Partnership',
      description: language === 'ar' 
        ? 'نبني علاقات طويلة الأمد قائمة على الثقة والنمو المشترك'
        : 'We build long-term relationships based on trust and mutual growth'
    }
  ];
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reasons.forEach((_, index) => {
              setTimeout(() => {
                setVisibleCards((prev) => [...new Set([...prev, index])]);
              }, index * 150);
            });
          }
        });
      },
      { threshold: 0.2 }
    );
    
    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    
    return () => observer.disconnect();
  }, []);
  
  const eyebrowText = language === 'ar' ? 'لماذا نحن' : 'WHY CHOOSE US';
  const headingText = language === 'ar' ? 'لماذا تختار Sentivra' : 'Why Choose Sentivra';
  const descriptionText = language === 'ar'
    ? 'نجمع بين الخبرة التقنية والفهم العميق لاحتياجات الأعمال لتقديم حلول استثنائية'
    : 'We combine technical expertise with deep business understanding to deliver exceptional solutions';
  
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
          className="mb-14"
        />
        
        <div ref={sectionRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {reasons.map((reason, index) => {
            const ReasonIcon = reason.icon;
            const isVisible = visibleCards.includes(index);
            
            return (
              <div
                key={reason.id}
                className="why-card"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                  transition: 'all 0.6s ease-out',
                  contentVisibility: index > 1 ? 'auto' : 'visible',
                  containIntrinsicSize: '320px'
                }}
              >
                <div className="group relative h-full p-6 rounded-2xl border border-border bg-surface hover:border-brand-main/50 hover:shadow-xl transition-all duration-300 overflow-hidden">
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 to-brand-800/5" />
                  </div>
                  
                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-6">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-brand-500/15 to-brand-800/15 flex items-center justify-center border border-brand-main/30 group-hover:shadow-lg group-hover:shadow-brand-main/20 transition-all duration-300">
                        <ReasonIcon className="w-7 h-7 text-brand-main" strokeWidth={1.5} />
                      </div>
                      
                      <span className="font-mono text-xs font-semibold text-brand-main/60 uppercase tracking-wider tabular-nums" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.15em' }}>
                        {language === 'ar' ? String(index + 1).padStart(2, '0') : String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-semibold mb-3 text-foreground" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 600 }}>
                      {reason.title}
                    </h3>
                    
                    <p className="text-sm text-text-muted leading-relaxed" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                      {reason.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
