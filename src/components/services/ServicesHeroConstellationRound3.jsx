/**
 * ServicesHeroConstellationRound3 - Premium Services Hero
 * 
 * POLISH PASS 2 - Root cause fixes:
 * 1. Single unified coordinate system - ONE center for all elements
 * 2. Premium subtle orbit ring styling (emerald hairline, behind cards)
 * 3. Perfect container symmetry (equal left/right margins)
 * 4. Visible functional scroll indicator
 * 5. Polished stats card (proper alignment, no stray ›)
 * 6. Full RTL, responsive, and reduced-motion support
 */

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react';
import { getIcon } from '@/utils/iconMap';
import InverseSurface from '@/components/ui/InverseSurface';

export default function ServicesHeroConstellationRound3({ 
  services = [],
  language = 'en',
  dir = 'ltr',
  siteSettings = {}
}) {
  const { allowHeavy, allowLoop } = useMotionPreference();
  const [mounted, setMounted] = useState(false);
  const [typewriterText, setTypewriterText] = useState('');
  const [currentServiceIndex, setCurrentServiceIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [serviceCount, setServiceCount] = useState(0);
  const stageRef = useRef(null);
  
  // Subtle parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const mouseXSpring = useSpring(mouseX, { damping: 25, stiffness: 150 });
  const mouseYSpring = useSpring(mouseY, { damping: 25, stiffness: 150 });
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  // Count-up animation
  useEffect(() => {
    const target = services.length;
    if (target === 0 || !allowHeavy) {
      setServiceCount(target);
      return;
    }
    
    const duration = 2000;
    const steps = 30;
    const increment = target / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setServiceCount(target);
        clearInterval(timer);
      } else {
        setServiceCount(Math.floor(current));
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [services.length, allowHeavy]);
  
  // Typewriter effect
  useEffect(() => {
    if (services.length === 0) return;
    
    const currentService = services[currentServiceIndex];
    if (!currentService) return;
    
    const serviceName = language === 'ar' && currentService.title_ar 
      ? currentService.title_ar 
      : currentService.title_en || currentService.title || '';
    
    if (!allowLoop) {
      setTypewriterText(serviceName);
      return;
    }
    
    if (typewriterText === '') {
      setTypewriterText(serviceName);
      return;
    }
    
    const typingSpeed = 100;
    const deletingSpeed = 50;
    const pauseTime = 2000;
    
    const timer = setTimeout(() => {
      if (!isDeleting) {
        if (typewriterText.length < serviceName.length) {
          setTypewriterText(serviceName.substring(0, typewriterText.length + 1));
        } else {
          setTimeout(() => setIsDeleting(true), pauseTime);
        }
      } else {
        if (typewriterText.length > 0) {
          setTypewriterText(typewriterText.substring(0, typewriterText.length - 1));
        } else {
          setIsDeleting(false);
          setCurrentServiceIndex((currentServiceIndex + 1) % services.length);
        }
      }
    }, isDeleting ? deletingSpeed : typingSpeed);
    
    return () => clearTimeout(timer);
  }, [typewriterText, isDeleting, currentServiceIndex, services, language, allowLoop]);
  
  // Mouse tracking for subtle parallax
  useEffect(() => {
    if (!allowHeavy) return;
    
    const handleMouseMove = (e) => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      mouseX.set((e.clientX - rect.left - rect.width / 2) * 0.015);
      mouseY.set((e.clientY - rect.top - rect.height / 2) * 0.015);
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [allowHeavy, mouseX, mouseY]);
  
  const isRTL = dir === 'rtl';
  
  // Text content
  const eyebrowText = language === 'ar' ? 'خدمات برمجية احترافية' : 'PROFESSIONAL SOFTWARE SERVICES';
  const headingPart1 = language === 'ar' ? 'نبني حلولاً ' : 'We Build Software ';
  const headingHighlight = language === 'ar' ? 'برمجية' : 'Solutions';
  const headingPart2 = language === 'ar' ? ' متميزة' : ' That Scale';
  const descriptionText = language === 'ar'
    ? 'من تطبيقات الويب المتقدمة إلى أنظمة الذكاء الاصطناعي، نصمم حلولاً تقنية مخصصة تدفع أعمالك للأمام'
    : 'From advanced web applications to AI systems, we craft custom technology solutions that drive your business forward';
  
  const scrollToServices = () => {
    const target = document.getElementById('services-grid');
    if (target) {
      target.scrollIntoView({ behavior: allowHeavy ? 'smooth' : 'auto', block: 'start' });
      target.focus({ preventScroll: true });
    }
  };
  
  return (
    <section className="relative min-h-[88vh] flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <InverseSurface token="canvas" className="absolute inset-0" />
      </div>
      
      {/* Atmosphere - subtle emerald only */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div 
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-accent/10 dark:bg-brand-accent/5 rounded-full blur-3xl" 
          style={{ animation: allowLoop ? 'pulse 8s ease-in-out infinite' : 'none' }} 
        />
        <div 
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-primary/8 dark:bg-brand-primary/4 rounded-full blur-3xl" 
          style={{ animation: allowLoop ? 'pulse 10s ease-in-out 1s infinite' : 'none' }} 
        />
      </div>
      
      {/* Content - EXACT same container as Header */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className={`grid lg:grid-cols-2 gap-12 lg:gap-16 items-center ${isRTL ? 'lg:grid-flow-dense' : ''}`}>
          
          {/* Left Column: Content */}
          <div className={isRTL ? 'lg:col-start-2' : ''}>
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: allowHeavy ? 0.6 : 0.3 }}
              className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-full border border-brand-accent/20 dark:border-brand-accent/30 bg-brand-accent/5 dark:bg-brand-accent/10 mb-6`}
            >
              <Sparkles className="w-4 h-4 text-brand-accent dark:text-brand-accent-muted flex-shrink-0" aria-hidden="true" />
              <span className="relative flex h-2 w-2" aria-hidden="true">
                {allowLoop && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75" />
                )}
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-accent" />
              </span>
              <span className={`relative text-xs font-semibold text-brand-accent dark:text-brand-accent-muted ${language === 'ar' ? '' : 'uppercase tracking-wider'}`}>
                {eyebrowText}
              </span>
            </motion.div>
            
            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: allowHeavy ? 0.6 : 0.3, delay: allowHeavy ? 0.1 : 0 }}
              className="mb-6 text-primary-deep dark:text-white"
              style={{ 
                fontSize: 'clamp(2.75rem, 5vw, 4.5rem)',
                maxWidth: '650px',
                fontWeight: 800,
                letterSpacing: language === 'ar' ? '0' : '-0.02em',
                lineHeight: language === 'ar' ? 1.3 : 1.1,
                textWrap: 'balance'
              }}
              dir={dir}
            >
              {headingPart1}
              <span 
                className="relative inline-block text-brand-accent dark:text-brand-accent-muted"
                style={{
                  background: 'linear-gradient(to right, rgb(13, 158, 130), rgb(4, 77, 64))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  paddingBottom: '0.1em'
                }}
              >
                {headingHighlight}
                {allowHeavy && (
                  <svg
                    className="absolute -bottom-2 left-0 w-full h-3 pointer-events-none"
                    viewBox="0 0 300 12"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M2 6C50 3, 100 8, 150 5C200 2, 250 7, 298 5"
                      stroke="rgba(13, 158, 130, 0.4)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 1.2, delay: 0.5, ease: 'easeInOut' }}
                    />
                  </svg>
                )}
              </span>
              {headingPart2}
            </motion.h1>
            
            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: allowHeavy ? 0.6 : 0.3, delay: allowHeavy ? 0.2 : 0 }}
              className="text-lg sm:text-xl leading-relaxed mb-8 max-w-2xl text-primary-deep/90 dark:text-text-base/90 font-medium"
              dir={dir}
            >
              {descriptionText}
            </motion.p>
            
            {/* Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: allowHeavy ? 0.6 : 0.3, delay: allowHeavy ? 0.3 : 0 }}
              className="flex flex-wrap gap-4 mb-8"
            >
              <Link to="/contact">
                <button
                  className="group relative px-8 h-12 rounded-xl font-bold overflow-hidden transition-all hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2"
                  aria-label={language === 'ar' ? 'ابدأ مشروعك - انتقل إلى صفحة الاتصال' : 'Start Your Project - Go to contact page'}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-deep via-primary to-primary-deep dark:from-text-base dark:via-white dark:to-text-base" />
                  <span className="relative z-10 text-white dark:text-primary-deep flex items-center gap-2 font-bold">
                    {language === 'ar' ? 'ابدأ مشروعك' : 'Start Your Project'}
                    <ArrowRight 
                      className={`w-5 h-5 transition-transform ${isRTL ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} 
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </Link>
              
              <button
                onClick={scrollToServices}
                className="group px-8 h-12 rounded-xl font-semibold transition-all border-2 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2"
                style={{ 
                  borderColor: 'rgba(13, 158, 130, 0.5)',
                  backgroundColor: 'rgba(13, 158, 130, 0.08)',
                  color: 'rgb(4, 77, 64)'
                }}
                aria-label={language === 'ar' ? 'استكشف الخدمات - انتقل إلى قائمة الخدمات' : 'Explore Services - Scroll to services list'}
              >
                <span className="flex items-center gap-2">
                  {language === 'ar' ? 'استكشف الخدمات' : 'Explore Services'}
                  <ArrowRight 
                    className={`w-4 h-4 transition-transform ${isRTL ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`}
                    aria-hidden="true"
                  />
                </span>
              </button>
            </motion.div>
            
            {/* Stats Card - polished alignment */}
            {services.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: allowHeavy ? 0.6 : 0.3, delay: allowHeavy ? 0.4 : 0 }}
                className="inline-flex flex-col gap-3 p-4 rounded-xl border border-brand-accent/20 bg-brand-accent/5 dark:bg-brand-accent/10"
                dir={dir}
              >
                {/* Count + Label - same baseline */}
                <div className="flex items-baseline gap-2">
                  <span 
                    className="text-5xl font-bold tabular-nums"
                    style={{
                      background: 'linear-gradient(to right, rgb(13, 158, 130), rgb(4, 77, 64))',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text'
                    }}
                  >
                    {serviceCount}
                  </span>
                  <span className="text-lg font-semibold text-primary-deep/90 dark:text-text-base/90">
                    {language === 'ar' ? 'خدمة متاحة' : 'Services Available'}
                  </span>
                </div>
                
                {/* Service tag pill - NO stray › */}
                <div 
                  className="inline-flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white/60 dark:bg-inverse-bg/60 border border-brand-accent/30 min-w-[180px]"
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                  aria-label={`${language === 'ar' ? 'الخدمة الحالية' : 'Current service'}: ${typewriterText}`}
                >
                  {services[currentServiceIndex] && (() => {
                    const currentService = services[currentServiceIndex];
                    const IconComponent = getIcon(currentService.icon);
                    return <IconComponent className="w-4 h-4 text-brand-accent dark:text-brand-accent-muted flex-shrink-0" strokeWidth={2} aria-hidden="true" />;
                  })()}
                  <span className="text-sm font-medium text-primary-deep dark:text-text-base flex-1 truncate">
                    {typewriterText}
                    {allowLoop && <span className="inline-block w-0.5 h-3.5 bg-brand-accent ml-1 animate-pulse" aria-hidden="true" />}
                  </span>
                </div>
              </motion.div>
            )}
          </div>
          
          {/* Right Column: Constellation */}
          <div className={`relative hidden lg:block ${isRTL ? 'lg:col-start-1 lg:row-start-1' : ''}`}>
            <ConstellationStage
              services={services}
              stageRef={stageRef}
              mouseXSpring={mouseXSpring}
              mouseYSpring={mouseYSpring}
              allowHeavy={allowHeavy}
              allowLoop={allowLoop}
              language={language}
            />
          </div>
        </div>
      </div>
      
      {/* Scroll indicator - VISIBLE and functional */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: allowHeavy ? 0.6 : 0.3, delay: allowHeavy ? 1 : 0 }}
        onClick={scrollToServices}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 rounded-full"
        aria-label={language === 'ar' ? 'انتقل إلى الخدمات' : 'Scroll to services'}
      >
        <motion.div
          animate={allowLoop ? { y: [0, 6, 0] } : {}}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-6 h-10 border-2 border-brand-700/50 dark:border-brand-accent/40 rounded-full flex items-start justify-center p-2 group-hover:border-brand-accent transition-colors bg-white/5 dark:bg-black/10"
        >
          <motion.div
            animate={allowLoop ? { y: [0, 10, 0], opacity: [1, 0, 1] } : {}}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-1.5 h-2 bg-brand-700 dark:bg-brand-accent rounded-full"
            aria-hidden="true"
          />
        </motion.div>
      </motion.button>
    </section>
  );
}

/**
 * ConstellationStage - ONE unified coordinate system for all elements
 */
function ConstellationStage({ services, stageRef, mouseXSpring, mouseYSpring, allowHeavy, allowLoop, language }) {
  const activeServices = services.filter(s => s.is_active).slice(0, 6);
  
  const displayServices = activeServices.length > 0 ? activeServices : [
    { id: '1', slug: 'web', icon: 'Code', title: language === 'ar' ? 'ويب' : 'Web' },
    { id: '2', slug: 'mobile', icon: 'Smartphone', title: language === 'ar' ? 'موبايل' : 'Mobile' },
    { id: '3', slug: 'erp', icon: 'Layers', title: language === 'ar' ? 'ERP' : 'ERP' },
    { id: '4', slug: 'crm', icon: 'Database', title: language === 'ar' ? 'CRM' : 'CRM' },
    { id: '5', slug: 'data', icon: 'BarChart3', title: language === 'ar' ? 'بيانات' : 'Data' },
    { id: '6', slug: 'ai', icon: 'Bot', title: language === 'ar' ? 'ذكاء' : 'AI' }
  ];
  
  // Single wrapper with parallax applied HERE only
  return (
    <motion.div
      ref={stageRef}
      style={allowHeavy ? { x: mouseXSpring, y: mouseYSpring } : {}}
      className="relative w-full aspect-square max-w-[520px] mx-auto"
    >
      {/* SVG ring and connections - BEHIND cards (z-0) */}
      <svg 
        className="absolute inset-0 w-full h-full pointer-events-none" 
        viewBox="0 0 100 100"
        style={{ zIndex: 0 }}
        aria-hidden="true"
      >
        {/* Premium subtle orbit ring */}
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.25"
          className="text-brand-accent/30 dark:text-brand-accent/20"
        />
        
        {/* Faint connection lines */}
        {displayServices.map((service, idx) => {
          const angle = (idx / displayServices.length) * 360 - 90;
          const radius = 38;
          const x = 50 + radius * Math.cos((angle * Math.PI) / 180);
          const y = 50 + radius * Math.sin((angle * Math.PI) / 180);
          
          return (
            <motion.line
              key={`line-${service.id}`}
              x1="50"
              y1="50"
              x2={x}
              y2={y}
              className="stroke-brand-accent/15 dark:stroke-brand-accent/10"
              strokeWidth="0.2"
              strokeDasharray="0.5 1.5"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ 
                duration: allowHeavy ? 0.8 : 0,
                delay: allowHeavy ? 0.8 + idx * 0.1 : 0,
                ease: 'easeOut'
              }}
            />
          );
        })}
      </svg>
      
      {/* Center card - EXACTLY at 50%, 50% */}
      <div
        className="absolute z-20"
        style={{
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)'
        }}
      >
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: allowHeavy ? 0.8 : 0, delay: allowHeavy ? 0.4 : 0 }}
        >
          <div 
            className="relative w-24 h-24 rounded-2xl overflow-hidden border-2"
            style={{
              backgroundColor: 'rgba(13, 158, 130, 0.12)',
              borderColor: 'rgba(13, 158, 130, 0.4)',
              boxShadow: '0 8px 32px rgba(13, 158, 130, 0.2), 0 0 60px rgba(13, 158, 130, 0.15)'
            }}
          >
            <div 
              className="absolute inset-0 bg-gradient-to-br rounded-2xl"
              style={{
                backgroundImage: 'linear-gradient(135deg, rgba(13, 158, 130, 0.2), transparent, rgba(4, 77, 64, 0.2))'
              }}
            />
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              <Sparkles className="w-10 h-10 text-brand-accent dark:text-brand-accent-muted" strokeWidth={1.5} aria-hidden="true" />
            </div>
            {allowLoop && (
              <motion.div
                className="absolute inset-0 rounded-2xl"
                style={{
                  backgroundImage: 'linear-gradient(90deg, transparent, rgba(13, 158, 130, 0.25), transparent)'
                }}
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
              />
            )}
          </div>
        </motion.div>
      </div>
      
      {/* Service nodes - positioned on orbit with TWO-ELEMENT pattern */}
      {displayServices.map((service, idx) => {
        const angle = (idx / displayServices.length) * 360 - 90;
        const radius = 38; // matches ring radius
        const x = 50 + radius * Math.cos((angle * Math.PI) / 180);
        const y = 50 + radius * Math.sin((angle * Math.PI) / 180);
        
        const IconComponent = getIcon(service.icon);
        const title = language === 'ar' && service.title_ar 
          ? service.title_ar 
          : service.title_en || service.title || '';
        
        return (
          <ServiceNode
            key={service.id}
            x={x}
            y={y}
            icon={IconComponent}
            title={title}
            index={idx}
            allowHeavy={allowHeavy}
            allowLoop={allowLoop}
          />
        );
      })}
    </motion.div>
  );
}

/**
 * ServiceNode - Two-element pattern: outer for position, inner for animations
 */
function ServiceNode({ x, y, icon: Icon, title, index, allowHeavy, allowLoop }) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    // Outer: position only
    <div
      className="absolute z-10"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: 'translate(-50%, -50%)'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Inner: entrance + float animations */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ 
          opacity: 1, 
          scale: 1,
          y: allowLoop ? [0, -6, 0] : 0
        }}
        transition={{
          opacity: { duration: allowHeavy ? 0.6 : 0, delay: allowHeavy ? 0.6 + index * 0.1 : 0 },
          scale: { duration: allowHeavy ? 0.6 : 0, delay: allowHeavy ? 0.6 + index * 0.1 : 0, type: 'spring', stiffness: 200 },
          y: { duration: 3 + index * 0.3, repeat: Infinity, ease: 'easeInOut' }
        }}
      >
        <motion.div
          whileHover={allowHeavy ? { scale: 1.1 } : {}}
          transition={{ type: 'spring', stiffness: 400 }}
        >
          <div 
            className="w-16 h-16 rounded-xl overflow-hidden cursor-pointer relative border transition-all duration-300"
            style={{
              backgroundColor: 'rgba(13, 158, 130, 0.08)',
              borderColor: 'rgba(13, 158, 130, 0.3)',
              boxShadow: '0 4px 12px rgba(13, 158, 130, 0.1)'
            }}
          >
            <div className={`absolute inset-0 bg-gradient-to-br from-brand-accent/10 to-transparent rounded-xl transition-opacity ${isHovered ? 'opacity-100' : 'opacity-0'}`} />
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              <Icon className="w-7 h-7 text-brand-accent dark:text-brand-accent-muted" strokeWidth={1.5} aria-hidden="true" />
            </div>
          </div>
        </motion.div>
      </motion.div>
      
      {/* Tooltip */}
      {isHovered && title && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap pointer-events-none z-50"
        >
          <div 
            className="px-3 py-1.5 rounded-lg border border-brand-accent/30 shadow-lg backdrop-blur-sm"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)'
            }}
          >
            <span className="text-xs font-medium text-primary-deep">
              {title}
            </span>
          </div>
        </motion.div>
      )}
    </div>
  );
}
