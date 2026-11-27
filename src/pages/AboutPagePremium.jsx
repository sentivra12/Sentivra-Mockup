import { useState, useEffect, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Smartphone, Layers, Database, BarChart3, Bot, Target, MessageSquare, Users, Search, Shield, ShieldCheck, MessageCircle, RefreshCw, Headphones, Globe, Clock, MapPin, Sparkles, Palette, TrendingUp, Briefcase } from 'lucide-react';
import { useTranslation } from '@/i18n/useTranslation';
import { useServices } from '@/hooks/useContent';
import { CONTACT_INFO } from '@/data/sharedConstants';
import { companyValues, engineeringPrinciples, processSteps, technologies, companyConfig } from '@/config/company';
import { getIcon } from '@/utils/iconMap';

export default function AboutPagePremium() {
  const { t, language } = useTranslation();
  const isRTL = language === 'ar';
  const dir = isRTL ? 'rtl' : 'ltr';
  const { data: servicesData = [] } = useServices();
  const [isVisible, setIsVisible] = useState(false);
  const observerRef = useRef(null);
  
  useEffect(() => {
    if (observerRef.current) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setIsVisible(true);
        });
      }, { threshold: 0.1, rootMargin: '50px' });
      observer.observe(observerRef.current);
      return () => observer.disconnect();
    }
  }, []);
  
  const activeServices = useMemo(() => {
    return servicesData.filter(s => s.is_active).slice(0, 6).map(s => ({
      slug: s.slug,
      name: language === 'ar' ? (s.title_ar || s.title) : (s.title_en || s.title),
      desc: language === 'ar' ? (s.short_desc_ar || s.short_desc || '') : (s.short_desc_en || s.short_desc || ''),
      icon: getIcon(s.slug)
    }));
  }, [servicesData, language]);
  
  const whatsappMessage = encodeURIComponent(language === 'ar' ? 'مرحباً، أرغب في معرفة المزيد عن خدماتكم' : 'Hello, I would like to learn more about your services');
  const whatsappLink = `https://wa.me/${CONTACT_INFO.whatsapp.replace(/[^0-9]/g, '')}?text=${whatsappMessage}`;
  
  const atAGlanceFacts = useMemo(() => [
    { icon: Layers, label: language === 'ar' ? 'خطوط خدمة' : 'Service Lines', value: `${activeServices.length}`, suffix: '' },
    { icon: Globe, label: language === 'ar' ? 'اللغات' : 'Languages', value: language === 'ar' ? 'عربي + إنجليزي' : 'Arabic + English', suffix: '' },
    { icon: Clock, label: language === 'ar' ? 'وقت الرد' : 'Response Time', value: '24', suffix: language === 'ar' ? 'ساعة' : 'hours' },
    { icon: Sparkles, label: language === 'ar' ? 'الاستشارة' : 'Consultation', value: language === 'ar' ? 'مجانية' : 'Free', suffix: '' },
    { icon: MapPin, label: language === 'ar' ? 'الموقع' : 'Location', value: language === 'ar' ? 'مدينة السادات، مصر' : 'Sadat City, Egypt', suffix: '' }
  ], [activeServices.length, language]);
  
  const teamCapabilities = useMemo(() => [
    {
      icon: Code2,
      title: language === 'ar' ? 'هندسة البرمجيات' : 'Software Engineering',
      desc: language === 'ar' ? 'تطوير تطبيقات ويب وموبايل وأنظمة معقدة' : 'Building web apps, mobile apps, and complex systems',
      skills: language === 'ar' ? ['React / Next.js', 'Node.js / Python', 'TypeScript'] : ['React / Next.js', 'Node.js / Python', 'TypeScript']
    },
    {
      icon: Palette,
      title: language === 'ar' ? 'تصميم UI/UX' : 'UI/UX Design',
      desc: language === 'ar' ? 'واجهات مستخدم نظيفة وتجربة استخدام بديهية' : 'Clean interfaces and intuitive user experiences',
      skills: language === 'ar' ? ['تصميم واجهات', 'تجربة مستخدم', 'نماذج أولية'] : ['Interface Design', 'User Experience', 'Prototyping']
    },
    {
      icon: TrendingUp,
      title: language === 'ar' ? 'البيانات والذكاء الاصطناعي' : 'Data & AI',
      desc: language === 'ar' ? 'تحليل بيانات، ذكاء أعمال، ونماذج AI' : 'Data analysis, business intelligence, and AI models',
      skills: language === 'ar' ? ['تحليل البيانات', 'ذكاء الأعمال', 'التعلم الآلي'] : ['Data Analysis', 'BI Dashboards', 'Machine Learning']
    },
    {
      icon: Briefcase,
      title: language === 'ar' ? 'إدارة المشاريع' : 'Project Management',
      desc: language === 'ar' ? 'تخطيط المشاريع، تنسيق الفرق، وضمان الجودة' : 'Project planning, team coordination, and quality assurance',
      skills: language === 'ar' ? ['تخطيط', 'تنسيق', 'ضمان جودة'] : ['Planning', 'Coordination', 'QA']
    }
  ], [language]);
  
  // Service nodes at exact 60° intervals on a circle of radius 34%
  const serviceNodes = useMemo(() => {
    const radius = 34; // %
    const center = 50; // %
    const angleStep = 60; // degrees
    const startAngle = -90; // start at top
    
    const services = [
      { slug: 'web-development', icon: Code2, labelEn: 'WEB', labelAr: 'ويب' },
      { slug: 'mobile-apps', icon: Smartphone, labelEn: 'MOBILE', labelAr: 'موبايل' },
      { slug: 'erp-systems', icon: Layers, labelEn: 'ERP', labelAr: 'ERP' },
      { slug: 'crm-solutions', icon: Database, labelEn: 'CRM', labelAr: 'CRM' },
      { slug: 'data-bi', icon: BarChart3, labelEn: 'DATA', labelAr: 'بيانات' },
      { slug: 'ai-chatbot', icon: Bot, labelEn: 'AI', labelAr: 'AI' }
    ];
    
    return services.map((service, i) => {
      const angle = (startAngle + i * angleStep) * (Math.PI / 180);
      const x = center + radius * Math.cos(angle);
      const y = center + radius * Math.sin(angle);
      
      // Label offset (radially outward)
      const labelRadius = radius + 10;
      const labelX = center + labelRadius * Math.cos(angle);
      const labelY = center + labelRadius * Math.sin(angle);
      
      return {
        ...service,
        x,
        y,
        labelX,
        labelY,
        angle: (startAngle + i * angleStep + 360) % 360,
        label: language === 'ar' ? service.labelAr : service.labelEn
      };
    });
  }, [language]);
  
  const jsonLd = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return [
      { '@context': 'https://schema.org', '@type': 'Organization', name: 'Sentivra', url: window.location.origin, logo: `${window.location.origin}/logo.png`, description: language === 'ar' ? 'شركة تطوير برمجيات في مصر متخصصة في تطبيقات الويب والموبايل وأنظمة ERP وCRM' : 'Software development company in Egypt specializing in web, mobile, ERP, and CRM solutions', email: CONTACT_INFO.email, telephone: CONTACT_INFO.phone, address: { '@type': 'PostalAddress', addressLocality: 'Sadat City', addressCountry: 'EG' } },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: language === 'ar' ? 'الرئيسية' : 'Home', item: window.location.origin }, { '@type': 'ListItem', position: 2, name: language === 'ar' ? 'من نحن' : 'About', item: `${window.location.origin}/about` }] }
    ];
  }, [language]);
  
  return (
    <>
      <Helmet>
        <title>{language === 'ar' ? 'من نحن - Sentivra' : 'About Us - Sentivra'}</title>
        <meta name="description" content={language === 'ar' ? 'تعرف على Sentivra - فريق تطوير برمجيات في مصر متخصص في بناء حلول ويب وموبايل وERP وCRM مخصصة للشركات.' : 'Learn about Sentivra - a software development team in Egypt specializing in building custom web, mobile, ERP, and CRM solutions for businesses.'} />
        <link rel="canonical" href={typeof window !== 'undefined' ? `${window.location.origin}/about` : ''} />
        {jsonLd && jsonLd.map((ld, i) => <script key={i} type="application/ld+json">{JSON.stringify(ld)}</script>)}
      </Helmet>
      
      <div className="min-h-screen bg-color-background dark:bg-gray-900" dir={dir}>
        {/* Hero Section - Dark emerald with decorative system visual */}
        <section className="relative overflow-hidden" style={{ background: 'linear-gradient(to bottom, #01120F 0%, #02231E 50%, #033830 100%)', minHeight: '640px' }} data-hero-dark="true">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle, rgba(16, 185, 129, 0.15) 1px, transparent 1px)', backgroundSize: '24px 24px', maskImage: 'radial-gradient(ellipse 80% 60% at 50% 40%, black 0%, transparent 100%)', WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 40%, black 0%, transparent 100%)' }} aria-hidden="true" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] opacity-20 blur-[100px]" style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }} aria-hidden="true" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 md:pt-40 md:pb-24">
            <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center ${isRTL ? 'lg:grid-flow-dense' : ''}`}>
              <div className={isRTL ? 'lg:col-start-2' : ''}>
                <nav className={`flex items-center gap-2 mb-6 text-sm ${isRTL ? 'flex-row-reverse' : ''}`} aria-label="Breadcrumb">
                  <Link to="/" className="text-emerald-200/80 hover:text-emerald-200 transition-colors">{language === 'ar' ? 'الرئيسية' : 'Home'}</Link>
                  <span className="text-emerald-300/50">/</span>
                  <span className="text-emerald-200">{language === 'ar' ? 'من نحن' : 'About'}</span>
                </nav>
                <div className="mb-5"><span className="text-xs text-emerald-400/70 uppercase tracking-wider font-medium" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.15em' }}>{language === 'ar' ? 'من نحن' : 'ABOUT SENTIVRA'}</span></div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.15] mb-6" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                  {language === 'ar' ? (
                    <>
                      <span>فريق يبني </span>
                      <span className="text-gradient-accent">تأثيراً حقيقياً</span>
                    </>
                  ) : (
                    <>
                      <span>A Team That Builds </span>
                      <span className="text-gradient-accent">Real Impact</span>
                    </>
                  )}
                </h1>
                <p className="text-lg text-emerald-100/90 leading-relaxed mb-8 max-w-xl" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{language === 'ar' ? 'نحن فريق من المهندسين والمصممين في مصر نبني حلول برمجية مخصصة للشركات. لا وعود فارغة، فقط أنظمة تعمل بكفاءة وتحل مشاكل حقيقية.' : "We're a team of engineers and designers in Egypt building custom software solutions for businesses. No empty promises—just systems that work efficiently and solve real problems."}</p>
                <div className={`flex items-center gap-4 flex-wrap ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <Link to="/contact" className={`inline-flex items-center gap-2 px-7 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl font-semibold transition-all shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/40 ${isRTL ? 'flex-row-reverse' : ''}`} style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}><span>{language === 'ar' ? 'ابدأ مشروعك' : 'Start Your Project'}</span><ArrowRight className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`} /></Link>
                  <Link to="/services" className={`inline-flex items-center gap-2 px-7 py-3.5 bg-transparent border-2 border-emerald-400/40 hover:border-emerald-400/60 text-emerald-200 hover:bg-emerald-500/10 rounded-xl font-semibold transition-all ${isRTL ? 'flex-row-reverse' : ''}`} style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}><span>{language === 'ar' ? 'عرض الخدمات' : 'View Services'}</span></Link>
                </div>
              </div>
              
              {/* Decorative System Overview Visual - Rebuilt with proper geometry */}
              <div className={`hidden min-[400px]:flex lg:flex items-center justify-center ${isRTL ? 'lg:col-start-1 lg:row-start-1' : ''}`}>
                <div className="relative w-full max-w-[520px] aspect-square p-8" style={{ animation: 'float 6s ease-in-out infinite' }}>
                  {/* SVG underlay - rings and connection lines */}
                  <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" style={{ filter: 'drop-shadow(0 0 24px rgba(16, 185, 129, 0.2))' }} aria-hidden="true">
                    <defs>
                      <linearGradient id="coreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#059669" />
                        <stop offset="100%" stopColor="#10b981" />
                      </linearGradient>
                      <filter id="glow">
                        <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
                        <feMerge>
                          <feMergeNode in="coloredBlur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>
                    
                    {/* Outer ring through nodes */}
                    <circle cx="50" cy="50" r="34" fill="none" stroke="#10b981" strokeWidth="1" opacity="0.25" vectorEffect="non-scaling-stroke" />
                    
                    {/* Inner ring around core */}
                    <circle cx="50" cy="50" r="12" fill="none" stroke="#10b981" strokeWidth="1" opacity="0.2" vectorEffect="non-scaling-stroke" />
                    
                    {/* Connection lines from core edge to node edge */}
                    {serviceNodes.map((node, i) => {
                      const angle = (node.angle - 90) * (Math.PI / 180);
                      const coreRadius = 10;
                      const nodeRadius = 3.5;
                      const startX = 50 + coreRadius * Math.cos(angle);
                      const startY = 50 + coreRadius * Math.sin(angle);
                      const endX = node.x - nodeRadius * Math.cos(angle);
                      const endY = node.y - nodeRadius * Math.sin(angle);
                      const pathId = `path-${i}`;
                      
                      return (
                        <g key={i}>
                          <path
                            id={pathId}
                            d={`M ${startX} ${startY} L ${endX} ${endY}`}
                            stroke="#10b981"
                            strokeWidth="1"
                            opacity="0.35"
                            vectorEffect="non-scaling-stroke"
                          />
                          {/* Data pulse dot */}
                          <circle r="0.8" fill="#10b981" filter="url(#glow)" className="motion-safe:animate-pulse">
                            <animateMotion dur="3s" repeatCount="indefinite" begin={`${i * 0.5}s`}>
                              <mpath href={`#${pathId}`} />
                            </animateMotion>
                          </circle>
                        </g>
                      );
                    })}
                    
                    {/* Central Sentivra core */}
                    <g>
                      <circle cx="50" cy="50" r="10" fill="url(#coreGradient)" stroke="#10b981" strokeWidth="1.2" opacity="0.95" vectorEffect="non-scaling-stroke" />
                      <text x="50" y="52" textAnchor="middle" fill="#fff" fontSize="4.5" fontWeight="600" fontFamily="Inter, sans-serif">Sentivra</text>
                      
                      {/* Pulsing glow ring */}
                      <circle cx="50" cy="50" r="10" fill="none" stroke="#10b981" strokeWidth="0.8" opacity="0" className="motion-safe:animate-ping" style={{ animationDuration: '3s' }} />
                    </g>
                  </svg>
                  
                  {/* HTML nodes positioned with percentages */}
                  {serviceNodes.map((node, i) => {
                    const Icon = node.icon;
                    return (
                      <Link
                        key={i}
                        to={`/services/${node.slug}`}
                        className="group absolute"
                        style={{
                          left: `${node.x}%`,
                          top: `${node.y}%`,
                          transform: 'translate(-50%, -50%)'
                        }}
                        aria-label={`${node.label} - ${language === 'ar' ? 'خدمات' : 'Services'}`}
                      >
                        {/* Glass node circle */}
                        <div className="relative w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-focus:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400 focus-visible:outline-offset-2" style={{ background: 'rgba(16, 185, 129, 0.12)', border: '1.5px solid rgba(16, 185, 129, 0.4)', boxShadow: '0 0 16px rgba(16, 185, 129, 0.2)', backdropFilter: 'blur(8px)' }}>
                          <Icon className="w-7 h-7 md:w-8 md:h-8 text-emerald-400 group-hover:text-emerald-300 transition-colors" strokeWidth={1.5} />
                          <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'radial-gradient(circle, rgba(16, 185, 129, 0.2) 0%, transparent 70%)', filter: 'blur(8px)' }} />
                        </div>
                        
                        {/* Label positioned radially outward */}
                        <div
                          className="absolute whitespace-nowrap text-xs md:text-[13px] font-medium text-emerald-200/90 group-hover:text-emerald-100 transition-colors"
                          style={{
                            left: `${((node.labelX - node.x) / node.x) * 100}%`,
                            top: `${((node.labelY - node.y) / node.y) * 100}%`,
                            transform: 'translate(-50%, -50%)',
                            fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace',
                            textTransform: language === 'ar' ? 'none' : 'uppercase',
                            letterSpacing: language === 'ar' ? '0' : '0.05em'
                          }}
                        >
                          {node.label}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* What We Do - 2-column layout */}
        <section className="py-16 md:py-24 bg-frost-soft dark:bg-gray-900/30" ref={observerRef} style={{ contentVisibility: 'auto', containIntrinsicSize: '0 600px' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`grid grid-cols-1 lg:grid-cols-12 gap-12 items-start ${isRTL ? 'lg:grid-flow-dense' : ''}`}>
              <div className={`lg:col-span-5 ${isRTL ? 'lg:col-start-8 text-right' : 'text-left'}`}>
                <span className="text-xs text-brand-main dark:text-brand-400 uppercase tracking-wider font-semibold" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.15em' }}>{language === 'ar' ? 'ماذا نفعل' : 'WHAT WE DO'}</span>
                <h2 className="text-3xl md:text-4xl font-bold text-primary-deep dark:text-white mt-3 mb-6" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                  {language === 'ar' ? (
                    <>
                      <span>نبني حلول </span>
                      <span className="text-gradient-accent">برمجية مخصصة</span>
                    </>
                  ) : (
                    <>
                      <span>We Build </span>
                      <span className="text-gradient-accent">Custom Software</span>
                    </>
                  )}
                </h2>
                <div className="space-y-4 mb-6">
                  <p className="text-lg text-text-muted dark:text-gray-300 leading-relaxed" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{language === 'ar' ? 'Sentivra فريق تطوير برمجيات مقره في مصر. نعمل مع شركات في مصر والشرق الأوسط لبناء تطبيقات ويب وموبايل وأنظمة ERP وCRM مخصصة.' : 'Sentivra is a software development team based in Egypt. We work with businesses across Egypt and the Middle East to build custom web applications, mobile apps, ERP systems, and CRM solutions.'}</p>
                  <p className="text-text-muted dark:text-gray-300 leading-relaxed" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{language === 'ar' ? 'نركز على الجودة الهندسية، التواصل الشفاف، والشراكات طويلة الأمد. لا نبني حلول عامة - كل مشروع مصمم خصيصاً لحل مشاكل حقيقية لعملائنا.' : "We focus on engineering quality, transparent communication, and long-term partnerships. We don't build generic solutions—every project is designed to solve real problems for our clients."}</p>
                </div>
                <Link to="/services" className={`inline-flex items-center gap-2 text-brand-main dark:text-brand-400 hover:text-brand-600 dark:hover:text-brand-300 font-semibold transition-colors ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <span>{language === 'ar' ? 'عرض جميع الخدمات' : 'View All Services'}</span>
                  <ArrowRight className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`} />
                </Link>
              </div>
              <div className={`lg:col-span-7 ${isRTL ? 'lg:col-start-1 lg:row-start-1' : ''}`}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activeServices.map((service, i) => {
                    const Icon = service.icon;
                    return (
                      <Link key={service.slug} to={`/services/${service.slug}`} className="group bg-color-background dark:bg-gray-800/50 rounded-xl border border-frost dark:border-gray-700 hover:border-brand-main/30 dark:hover:border-brand-main/40 p-6 transition-all hover:shadow-lg h-full" style={{ transform: isVisible ? 'translateY(0)' : 'translateY(20px)', opacity: isVisible ? 1 : 0, transition: `all 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${i * 0.1}s` }}>
                        <div className={`flex items-start gap-4 h-full ${isRTL ? 'flex-row-reverse' : ''}`}>
                          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-brand-main/10 dark:bg-brand-main/20 border border-brand-main/20 dark:border-brand-main/30 flex-shrink-0 group-hover:bg-brand-main/20 dark:group-hover:bg-brand-main/30 transition-colors">
                            <Icon className="w-6 h-6 text-brand-main dark:text-brand-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-primary-deep dark:text-white mb-2 group-hover:text-brand-main dark:group-hover:text-brand-400 transition-colors" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{service.name}</h3>
                            <p className="text-sm text-text-muted dark:text-gray-400 leading-relaxed line-clamp-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{service.desc}</p>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Engineering Principles */}
        <section className="py-16 md:py-24 bg-color-background dark:bg-gray-900 relative overflow-hidden" style={{ contentVisibility: 'auto', containIntrinsicSize: '0 800px' }}>
          <div className="absolute inset-0 opacity-20 dark:opacity-10" style={{ backgroundImage: 'radial-gradient(circle, rgba(16, 185, 129, 0.08) 1px, transparent 1px)', backgroundSize: '32px 32px' }} aria-hidden="true" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`mb-12 ${isRTL ? 'text-right' : 'text-left'}`}>
              <span className="text-xs text-brand-main dark:text-brand-400 uppercase tracking-wider font-semibold" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.15em' }}>{language === 'ar' ? 'كيف نبني' : 'HOW WE BUILD'}</span>
              <h2 className="text-3xl md:text-4xl font-bold text-primary-deep dark:text-white mt-3" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                {language === 'ar' ? (
                  <>
                    <span>مبادئ </span>
                    <span className="text-gradient-accent">الهندسة</span>
                  </>
                ) : (
                  <>
                    <span>Engineering </span>
                    <span className="text-gradient-accent">Principles</span>
                  </>
                )}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {engineeringPrinciples.map((principle, i) => {
                const Icon = getIcon(principle.icon);
                return (
                  <div key={i} className="group bg-color-background dark:bg-gray-800/50 rounded-xl border border-frost dark:border-gray-700 p-6 hover:border-brand-main/30 dark:hover:border-brand-main/40 transition-all hover:shadow-lg h-full relative overflow-hidden" style={{ transform: isVisible ? 'translateY(0)' : 'translateY(20px)', opacity: isVisible ? 1 : 0, transition: `all 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${i * 0.1}s` }}>
                    <div className={`absolute top-4 ${isRTL ? 'left-4' : 'right-4'} text-xs text-brand-main/40 dark:text-brand-400/30 font-mono`}>{String(i + 1).padStart(2, '0')}</div>
                    <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-brand-main/10 dark:bg-brand-main/20 border-2 border-brand-main/20 dark:border-brand-main/30 mb-4 group-hover:border-brand-main/40 dark:group-hover:border-brand-main/50 group-hover:scale-105 transition-all">
                      <Icon className="w-7 h-7 text-brand-main dark:text-brand-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-primary-deep dark:text-white mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{principle.title[language]}</h3>
                    <p className="text-sm text-text-muted dark:text-gray-400 leading-relaxed" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{principle.desc[language]}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
        
        {/* Process - Connected timeline */}
        <section className="py-16 md:py-24 bg-frost-soft dark:bg-gray-900/30 relative overflow-hidden" style={{ contentVisibility: 'auto', containIntrinsicSize: '0 500px' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`mb-12 ${isRTL ? 'text-right' : 'text-left'}`}>
              <span className="text-xs text-brand-main dark:text-brand-400 uppercase tracking-wider font-semibold" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.15em' }}>{language === 'ar' ? 'عمليتنا' : 'OUR PROCESS'}</span>
              <h2 className="text-3xl md:text-4xl font-bold text-primary-deep dark:text-white mt-3" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                {language === 'ar' ? (
                  <>
                    <span>كيف </span>
                    <span className="text-gradient-accent">نعمل معك</span>
                  </>
                ) : (
                  <>
                    <span>How We </span>
                    <span className="text-gradient-accent">Work With You</span>
                  </>
                )}
              </h2>
            </div>
            <div className="relative">
              {/* Timeline line - horizontal on desktop, vertical on mobile */}
              <div className={`hidden md:block absolute top-10 ${isRTL ? 'right-[16.666%]' : 'left-[16.666%]'} w-[66.666%] h-0.5`} style={{ background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.5) 0%, rgba(16, 185, 129, 0.3) 50%, rgba(16, 185, 129, 0.5) 100%)' }} aria-hidden="true" />
              
              <div className={`grid grid-cols-1 md:grid-cols-3 gap-8 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
                {processSteps.map((step, i) => (
                  <div key={i} className="relative" style={{ transform: isVisible ? 'translateY(0)' : 'translateY(20px)', opacity: isVisible ? 1 : 0, transition: `all 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${i * 0.15}s` }}>
                    <div className="flex flex-col items-center md:items-start">
                      {/* Numbered node */}
                      <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-brand-main/10 dark:bg-brand-main/20 border-2 border-brand-main/40 dark:border-brand-main/50 mb-6 z-10" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        <span className="text-brand-main dark:text-brand-400 font-bold text-2xl">{String(i + 1).padStart(2, '0')}</span>
                        <div className="absolute inset-0 rounded-full bg-brand-main/20 dark:bg-brand-main/30 blur opacity-50" aria-hidden="true" />
                      </div>
                      
                      {/* Card */}
                      <div className="w-full bg-color-background dark:bg-gray-800/50 rounded-xl p-6 border border-frost dark:border-gray-700 hover:border-brand-main/30 dark:hover:border-brand-main/40 transition-all hover:shadow-lg">
                        <h3 className="text-xl font-semibold text-primary-deep dark:text-white mb-3 text-center md:text-left" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{step.title[language]}</h3>
                        <p className="text-sm text-text-muted dark:text-gray-400 leading-relaxed text-center md:text-left" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{step.desc[language]}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        
        {/* Values */}
        <section className="py-16 md:py-24 bg-color-background dark:bg-gray-900 relative overflow-hidden" style={{ contentVisibility: 'auto', containIntrinsicSize: '0 600px' }}>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`mb-12 ${isRTL ? 'text-right' : 'text-left'}`}>
              <span className="text-xs text-brand-main dark:text-brand-400 uppercase tracking-wider font-semibold" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.15em' }}>{language === 'ar' ? 'قيمنا' : 'OUR VALUES'}</span>
              <h2 className="text-3xl md:text-4xl font-bold text-primary-deep dark:text-white mt-3" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                {language === 'ar' ? (
                  <>
                    <span>ما </span>
                    <span className="text-gradient-accent">يحركنا</span>
                  </>
                ) : (
                  <>
                    <span>What </span>
                    <span className="text-gradient-accent">Drives Us</span>
                  </>
                )}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {companyValues.map((value, i) => {
                const Icon = getIcon(value.icon);
                return (
                  <div key={i} className="group relative bg-color-background dark:bg-gray-800/50 rounded-xl border border-frost dark:border-gray-700 p-6 hover:border-brand-main/30 dark:hover:border-brand-main/40 transition-all hover:shadow-lg h-full" style={{ transform: isVisible ? 'translateY(0)' : 'translateY(20px)', opacity: isVisible ? 1 : 0, transition: `all 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${i * 0.1}s` }}>
                    <div className={`absolute top-4 ${isRTL ? 'left-4' : 'right-4'} text-xs text-brand-main/30 dark:text-brand-400/20 font-mono`}>{String(i + 1).padStart(2, '0')}</div>
                    <div className="flex flex-col h-full">
                      <div className="flex items-center justify-center w-16 h-16 rounded-xl border-2 border-brand-main/20 dark:border-brand-main/30 group-hover:border-brand-main/40 dark:group-hover:border-brand-main/50 mb-4 transition-all group-hover:bg-brand-main/5 dark:group-hover:bg-brand-main/10">
                        <Icon className="w-8 h-8 text-brand-main dark:text-brand-400" strokeWidth={1.5} />
                      </div>
                      <h3 className="text-lg font-semibold text-primary-deep dark:text-white mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{value.title[language]}</h3>
                      <p className="text-sm text-text-muted dark:text-gray-400 leading-relaxed flex-1" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{value.desc[language]}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
        
        {/* Technologies - Improved marquee */}
        <section className="py-16 md:py-24 bg-frost-soft dark:bg-gray-900/30 overflow-hidden" style={{ contentVisibility: 'auto', containIntrinsicSize: '0 350px' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
            <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
              <span className="text-xs text-brand-main dark:text-brand-400 uppercase tracking-wider font-semibold" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.15em' }}>{language === 'ar' ? 'التقنيات' : 'TECHNOLOGIES'}</span>
              <h2 className="text-3xl md:text-4xl font-bold text-primary-deep dark:text-white mt-3" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                {language === 'ar' ? (
                  <>
                    <span>نعمل بأدوات </span>
                    <span className="text-gradient-accent">حديثة</span>
                  </>
                ) : (
                  <>
                    <span>We Work With </span>
                    <span className="text-gradient-accent">Modern Tools</span>
                  </>
                )}
              </h2>
            </div>
          </div>
          <div className="relative">
            <div className={`absolute top-0 ${isRTL ? 'right-0' : 'left-0'} w-32 h-full z-10 pointer-events-none`} style={{ background: `linear-gradient(to ${isRTL ? 'left' : 'right'}, var(--color-background) 0%, transparent 100%)` }} aria-hidden="true" />
            <div className={`absolute top-0 ${isRTL ? 'left-0' : 'right-0'} w-32 h-full z-10 pointer-events-none`} style={{ background: `linear-gradient(to ${isRTL ? 'right' : 'left'}, var(--color-background) 0%, transparent 100%)` }} aria-hidden="true" />
            <div className="tech-marquee-wrapper overflow-hidden">
              <div className={`tech-marquee ${isRTL ? 'tech-marquee-rtl' : ''} flex gap-4 py-4`}>
                {[...technologies, ...technologies].map((tech, i) => (
                  <span key={i} className="inline-flex items-center px-5 py-2.5 rounded-lg bg-color-background dark:bg-gray-800/70 border border-frost dark:border-gray-700 text-primary-deep dark:text-white text-sm font-medium whitespace-nowrap hover:border-brand-main/30 dark:hover:border-brand-main/40 transition-colors" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{tech}</span>
                ))}
              </div>
            </div>
          </div>
        </section>
        
        {/* Team Capabilities */}
        <section className="py-16 md:py-24 bg-color-background dark:bg-gray-900" style={{ contentVisibility: 'auto', containIntrinsicSize: '0 500px' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`mb-12 ${isRTL ? 'text-right' : 'text-left'}`}>
              <span className="text-xs text-brand-main dark:text-brand-400 uppercase tracking-wider font-semibold" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.15em' }}>{language === 'ar' ? 'الفريق' : 'THE TEAM'}</span>
              <h2 className="text-3xl md:text-4xl font-bold text-primary-deep dark:text-white mt-3 mb-4" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                {language === 'ar' ? (
                  <>
                    <span>فريق </span>
                    <span className="text-gradient-accent">متعدد التخصصات</span>
                  </>
                ) : (
                  <>
                    <span>A </span>
                    <span className="text-gradient-accent">Multidisciplinary</span>
                    <span> Team</span>
                  </>
                )}
              </h2>
              <p className="text-lg text-text-muted dark:text-gray-300 max-w-3xl" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{language === 'ar' ? 'مصممون، مهندسون، ومتخصصو بيانات يعملون كفريق واحد لبناء حلول مخصصة.' : 'Designers, engineers, and data specialists working as one team to build custom solutions.'}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {teamCapabilities.map((capability, i) => {
                const Icon = capability.icon;
                return (
                  <div key={i} className="bg-color-background dark:bg-gray-800/50 rounded-xl border border-frost dark:border-gray-700 p-6 hover:border-brand-main/30 dark:hover:border-brand-main/40 transition-all hover:shadow-lg h-full" style={{ transform: isVisible ? 'translateY(0)' : 'translateY(20px)', opacity: isVisible ? 1 : 0, transition: `all 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${i * 0.1}s` }}>
                    <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-brand-main/10 dark:bg-brand-main/20 border border-brand-main/20 dark:border-brand-main/30 mb-4">
                      <Icon className="w-7 h-7 text-brand-main dark:text-brand-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-primary-deep dark:text-white mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{capability.title}</h3>
                    <p className="text-sm text-text-muted dark:text-gray-400 leading-relaxed mb-4" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{capability.desc}</p>
                    <div className={`flex flex-wrap gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      {capability.skills.map((skill, j) => (
                        <span key={j} className="text-xs px-3 py-1 rounded-md bg-brand-main/10 dark:bg-brand-main/20 text-brand-main dark:text-brand-400 border border-brand-main/20 dark:border-brand-main/30" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace' }}>{skill}</span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
        
        {/* At a Glance */}
        <section className="py-16 md:py-24 bg-frost-soft dark:bg-gray-900/30" style={{ contentVisibility: 'auto', containIntrinsicSize: '0 300px' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`mb-12 ${isRTL ? 'text-right' : 'text-left'}`}>
              <span className="text-xs text-brand-main dark:text-brand-400 uppercase tracking-wider font-semibold" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.15em' }}>{language === 'ar' ? 'نظرة سريعة' : 'AT A GLANCE'}</span>
              <h2 className="text-3xl md:text-4xl font-bold text-primary-deep dark:text-white mt-3" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                {language === 'ar' ? (
                  <>
                    <span>Sentivra </span>
                    <span className="text-gradient-accent">اليوم</span>
                  </>
                ) : (
                  <>
                    <span>Sentivra </span>
                    <span className="text-gradient-accent">Today</span>
                  </>
                )}
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
              {atAGlanceFacts.map((fact, i) => {
                const Icon = fact.icon;
                return (
                  <div key={i} className="bg-color-background dark:bg-gray-800/50 rounded-xl border border-frost dark:border-gray-700 p-6 text-center hover:border-brand-main/30 dark:hover:border-brand-main/40 transition-all hover:shadow-lg" style={{ transform: isVisible ? 'translateY(0)' : 'translateY(20px)', opacity: isVisible ? 1 : 0, transition: `all 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${i * 0.1}s` }}>
                    <div className="flex items-center justify-center w-12 h-12 rounded-xl border-2 border-brand-main/20 dark:border-brand-main/30 mx-auto mb-3">
                      <Icon className="w-6 h-6 text-brand-main dark:text-brand-400" strokeWidth={2} />
                    </div>
                    <div className="text-2xl font-bold text-primary-deep dark:text-white mb-1" style={{ fontFamily: 'Inter, sans-serif' }}>{fact.value}</div>
                    {fact.suffix && <div className="text-xs text-text-muted dark:text-gray-400 uppercase tracking-wide mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.1em' }}>{fact.suffix}</div>}
                    <div className="text-xs text-text-muted dark:text-gray-400" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{fact.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
        
        {/* Final CTA - Dark emerald with glow */}
        <section className="relative overflow-hidden py-16 md:py-20" style={{ background: 'linear-gradient(135deg, #01231E 0%, #033830 50%, #059669 100%)', contentVisibility: 'auto', containIntrinsicSize: '0 250px' }}>
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle, rgba(16, 185, 129, 0.2) 1px, transparent 1px)', backgroundSize: '32px 32px' }} aria-hidden="true" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] opacity-30 blur-[80px]" style={{ background: 'radial-gradient(ellipse, #10b981 0%, transparent 60%)' }} aria-hidden="true" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`flex flex-col md:flex-row items-center justify-between gap-6 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
              <div className={`text-center md:text-left ${isRTL ? 'md:text-right' : ''}`}>
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{language === 'ar' ? 'مستعد لبناء شيء عظيم؟' : 'Ready to Build Something Great?'}</h3>
                <p className="text-emerald-50/90 text-lg" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>{language === 'ar' ? 'لنتحدث عن مشروعك' : "Let's talk about your project"}</p>
              </div>
              <div className={`flex items-center gap-4 flex-wrap justify-center ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Link to="/contact" className={`inline-flex items-center gap-2 px-7 py-3.5 bg-white text-emerald-700 hover:bg-emerald-50 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl ${isRTL ? 'flex-row-reverse' : ''}`} style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}><span>{language === 'ar' ? 'ابدأ مشروعك' : 'Start Your Project'}</span><ArrowRight className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`} /></Link>
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 px-7 py-3.5 bg-transparent border-2 border-white/40 hover:border-white/60 text-white hover:bg-white/10 rounded-xl font-semibold transition-all ${isRTL ? 'flex-row-reverse' : ''}`} style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}><MessageSquare className="w-5 h-5" /><span>{language === 'ar' ? 'واتساب' : 'WhatsApp'}</span></a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
