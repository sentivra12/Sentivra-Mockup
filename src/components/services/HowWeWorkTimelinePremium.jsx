/**
 * HowWeWorkTimelinePremium - Premium horizontal timeline with glass nodes
 * 
 * ENTERPRISE REDESIGN:
 * - Horizontal connected timeline (desktop) with glowing progress line
 * - Glass card steps with gradient borders
 * - Numbered nodes (01, 02, 03) with emerald glow
 * - Vertical compact on mobile
 * - CSS-only animations, no framer-motion overhead
 * - Performance: content-visibility, single IntersectionObserver
 */

import React, { useState, useEffect, useRef } from 'react';
import { Search, Code, Rocket } from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';

export default function HowWeWorkTimelinePremium({ language = 'en', dir = 'ltr' }) {
  const [visibleSteps, setVisibleSteps] = useState([]);
  const timelineRef = useRef(null);
  
  const steps = [
    {
      id: 'understand',
      icon: Search,
      title: language === 'ar' ? 'نفهم احتياجاتك' : 'Understand Your Needs',
      description: language === 'ar' 
        ? 'نستمع بعناية لأهدافك ونحلل متطلباتك بدقة لضمان فهم شامل لرؤيتك'
        : 'We listen carefully to your goals and analyze your requirements to ensure comprehensive understanding'
    },
    {
      id: 'develop',
      icon: Code,
      title: language === 'ar' ? 'نصمم ونطور' : 'Design & Develop',
      description: language === 'ar' 
        ? 'نبني الحل البرمجي باستخدام أفضل التقنيات والممارسات الهندسية المتقدمة'
        : 'We build the solution using best-in-class technologies and advanced engineering practices'
    },
    {
      id: 'launch',
      icon: Rocket,
      title: language === 'ar' ? 'نطلق وندعم' : 'Launch & Support',
      description: language === 'ar' 
        ? 'نضمن إطلاقاً ناجحاً مع دعم مستمر وتحديثات دورية لنجاح مشروعك'
        : 'We ensure successful launch with continuous support and regular updates'
    }
  ];
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            steps.forEach((_, index) => {
              setTimeout(() => {
                setVisibleSteps((prev) => [...new Set([...prev, index])]);
              }, index * 400);
            });
          }
        });
      },
      { threshold: 0.2 }
    );
    
    if (timelineRef.current) {
      observer.observe(timelineRef.current);
    }
    
    return () => observer.disconnect();
  }, []);
  
  const eyebrowText = language === 'ar' ? 'عمليتنا' : 'OUR PROCESS';
  const headingText = language === 'ar' ? 'كيف نعمل معك' : 'How We Work With You';
  const descriptionText = language === 'ar'
    ? 'منهجية واضحة ومنظمة تضمن نجاح مشروعك من البداية حتى الإطلاق'
    : 'A clear and organized methodology ensuring your project success from start to launch';
  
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
          className="mb-16"
        />
        
        <div ref={timelineRef} className="relative">
          <div className="hidden lg:block">
            <div className="relative flex items-start justify-between gap-8">
              <div className="absolute top-20 left-0 right-0 h-0.5 bg-border">
                <div
                  className="h-full bg-gradient-to-r from-brand-500 to-brand-700 transition-all duration-2000 ease-out"
                  style={{ width: visibleSteps.length > 0 ? `${(visibleSteps.length / steps.length) * 100}%` : '0%' }}
                />
              </div>
              
              {steps.map((step, index) => {
                const StepIcon = step.icon;
                const isVisible = visibleSteps.includes(index);
                
                return (
                  <div key={step.id} className="flex-1 relative timeline-step" style={{ opacity: isVisible ? 1 : 0, transform: isVisible ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.6s ease-out' }}>
                    <div className="flex flex-col items-center">
                      <div className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-all duration-500 ${
                        isVisible
                          ? 'bg-gradient-to-br from-brand-500/15 to-brand-800/15 border-2 border-brand-main shadow-lg shadow-brand-main/30'
                          : 'bg-surface border-2 border-border'
                      }`}>
                        <div className={`absolute inset-0 rounded-full transition-opacity duration-500 ${isVisible ? 'opacity-100 glow-pulse' : 'opacity-0'}`} style={{ background: 'radial-gradient(circle, rgba(13,158,130,0.4) 0%, transparent 70%)' }} />
                        <StepIcon className={`relative z-10 w-9 h-9 transition-colors duration-500 ${isVisible ? 'text-brand-main' : 'text-text-muted'}`} strokeWidth={1.5} />
                      </div>
                      
                      <span className="font-mono text-sm font-semibold text-brand-main mb-4 tabular-nums" style={{ fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.1em' }}>
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      
                      <div className={`relative w-full p-6 rounded-2xl border transition-all duration-500 ${
                        isVisible
                          ? 'bg-surface border-brand-main/30 shadow-xl'
                          : 'bg-surface-raised border-border'
                      }`}>
                        <div className={`absolute inset-0 bg-gradient-to-br from-brand-500/5 to-brand-800/5 rounded-2xl transition-opacity duration-500 ${isVisible ? 'opacity-100' : 'opacity-0'}`} />
                        
                        <div className="relative z-10">
                          <h3 className="text-xl font-semibold mb-3 text-foreground" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 600 }}>
                            {step.title}
                          </h3>
                          <p className="text-sm text-text-muted leading-relaxed" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                            {step.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="lg:hidden space-y-6">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              const isVisible = visibleSteps.includes(index);
              
              return (
                <div key={step.id} className={`relative ${dir === 'rtl' ? 'pr-16' : 'pl-16'} timeline-step`} style={{ opacity: isVisible ? 1 : 0, transform: isVisible ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.6s ease-out' }}>
                  <div className={`absolute top-0 ${dir === 'rtl' ? 'right-0' : 'left-0'} flex flex-col items-center`}>
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-500 ${
                      isVisible
                        ? 'bg-gradient-to-br from-brand-500/15 to-brand-800/15 border-2 border-brand-main'
                        : 'bg-surface border-2 border-border'
                    }`}>
                      <StepIcon className={`w-6 h-6 transition-colors duration-500 ${isVisible ? 'text-brand-main' : 'text-text-muted'}`} strokeWidth={1.5} />
                    </div>
                    <span className="font-mono text-xs font-semibold text-brand-main mt-2 tabular-nums" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  
                  <div className={`p-6 rounded-2xl border transition-all duration-500 ${
                    isVisible
                      ? 'bg-surface border-brand-main/30 shadow-lg'
                      : 'bg-surface-raised border-border'
                  }`}>
                    <h3 className="text-lg font-semibold mb-2 text-foreground" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif', fontWeight: 600 }}>
                      {step.title}
                    </h3>
                    <p className="text-sm text-text-muted leading-relaxed" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
