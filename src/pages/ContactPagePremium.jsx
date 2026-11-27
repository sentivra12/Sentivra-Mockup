/**
 * ContactPagePremium - Premium "serious software company" contact page
 * Big tech identity: confident, precise, modern engineering-led brand
 * 
 * Features:
 * - Dark inverse hero with terminal decoration
 * - Premium form card with console/window styling
 * - Live availability status (Cairo timezone)
 * - Service multi-select chips (preselected from ?service=)
 * - Country-driven dial code display
 * - Inline validation, success/error states
 * - Sidebar: channel cards (WhatsApp, Email, Phone, Address) with copy buttons
 * - Mini timeline, fixed FAQ, slim CTA band
 * - SEO: ContactPage + Organization + BreadcrumbList + FAQPage JSON-LD
 * - Performance: content-visibility, lazy visuals, single IntersectionObserver
 * - RTL fully mirrored, AA contrast, reduced-motion support
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  MessageSquare,
  User,
  FileText,
  Check,
  Copy,
  ExternalLink,
  ChevronDown,
  Clock
} from 'lucide-react';
import { useTranslation } from '@/i18n/useTranslation';
import { useServices, useCountries, useCreateMessage } from '@/hooks/useContent';
import { getIcon } from '@/utils/iconMap';
import { CONTACT_INFO } from '@/data/sharedConstants';
import { getAllServiceSlugs } from '@/i18n/serviceContent';
import { getAttributionForSubmission } from '@/lib/attribution';
import { analytics } from '@/lib/analytics';

export default function ContactPagePremium() {
  const { t, language } = useTranslation();
  const isRTL = language === 'ar';
  const dir = isRTL ? 'rtl' : 'ltr';
  const [searchParams] = useSearchParams();
  
  const { data: servicesData = [] } = useServices();
  const { data: countriesData = [] } = useCountries();
  const createMessage = useCreateMessage();
  
  const [isVisible, setIsVisible] = useState(false);
  const observerRef = useRef(null);
  const [copiedField, setCopiedField] = useState(null);
  const [availabilityStatus, setAvailabilityStatus] = useState({ available: false, message: '' });
  
  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    country: 'egypt',
    phone: '',
    whatsapp: '',
    sameAsPhone: false,
    email: '',
    projectDetails: '',
    selectedServices: [],
    honeypot: ''
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const maxChars = 1000;
  
  // FAQ state
  const [openFAQ, setOpenFAQ] = useState(-1);
  
  // Preselect service from query param
  useEffect(() => {
    const serviceSlug = searchParams.get('service');
    if (serviceSlug && formData.selectedServices.length === 0) {
      setFormData(prev => ({ ...prev, selectedServices: [serviceSlug] }));
    }
  }, [searchParams]);
  
  // Sync WhatsApp with phone
  useEffect(() => {
    if (formData.sameAsPhone) {
      setFormData(prev => ({ ...prev, whatsapp: prev.phone }));
    }
  }, [formData.sameAsPhone, formData.phone]);
  
  // Live availability status (Cairo timezone)
  useEffect(() => {
    const updateStatus = () => {
      try {
        const now = new Date();
        const cairoTime = new Intl.DateTimeFormat('en-US', {
          timeZone: CONTACT_INFO.timezone,
          hour: 'numeric',
          hour12: false,
          weekday: 'short'
        });
        const parts = cairoTime.formatToParts(now);
        const hour = parseInt(parts.find(p => p.type === 'hour')?.value || '0');
        const day = now.getDay();
        
        const isWorkday = CONTACT_INFO.businessHours.days.includes(day);
        const isWorkHour = hour >= CONTACT_INFO.businessHours.start && hour < CONTACT_INFO.businessHours.end;
        
        if (isWorkday && isWorkHour) {
          setAvailabilityStatus({
            available: true,
            message: language === 'ar' ? 'متاح الآن' : 'Available now'
          });
        } else {
          const nextStart = CONTACT_INFO.businessHours.start;
          setAvailabilityStatus({
            available: false,
            message: language === 'ar' ? `نعود في ${nextStart}:00` : `Back at ${nextStart}AM`
          });
        }
      } catch (e) {
        setAvailabilityStatus({ available: false, message: '' });
      }
    };
    
    updateStatus();
    const interval = setInterval(updateStatus, 60000); // Update every minute
    return () => clearInterval(interval);
  }, [language]);
  
  // IntersectionObserver for reveal
  useEffect(() => {
    if (observerRef.current) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              setIsVisible(true);
            }
          });
        },
        { threshold: 0.1, rootMargin: '50px' }
      );
      
      observer.observe(observerRef.current);
      return () => observer.disconnect();
    }
  }, []);
  
  // Get active services
  const activeServices = useMemo(() => {
    return servicesData
      .filter(s => s.is_active)
      .map(s => ({
        slug: s.slug,
        name: language === 'ar' ? (s.title_ar || s.title) : (s.title_en || s.title),
        icon: getIcon(s.slug)
      }));
  }, [servicesData, language]);
  
  // Country options
  const countryOptions = useMemo(() => {
    return countriesData.map(c => ({
      code: c.country_code || c.id,
      name: language === 'ar' ? (c.name_ar || c.name) : c.name,
      dialCode: c.dial_code || '+20',
      flag: c.flag_emoji || '🌍'
    }));
  }, [countriesData, language]);
  
  const selectedCountry = countryOptions.find(c => c.code === formData.country) || countryOptions[0];
  
  // Validation
  const validateField = (name, value) => {
    switch (name) {
      case 'fullName':
        if (!value.trim()) return language === 'ar' ? 'الاسم مطلوب' : 'Name is required';
        if (value.trim().length < 2) return language === 'ar' ? 'الاسم قصير جداً' : 'Name too short';
        return '';
      case 'phone':
        if (!value.trim()) return language === 'ar' ? 'رقم الهاتف مطلوب' : 'Phone required';
        if (!/^[\d\s\-\+\(\)]+$/.test(value)) return language === 'ar' ? 'رقم غير صحيح' : 'Invalid phone';
        if (value.replace(/\D/g, '').length < 8) return language === 'ar' ? 'رقم قصير' : 'Too short';
        return '';
      case 'whatsapp':
        if (!value.trim()) return language === 'ar' ? 'واتساب مطلوب' : 'WhatsApp required';
        if (!/^[\d\s\-\+\(\)]+$/.test(value)) return language === 'ar' ? 'رقم غير صحيح' : 'Invalid number';
        return '';
      case 'email':
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return language === 'ar' ? 'بريد إلكتروني غير صحيح' : 'Invalid email';
        }
        return '';
      case 'projectDetails':
        if (!value.trim()) return language === 'ar' ? 'تفاصيل المشروع مطلوبة' : 'Project details required';
        if (value.trim().length < 20) return language === 'ar' ? 'الرجاء كتابة المزيد' : 'Please provide more details';
        return '';
      default:
        return '';
    }
  };
  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    setFormData(prev => ({ ...prev, [name]: newValue }));
    
    if (touched[name]) {
      const error = validateField(name, type === 'checkbox' ? prev => prev[name] : value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
    
    if (name === 'projectDetails') {
      setCharCount(value.length);
    }
  };
  
  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };
  
  const toggleService = (slug) => {
    setFormData(prev => ({
      ...prev,
      selectedServices: prev.selectedServices.includes(slug)
        ? prev.selectedServices.filter(s => s !== slug)
        : [...prev.selectedServices, slug]
    }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Honeypot check
    if (formData.honeypot) return;
    
    // Validate all fields
    const newErrors = {};
    ['fullName', 'phone', 'whatsapp', 'email', 'projectDetails'].forEach(field => {
      newErrors[field] = validateField(field, formData[field]);
    });
    
    setErrors(newErrors);
    setTouched({ fullName: true, phone: true, whatsapp: true, email: true, projectDetails: true });
    
    if (Object.values(newErrors).some(err => err)) return;
    
    setIsSubmitting(true);
    
    try {
      const attribution = getAttributionForSubmission();
      const selectedServiceNames = formData.selectedServices
        .map(slug => activeServices.find(s => s.slug === slug)?.name)
        .filter(Boolean)
        .join(', ');
      
      const message = `
Name: ${formData.fullName}
Country: ${selectedCountry.name}
Phone: ${selectedCountry.dialCode} ${formData.phone}
WhatsApp: ${selectedCountry.dialCode} ${formData.whatsapp}
Email: ${formData.email || 'Not provided'}
${formData.selectedServices.length > 0 ? `Interested in: ${selectedServiceNames}` : ''}

Project Details:
${formData.projectDetails}
`.trim();
      
      await createMessage.mutateAsync({
        name: formData.fullName,
        email: formData.email || `noemail_${Date.now()}@contact.sentivra.local`,
        phone: `${selectedCountry.dialCode} ${formData.phone}`,
        message,
        source: 'contact_form',
        status: 'new',
        type: 'contact',
        ...attribution
      });
      
      analytics.contactFormSubmit();
      setSubmitSuccess(true);
      
      // Reset form after 5 seconds
      setTimeout(() => {
        setSubmitSuccess(false);
        setFormData({
          fullName: '',
          country: 'egypt',
          phone: '',
          whatsapp: '',
          sameAsPhone: false,
          email: '',
          projectDetails: '',
          selectedServices: [],
          honeypot: ''
        });
        setCharCount(0);
        setTouched({});
      }, 5000);
      
    } catch (error) {
      console.error('Form submission error:', error);
      setErrors(prev => ({ ...prev, submit: language === 'ar' ? 'فشل الإرسال. حاول مرة أخرى أو تواصل معنا مباشرة.' : 'Submission failed. Please try again or contact us directly.' }));
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleCopy = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };
  
  const whatsappMessage = encodeURIComponent(
    language === 'ar'
      ? 'مرحباً، أرغب في معرفة المزيد عن خدماتكم'
      : 'Hello, I would like to learn more about your services'
  );
  const whatsappLink = `https://wa.me/${CONTACT_INFO.whatsapp.replace(/[^0-9]/g, '')}?text=${whatsappMessage}`;
  
  // FAQ data
  const faqs = [
    {
      q: language === 'ar' ? 'كم يستغرق الرد على رسالتي؟' : 'How quickly will you respond?',
      a: language === 'ar'
        ? 'نرد على جميع الاستفسارات خلال 24 ساعة في أيام العمل. للأمور العاجلة، يمكنك التواصل عبر واتساب مباشرة.'
        : 'We respond to all inquiries within 24 hours on business days. For urgent matters, reach us directly via WhatsApp.'
    },
    {
      q: language === 'ar' ? 'هل الاستشارة الأولية مجانية؟' : 'Is the initial consultation free?',
      a: language === 'ar'
        ? 'نعم! نقدم استشارة أولية مجانية لفهم متطلبات مشروعك وتقديم التوجيه المناسب.'
        : 'Yes! We offer a free initial consultation to understand your project requirements and provide expert guidance.'
    },
    {
      q: language === 'ar' ? 'ما هي نماذج التعاقد المتاحة؟' : 'What engagement models do you offer?',
      a: language === 'ar'
        ? 'نقدم نماذج تعاقد مرنة: مشاريع محددة النطاق، فرق مخصصة، أو دعم مستمر حسب احتياجاتك.'
        : 'We offer flexible models: fixed-scope projects, dedicated teams, or ongoing support based on your needs.'
    },
    {
      q: language === 'ar' ? 'كيف يتم تحديد تكلفة المشروع؟' : 'How is project cost determined?',
      a: language === 'ar'
        ? 'التكلفة تعتمد على النطاق والتعقيد والجدول الزمني. نقدم عرض سعر مفصل بعد فهم متطلباتك.'
        : 'Cost depends on scope, complexity, and timeline. We provide a detailed quote after understanding your requirements.'
    },
    {
      q: language === 'ar' ? 'ما التقنيات التي تستخدمونها؟' : 'What technologies do you use?',
      a: language === 'ar'
        ? 'نستخدم تقنيات حديثة مثبتة: React, Node.js, Python, AWS/Azure، ونختار الأنسب لكل مشروع.'
        : 'We use modern proven technologies: React, Node.js, Python, AWS/Azure, and choose the best fit for each project.'
    },
    {
      q: language === 'ar' ? 'هل تقدمون الدعم المستمر؟' : 'Do you provide ongoing support?',
      a: language === 'ar'
        ? 'نعم، نقدم باقات دعم شاملة لضمان استمرار عمل الحل وتطوره مع احتياجات عملك.'
        : 'Yes, we provide comprehensive support packages to ensure your solution continues to run smoothly and evolves with your needs.'
    },
    {
      q: language === 'ar' ? 'هل تعملون مع عملاء خارج مصر؟' : 'Do you work with clients outside Egypt?',
      a: language === 'ar'
        ? 'نعم! نعمل مع عملاء في مصر والإمارات وعمان ودول أخرى. لدينا خبرة في التعاون عن بُعد.'
        : 'Yes! We work with clients across Egypt, UAE, Oman, and other countries. We have experience with remote collaboration.'
    },
    {
      q: language === 'ar' ? 'هل توفرون اتفاقيات السرية (NDA)؟' : 'Do you provide confidentiality agreements (NDA)?',
      a: language === 'ar'
        ? 'نعم، نوقع اتفاقيات السرية عند الطلب لحماية معلومات مشروعك.'
        : 'Yes, we sign NDAs upon request to protect your project information.'
    }
  ];
  
  // Timeline steps
  const timelineSteps = useMemo(() => [
    {
      title: language === 'ar' ? 'نراجع رسالتك' : 'We review your brief',
      desc: language === 'ar' ? 'نحلل متطلباتك ونحدد الحل المناسب' : 'We analyze your requirements and identify the right solution'
    },
    {
      title: language === 'ar' ? 'نرد خلال 24 ساعة' : 'We reply within 24 hours',
      desc: language === 'ar' ? 'نتواصل معك بخطة أولية وأسئلة توضيحية' : 'We reach out with an initial plan and clarifying questions'
    },
    {
      title: language === 'ar' ? 'استشارة مجانية' : 'Free consultation call',
      desc: language === 'ar' ? 'مكالمة تفصيلية لمناقشة المشروع والجدول الزمني' : 'Detailed call to discuss your project and timeline'
    }
  ], [language]);
  
  // JSON-LD structured data
  const jsonLd = useMemo(() => {
    if (typeof window === 'undefined') return null;
    
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: language === 'ar' ? 'تواصل معنا' : 'Contact Us',
        description: language === 'ar'
          ? 'تواصل مع Sentivra لبناء حلول برمجية مخصصة لعملك'
          : 'Get in touch with Sentivra to build custom software solutions for your business',
        url: `${window.location.origin}/contact`
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Sentivra',
        url: window.location.origin,
        logo: `${window.location.origin}/logo.png`,
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: CONTACT_INFO.phone,
          contactType: 'customer service',
          email: CONTACT_INFO.email,
          availableLanguage: ['English', 'Arabic']
        },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Sadat City',
          addressCountry: 'EG'
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: language === 'ar' ? 'الرئيسية' : 'Home', item: window.location.origin },
          { '@type': 'ListItem', position: 2, name: language === 'ar' ? 'تواصل معنا' : 'Contact', item: `${window.location.origin}/contact` }
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map(faq => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a
          }
        }))
      }
    ];
  }, [language]);
  
  return (
    <>
      <Helmet>
        <title>{language === 'ar' ? 'تواصل معنا - Sentivra' : 'Contact Us - Sentivra'}</title>
        <meta
          name="description"
          content={
            language === 'ar'
              ? 'تواصل مع Sentivra لبناء تطبيقات ويب وموبايل وأنظمة ERP وCRM مخصصة. استشارة مجانية ورد خلال 24 ساعة.'
              : 'Get in touch with Sentivra to build custom web, mobile, ERP, and CRM solutions. Free consultation and 24-hour response time.'
          }
        />
        <link rel="canonical" href={typeof window !== 'undefined' ? `${window.location.origin}/contact` : ''} />
        <meta property="og:title" content={language === 'ar' ? 'تواصل معنا - Sentivra' : 'Contact Us - Sentivra'} />
        <meta
          property="og:description"
          content={
            language === 'ar'
              ? 'تواصل معنا لبناء حلول برمجية مخصصة'
              : 'Get in touch to build custom software solutions'
          }
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={typeof window !== 'undefined' ? `${window.location.origin}/contact` : ''} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={language === 'ar' ? 'تواصل معنا - Sentivra' : 'Contact Us - Sentivra'} />
        <meta
          name="twitter:description"
          content={
            language === 'ar'
              ? 'تواصل معنا لبناء حلول برمجية مخصصة'
              : 'Get in touch to build custom software solutions'
          }
        />
        {jsonLd && jsonLd.map((ld, i) => (
          <script key={i} type="application/ld+json">
            {JSON.stringify(ld)}
          </script>
        ))}
      </Helmet>
      
      <div className="min-h-screen bg-color-background" dir={dir}>
        {/* Hero - Dark inverse surface */}
        <section
          className="relative overflow-hidden"
          style={{
            background: 'linear-gradient(to bottom, #01120F 0%, #02231E 50%, #033830 100%)',
            minHeight: '480px'
          }}
          data-hero-dark="true"
        >
          {/* Dot grid background */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(16, 185, 129, 0.15) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
              maskImage: 'radial-gradient(ellipse 80% 60% at 50% 40%, black 0%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 40%, black 0%, transparent 100%)'
            }}
            aria-hidden="true"
          />
          
          {/* Emerald glow */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] opacity-20 blur-[100px]"
            style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }}
            aria-hidden="true"
          />
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
            <div className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center ${isRTL ? 'lg:grid-flow-dense' : ''}`}>
              {/* Left content */}
              <div className={`lg:col-span-7 ${isRTL ? 'lg:col-start-6' : ''}`}>
                {/* Breadcrumb */}
                <nav className={`flex items-center gap-2 mb-4 text-sm ${isRTL ? 'flex-row-reverse' : ''}`} aria-label="Breadcrumb">
                  <Link to="/" className="text-emerald-300/70 hover:text-emerald-300 transition-colors">
                    {language === 'ar' ? 'الرئيسية' : 'Home'}
                  </Link>
                  <span className="text-emerald-300/50">/</span>
                  <span className="text-emerald-300">{language === 'ar' ? 'تواصل معنا' : 'Contact'}</span>
                </nav>
                
                {/* Eyebrow */}
                <div className="mb-4">
                  <span
                    className="text-xs text-emerald-400/70 uppercase tracking-wider"
                    style={{
                      fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace',
                      letterSpacing: language === 'ar' ? '0' : '0.15em'
                    }}
                  >
                    {language === 'ar' ? 'تواصل معنا' : 'GET IN TOUCH'}
                  </span>
                </div>
                
                {/* Headline */}
                <h1
                  className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6"
                  style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
                >
                  {language === 'ar' ? (
                    <>لنبني شيئاً <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">عظيماً معاً</span></>
                  ) : (
                    <>Let's Build Something <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">Great Together</span></>
                  )}
                </h1>
                
                {/* Subtitle */}
                <p
                  className="text-lg text-emerald-100/80 leading-relaxed mb-8 max-w-xl"
                  style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
                >
                  {language === 'ar'
                    ? 'شارك تفاصيل مشروعك وسنبدأ المحادثة. نحن هنا لتحويل أفكارك إلى حلول برمجية فعّالة.'
                    : "Share your project details and we'll start the conversation. We're here to turn your ideas into effective software solutions."}
                </p>
                
                {/* Trust badges */}
                <div className={`flex items-center gap-3 flex-wrap ${isRTL ? 'flex-row-reverse' : ''}`}>
                  {[
                    language === 'ar' ? 'استشارة مجانية' : 'Free consultation',
                    language === 'ar' ? 'رد خلال 24 ساعة' : '24-hour response',
                    language === 'ar' ? 'نماذج تعاقد مرنة' : 'Flexible engagement'
                  ].map((badge, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold uppercase tracking-wide"
                      style={{
                        fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace',
                        letterSpacing: language === 'ar' ? '0' : '0.1em'
                      }}
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              </div>
              
              {/* Right terminal decoration */}
              <div className={`lg:col-span-5 hidden lg:block ${isRTL ? 'lg:col-start-1 lg:row-start-1' : ''}`} aria-hidden="true">
                <div className="relative">
                  {/* Terminal window */}
                  <div
                    className="relative rounded-xl overflow-hidden"
                    style={{
                      background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(20, 184, 166, 0.05) 100%)',
                      border: '1px solid rgba(16, 185, 129, 0.2)',
                      boxShadow: '0 0 30px rgba(16, 185, 129, 0.15)'
                    }}
                  >
                    {/* Window header */}
                    <div className={`flex items-center gap-2 px-4 py-3 border-b border-emerald-500/20 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <div className="flex gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-red-400/60" />
                        <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
                        <div className="w-3 h-3 rounded-full bg-green-400/60" />
                      </div>
                      <span
                        className={`text-xs text-emerald-400/60 ${isRTL ? 'mr-auto' : 'ml-auto'}`}
                        style={{ fontFamily: 'JetBrains Mono, monospace' }}
                      >
                        sentivra / contact
                      </span>
                    </div>
                    
                    {/* Terminal content */}
                    <div className="p-6 space-y-2 font-mono text-sm" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      <div className="text-emerald-400/80">&gt; new_project --start</div>
                      <div className="text-emerald-300/60 pl-4">initializing...</div>
                      <div className="text-emerald-300/60 pl-4">status: ready_to_build</div>
                      <div className="text-emerald-400/80">&gt; team --available</div>
                      <div className="text-emerald-300/60 pl-4">response: online</div>
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-400/80">&gt;</span>
                        <span
                          className="inline-block w-2 h-4 bg-emerald-400 animate-pulse"
                          style={{ animationDuration: '1s' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Main content - overlaps hero */}
        <section className="relative -mt-16 pb-20" ref={observerRef}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-start ${isRTL ? 'lg:grid-flow-dense' : ''}`}>
              {/* Mobile: Sidebar first */}
              <div className={`lg:hidden space-y-6 ${isRTL ? '' : ''}`}>
                <ContactSidebar
                  language={language}
                  isRTL={isRTL}
                  copiedField={copiedField}
                  handleCopy={handleCopy}
                  whatsappLink={whatsappLink}
                  availabilityStatus={availabilityStatus}
                  isVisible={isVisible}
                />
              </div>
              
              {/* Form */}
              <div className={`lg:col-span-7 ${isRTL ? 'lg:col-start-6' : ''}`}>
                <ContactForm
                  language={language}
                  isRTL={isRTL}
                  formData={formData}
                  errors={errors}
                  touched={touched}
                  isSubmitting={isSubmitting}
                  submitSuccess={submitSuccess}
                  charCount={charCount}
                  maxChars={maxChars}
                  activeServices={activeServices}
                  selectedCountry={selectedCountry}
                  countryOptions={countryOptions}
                  handleChange={handleChange}
                  handleBlur={handleBlur}
                  handleSubmit={handleSubmit}
                  toggleService={toggleService}
                  whatsappLink={whatsappLink}
                  isVisible={isVisible}
                />
              </div>
              
              {/* Desktop: Sidebar */}
              <div className={`hidden lg:block lg:col-span-5 ${isRTL ? 'lg:col-start-1 lg:row-start-1' : ''}`}>
                <div className="sticky" style={{ top: 'calc(var(--header-height, 64px) + 24px)' }}>
                  <ContactSidebar
                    language={language}
                    isRTL={isRTL}
                    copiedField={copiedField}
                    handleCopy={handleCopy}
                    whatsappLink={whatsappLink}
                    availabilityStatus={availabilityStatus}
                    isVisible={isVisible}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Timeline section */}
        <section className="py-16 bg-frost-soft" style={{ contentVisibility: 'auto', containIntrinsicSize: '0 400px' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <span
                className="text-xs text-brand-main uppercase tracking-wider font-semibold"
                style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.15em' }}
              >
                {language === 'ar' ? 'كيف نبدأ' : 'HOW WE START'}
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-primary-deep mt-3" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                {language === 'ar' ? 'الخطوات التالية' : 'What Happens Next'}
              </h2>
            </div>
            
            <div className={`grid grid-cols-1 md:grid-cols-3 gap-8 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
              {timelineSteps.map((step, i) => (
                <div
                  key={i}
                  className="relative bg-color-background rounded-xl p-6 border border-frost shadow-sm hover:shadow-md transition-shadow"
                  style={{
                    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                    opacity: isVisible ? 1 : 0,
                    transition: `all 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${i * 0.1}s`
                  }}
                >
                  <div className={`flex items-start gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <div
                      className="flex items-center justify-center w-10 h-10 rounded-lg bg-brand-main/10 border border-brand-main/20 flex-shrink-0"
                      style={{ fontFamily: 'JetBrains Mono, monospace' }}
                    >
                      <span className="text-brand-main font-bold">{String(i + 1).padStart(2, '0')}</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-primary-deep mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                        {step.title}
                      </h3>
                      <p className="text-sm text-text-muted leading-relaxed" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* FAQ section */}
        <section className="py-16" style={{ contentVisibility: 'auto', containIntrinsicSize: '0 800px' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <span
                className="text-xs text-brand-main uppercase tracking-wider font-semibold"
                style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.15em' }}
              >
                {language === 'ar' ? 'الأسئلة الشائعة' : 'FREQUENTLY ASKED'}
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-primary-deep mt-3" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                {language === 'ar' ? 'أسئلة شائعة' : 'Common Questions'}
              </h2>
            </div>
            
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 items-start ${isRTL ? 'md:grid-flow-dense' : ''}`}>
              {faqs.map((faq, i) => (
                <FAQItem
                  key={i}
                  question={faq.q}
                  answer={faq.a}
                  isOpen={openFAQ === i}
                  onToggle={() => setOpenFAQ(openFAQ === i ? -1 : i)}
                  isRTL={isRTL}
                  language={language}
                />
              ))}
            </div>
          </div>
        </section>
        
        {/* CTA Band */}
        <section
          className="relative overflow-hidden py-12"
          style={{
            background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
            contentVisibility: 'auto',
            containIntrinsicSize: '0 200px'
          }}
        >
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`flex flex-col md:flex-row items-center justify-between gap-6 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
              <div className={isRTL ? 'md:text-right' : 'md:text-left'}>
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                  {language === 'ar' ? 'تفضل محادثة سريعة؟' : 'Prefer a Quick Chat?'}
                </h3>
                <p className="text-emerald-50/90" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                  {language === 'ar' ? 'تواصل معنا مباشرة عبر واتساب أو البريد الإلكتروني' : 'Reach us directly via WhatsApp or email'}
                </p>
              </div>
              <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-6 py-3 bg-white text-brand-600 hover:bg-emerald-50 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl ${isRTL ? 'flex-row-reverse' : ''}`}
                  style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>{language === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
                </a>
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className={`inline-flex items-center gap-2 px-6 py-3 bg-transparent border-2 border-white/30 hover:border-white/50 text-white hover:bg-white/10 rounded-xl font-semibold transition-all ${isRTL ? 'flex-row-reverse' : ''}`}
                  style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
                >
                  <Mail className="w-5 h-5" />
                  <span>{language === 'ar' ? 'البريد' : 'Email'}</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

// Contact Sidebar Component
function ContactSidebar({ language, isRTL, copiedField, handleCopy, whatsappLink, availabilityStatus, isVisible }) {
  const channels = [
    {
      icon: MessageSquare,
      label: 'WhatsApp',
      value: CONTACT_INFO.whatsappDisplay,
      link: whatsappLink,
      copyText: CONTACT_INFO.whatsapp,
      field: 'whatsapp',
      primary: true
    },
    {
      icon: Mail,
      label: language === 'ar' ? 'البريد' : 'Email',
      value: CONTACT_INFO.email,
      link: `mailto:${CONTACT_INFO.email}`,
      copyText: CONTACT_INFO.email,
      field: 'email'
    },
    {
      icon: Phone,
      label: language === 'ar' ? 'الهاتف' : 'Phone',
      value: CONTACT_INFO.phoneDisplay,
      link: `tel:${CONTACT_INFO.phone}`,
      copyText: CONTACT_INFO.phone,
      field: 'phone'
    },
    {
      icon: MapPin,
      label: language === 'ar' ? 'العنوان' : 'Address',
      value: language === 'ar' ? CONTACT_INFO.addressAr : CONTACT_INFO.address,
      link: CONTACT_INFO.mapsUrl,
      copyText: language === 'ar' ? CONTACT_INFO.addressAr : CONTACT_INFO.address,
      field: 'address'
    }
  ];
  
  const whyWorkWithUs = [
    language === 'ar' ? 'نفهم احتياجاتك' : 'Understand your needs',
    language === 'ar' ? 'استشارة متخصصة' : 'Expert consultation',
    language === 'ar' ? 'حل مخصص لك' : 'Tailored solution',
    language === 'ar' ? 'دعم مستمر' : 'Ongoing support'
  ];
  
  return (
    <div
      className="space-y-4"
      style={{
        transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
        opacity: isVisible ? 1 : 0,
        transition: 'all 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.2s'
      }}
    >
      {/* Channel cards */}
      {channels.map((ch, i) => {
        const Icon = ch.icon;
        const isCopied = copiedField === ch.field;
        
        return (
          <div
            key={ch.field}
            className={`relative group bg-color-background rounded-xl border transition-all ${
              ch.primary
                ? 'border-brand-main/30 bg-brand-main/5 hover:border-brand-main/50 shadow-sm hover:shadow-md'
                : 'border-frost hover:border-brand-main/30 shadow-sm hover:shadow-md'
            }`}
          >
            <div className={`flex items-start gap-4 p-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div
                className={`flex items-center justify-center w-12 h-12 rounded-lg flex-shrink-0 ${
                  ch.primary ? 'bg-brand-main/15 border border-brand-main/30' : 'bg-frost'
                }`}
              >
                <Icon className={`w-5 h-5 ${ch.primary ? 'text-brand-main' : 'text-primary-deep'}`} />
              </div>
              
              <div className="flex-1 min-w-0">
                <p
                  className={`text-xs font-medium uppercase tracking-wide mb-1 ${ch.primary ? 'text-brand-main' : 'text-text-muted'}`}
                  style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.1em' }}
                >
                  {ch.label}
                </p>
                <a
                  href={ch.link}
                  target={ch.link.startsWith('http') ? '_blank' : undefined}
                  rel={ch.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="text-sm font-medium text-primary-deep hover:text-brand-main transition-colors block truncate"
                  dir="ltr"
                  style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
                >
                  {ch.value}
                </a>
              </div>
              
              <button
                onClick={() => handleCopy(ch.copyText, ch.field)}
                className={`flex-shrink-0 p-2 rounded-lg transition-all ${
                  isCopied ? 'bg-green-500 text-white' : 'bg-frost hover:bg-frost-soft text-text-muted hover:text-brand-main'
                }`}
                aria-label={`${language === 'ar' ? 'نسخ' : 'Copy'} ${ch.label}`}
              >
                {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        );
      })}
      
      {/* Availability block */}
      <div className="bg-color-background rounded-xl border border-frost p-4">
        <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="relative flex-shrink-0">
            <Clock className="w-5 h-5 text-brand-main" />
            {availabilityStatus.available && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
            )}
          </div>
          <div className="flex-1">
            <p className="text-xs font-medium text-text-muted uppercase tracking-wide" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'JetBrains Mono, monospace', letterSpacing: language === 'ar' ? '0' : '0.1em' }}>
              {language === 'ar' ? 'الحالة' : 'STATUS'}
            </p>
            <p className="text-sm font-semibold text-primary-deep" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
              {availabilityStatus.message || (language === 'ar' ? 'متاح' : 'Available')}
            </p>
          </div>
        </div>
        <p className="text-xs text-text-muted mt-3 leading-relaxed" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
          {language === 'ar'
            ? 'ساعات العمل: الأحد - الخميس، السبت · 9 صباحاً - 6 مساءً (توقيت القاهرة)'
            : 'Business hours: Sun-Thu, Sat · 9AM-6PM (Cairo time)'}
        </p>
      </div>
      
      {/* Why work with us */}
      <div className="bg-color-background rounded-xl border border-frost p-4">
        <h3 className="text-sm font-semibold text-primary-deep mb-3" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
          {language === 'ar' ? 'لماذا تعمل معنا' : 'Why Work With Us'}
        </h3>
        <ul className="space-y-2">
          {whyWorkWithUs.map((item, i) => (
            <li key={i} className={`flex items-center gap-2 text-sm text-text-muted ${isRTL ? 'flex-row-reverse' : ''}`} style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
              <Check className="w-4 h-4 text-brand-main flex-shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Contact Form Component
function ContactForm({
  language,
  isRTL,
  formData,
  errors,
  touched,
  isSubmitting,
  submitSuccess,
  charCount,
  maxChars,
  activeServices,
  selectedCountry,
  countryOptions,
  handleChange,
  handleBlur,
  handleSubmit,
  toggleService,
  whatsappLink,
  isVisible
}) {
  if (submitSuccess) {
    return (
      <div
        className="bg-color-background rounded-2xl border border-brand-main/30 p-8 shadow-lg"
        style={{
          transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
          opacity: isVisible ? 1 : 0,
          transition: 'all 0.6s cubic-bezier(0.22, 1, 0.36, 1)'
        }}
      >
        {/* Success state */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 border-2 border-green-500 mb-6">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-primary-deep mb-3" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
            {language === 'ar' ? 'تم الإرسال بنجاح!' : 'Message Sent Successfully!'}
          </h3>
          <p className="text-text-muted mb-8" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
            {language === 'ar'
              ? 'شكراً لتواصلك معنا. سنرد عليك خلال 24 ساعة.'
              : "Thank you for reaching out. We'll reply within 24 hours."}
          </p>
          
          <div className="space-y-4 max-w-md mx-auto text-left">
            <h4 className="font-semibold text-primary-deep mb-3" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
              {language === 'ar' ? 'ماذا بعد؟' : 'What Happens Next?'}
            </h4>
            {[
              language === 'ar' ? '١. نراجع رسالتك وتفاصيل مشروعك' : '1. We review your brief and project details',
              language === 'ar' ? '٢. نتواصل معك خلال 24 ساعة' : '2. We reply within 24 hours',
              language === 'ar' ? '٣. نحدد موعد استشارة مجانية' : '3. We schedule a free consultation call'
            ].map((step, i) => (
              <div key={i} className={`flex items-start gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Check className="w-5 h-5 text-brand-main flex-shrink-0 mt-0.5" />
                <span className="text-sm text-text-muted" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div
      className="bg-color-background rounded-2xl border border-frost shadow-lg overflow-hidden"
      style={{
        transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
        opacity: isVisible ? 1 : 0,
        transition: 'all 0.6s cubic-bezier(0.22, 1, 0.36, 1)'
      }}
    >
      {/* Window header */}
      <div className={`flex items-center gap-2 px-4 py-3 border-b border-frost bg-frost-soft ${isRTL ? 'flex-row-reverse' : ''}`}>
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-400/60" />
          <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
          <div className="w-3 h-3 rounded-full bg-green-400/60" />
        </div>
        <span
          className={`text-xs text-text-muted ${isRTL ? 'mr-auto' : 'ml-auto'}`}
          style={{ fontFamily: 'JetBrains Mono, monospace' }}
        >
          sentivra / contact / new-brief
        </span>
      </div>
      
      {/* Form content */}
      <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-primary-deep mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
            {language === 'ar' ? 'تفاصيل المشروع' : 'Project Brief'}
          </h2>
          <p className="text-sm text-text-muted" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
            {language === 'ar'
              ? 'املأ النموذج وسنتواصل معك في أقرب وقت'
              : "Fill out the form and we'll get back to you as soon as possible"}
          </p>
        </div>
        
        {/* Full Name */}
        <div>
          <label htmlFor="fullName" className="block text-sm font-semibold text-primary-deep mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
            {language === 'ar' ? 'الاسم الكامل' : 'Full Name'} <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <div className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'right-3' : 'left-3'} text-text-muted`}>
              <User className="w-5 h-5" />
            </div>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`w-full h-12 ${isRTL ? 'pr-11 pl-4 text-right' : 'pl-11 pr-4 text-left'} rounded-xl border ${
                touched.fullName && errors.fullName ? 'border-red-500 bg-red-50/50' : 'border-frost'
              } focus:border-brand-main focus:ring-2 focus:ring-brand-main/20 outline-none transition-all bg-color-background text-primary-deep`}
              placeholder={language === 'ar' ? 'أدخل اسمك الكامل' : 'Enter your full name'}
              aria-invalid={touched.fullName && errors.fullName ? 'true' : 'false'}
              aria-describedby={touched.fullName && errors.fullName ? 'fullName-error' : undefined}
              style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
            />
          </div>
          {touched.fullName && errors.fullName && (
            <p id="fullName-error" className="text-xs text-red-600 mt-1" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
              {errors.fullName}
            </p>
          )}
        </div>
        
        {/* Country */}
        <div>
          <label htmlFor="country" className="block text-sm font-semibold text-primary-deep mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
            {language === 'ar' ? 'الدولة' : 'Country'} <span className="text-red-500">*</span>
          </label>
          <select
            id="country"
            name="country"
            value={formData.country}
            onChange={handleChange}
            className={`w-full h-12 ${isRTL ? 'pr-4 pl-10 text-right' : 'pl-4 pr-10 text-left'} rounded-xl border border-frost focus:border-brand-main focus:ring-2 focus:ring-brand-main/20 outline-none transition-all bg-color-background text-primary-deep appearance-none`}
            style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
          >
            {countryOptions.map(c => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.name}
              </option>
            ))}
          </select>
        </div>
        
        {/* Phone */}
        <div>
          <label htmlFor="phone" className="block text-sm font-semibold text-primary-deep mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
            {language === 'ar' ? 'رقم الهاتف' : 'Phone Number'} <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <div className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'right-3' : 'left-3'} flex items-center gap-2`}>
              <Phone className="w-5 h-5 text-text-muted" />
              <span className="text-sm font-medium text-text-muted" dir="ltr" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {selectedCountry?.dialCode || '+20'}
              </span>
            </div>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              dir="ltr"
              className={`w-full h-12 ${isRTL ? 'pr-24 pl-4' : 'pl-24 pr-4'} text-left rounded-xl border ${
                touched.phone && errors.phone ? 'border-red-500 bg-red-50/50' : 'border-frost'
              } focus:border-brand-main focus:ring-2 focus:ring-brand-main/20 outline-none transition-all bg-color-background text-primary-deep`}
              placeholder="1234567890"
              aria-invalid={touched.phone && errors.phone ? 'true' : 'false'}
              aria-describedby={touched.phone && errors.phone ? 'phone-error' : undefined}
              style={{ fontFamily: 'JetBrains Mono, monospace' }}
            />
          </div>
          {touched.phone && errors.phone && (
            <p id="phone-error" className="text-xs text-red-600 mt-1" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
              {errors.phone}
            </p>
          )}
        </div>
        
        {/* WhatsApp */}
        <div>
          <label htmlFor="whatsapp" className="block text-sm font-semibold text-primary-deep mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
            {language === 'ar' ? 'رقم واتساب' : 'WhatsApp Number'} <span className="text-red-500">*</span>
          </label>
          <div className="space-y-2">
            <div className="relative">
              <div className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'right-3' : 'left-3'} flex items-center gap-2`}>
                <MessageSquare className="w-5 h-5 text-text-muted" />
                <span className="text-sm font-medium text-text-muted" dir="ltr" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {selectedCountry?.dialCode || '+20'}
                </span>
              </div>
              <input
                type="tel"
                id="whatsapp"
                name="whatsapp"
                value={formData.whatsapp}
                onChange={handleChange}
                onBlur={handleBlur}
                dir="ltr"
                disabled={formData.sameAsPhone}
                className={`w-full h-12 ${isRTL ? 'pr-24 pl-4' : 'pl-24 pr-4'} text-left rounded-xl border ${
                  touched.whatsapp && errors.whatsapp ? 'border-red-500 bg-red-50/50' : 'border-frost'
                } focus:border-brand-main focus:ring-2 focus:ring-brand-main/20 outline-none transition-all ${
                  formData.sameAsPhone ? 'bg-frost-soft cursor-not-allowed' : 'bg-color-background'
                } text-primary-deep`}
                placeholder="1234567890"
                aria-invalid={touched.whatsapp && errors.whatsapp ? 'true' : 'false'}
                aria-describedby={touched.whatsapp && errors.whatsapp ? 'whatsapp-error' : undefined}
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              />
            </div>
            <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <input
                type="checkbox"
                id="sameAsPhone"
                name="sameAsPhone"
                checked={formData.sameAsPhone}
                onChange={handleChange}
                className="w-4 h-4 rounded border-frost text-brand-main focus:ring-2 focus:ring-brand-main/20"
              />
              <label htmlFor="sameAsPhone" className="text-sm text-text-muted cursor-pointer" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                {language === 'ar' ? 'نفس رقم الهاتف' : 'Same as phone number'}
              </label>
            </div>
          </div>
          {touched.whatsapp && errors.whatsapp && (
            <p id="whatsapp-error" className="text-xs text-red-600 mt-1" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
              {errors.whatsapp}
            </p>
          )}
        </div>
        
        {/* Email (optional) */}
        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-primary-deep mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
            {language === 'ar' ? 'البريد الإلكتروني' : 'Email Address'} <span className="text-xs text-text-muted font-normal">({language === 'ar' ? 'اختياري' : 'optional'})</span>
          </label>
          <div className="relative">
            <div className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'right-3' : 'left-3'} text-text-muted`}>
              <Mail className="w-5 h-5" />
            </div>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              dir="ltr"
              className={`w-full h-12 ${isRTL ? 'pr-11 pl-4' : 'pl-11 pr-4'} text-left rounded-xl border ${
                touched.email && errors.email ? 'border-red-500 bg-red-50/50' : 'border-frost'
              } focus:border-brand-main focus:ring-2 focus:ring-brand-main/20 outline-none transition-all bg-color-background text-primary-deep`}
              placeholder="you@example.com"
              aria-invalid={touched.email && errors.email ? 'true' : 'false'}
              aria-describedby={touched.email && errors.email ? 'email-error' : undefined}
              style={{ fontFamily: 'Inter, sans-serif' }}
            />
          </div>
          {touched.email && errors.email && (
            <p id="email-error" className="text-xs text-red-600 mt-1" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
              {errors.email}
            </p>
          )}
        </div>
        
        {/* Services multi-select */}
        {activeServices.length > 0 && (
          <div>
            <label className="block text-sm font-semibold text-primary-deep mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
              {language === 'ar' ? 'ما الذي تحتاجه؟' : 'What do you need?'} <span className="text-xs text-text-muted font-normal">({language === 'ar' ? 'اختياري' : 'optional'})</span>
            </label>
            <div className={`flex flex-wrap gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              {activeServices.map(svc => {
                const isSelected = formData.selectedServices.includes(svc.slug);
                const Icon = svc.icon;
                
                return (
                  <button
                    key={svc.slug}
                    type="button"
                    onClick={() => toggleService(svc.slug)}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
                      isSelected
                        ? 'border-brand-main bg-brand-main/10 text-brand-main'
                        : 'border-frost bg-color-background text-text-muted hover:border-brand-main/30 hover:text-brand-main'
                    } ${isRTL ? 'flex-row-reverse' : ''}`}
                    aria-pressed={isSelected}
                    style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{svc.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        
        {/* Project Details */}
        <div>
          <label htmlFor="projectDetails" className="block text-sm font-semibold text-primary-deep mb-2" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
            {language === 'ar' ? 'تفاصيل المشروع' : 'Project Details'} <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <textarea
              id="projectDetails"
              name="projectDetails"
              value={formData.projectDetails}
              onChange={handleChange}
              onBlur={handleBlur}
              rows={6}
              maxLength={maxChars}
              className={`w-full p-4 ${isRTL ? 'text-right' : 'text-left'} rounded-xl border ${
                touched.projectDetails && errors.projectDetails ? 'border-red-500 bg-red-50/50' : 'border-frost'
              } focus:border-brand-main focus:ring-2 focus:ring-brand-main/20 outline-none transition-all bg-color-background text-primary-deep resize-none`}
              placeholder={
                language === 'ar'
                  ? 'أخبرنا عن مشروعك: الأهداف، الميزات المطلوبة، الجدول الزمني، أي تفاصيل أخرى...'
                  : 'Tell us about your project: goals, required features, timeline, any other details...'
              }
              aria-invalid={touched.projectDetails && errors.projectDetails ? 'true' : 'false'}
              aria-describedby={touched.projectDetails && errors.projectDetails ? 'projectDetails-error' : 'projectDetails-counter'}
              style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
            />
          </div>
          <div className={`flex items-center justify-between mt-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
            {touched.projectDetails && errors.projectDetails ? (
              <p id="projectDetails-error" className="text-xs text-red-600" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
                {errors.projectDetails}
              </p>
            ) : (
              <span />
            )}
            <span
              id="projectDetails-counter"
              className="text-xs text-text-muted"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}
            >
              {charCount} / {maxChars}
            </span>
          </div>
        </div>
        
        {/* Honeypot */}
        <input
          type="text"
          name="honeypot"
          value={formData.honeypot}
          onChange={handleChange}
          style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px' }}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />
        
        {/* Submit error */}
        {errors.submit && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200">
            <p className="text-sm text-red-700" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
              {errors.submit}
            </p>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 mt-3 text-sm text-red-700 hover:text-red-900 font-medium ${isRTL ? 'flex-row-reverse' : ''}`}
              style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
            >
              <MessageSquare className="w-4 h-4" />
              <span>{language === 'ar' ? 'تواصل عبر واتساب بدلاً' : 'Contact via WhatsApp instead'}</span>
            </a>
          </div>
        )}
        
        {/* Submit button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full h-12 rounded-xl font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-brand-main/20 flex items-center justify-center gap-2 ${
            isSubmitting
              ? 'bg-brand-main/50 cursor-not-allowed'
              : 'bg-brand-main hover:bg-brand-600 shadow-lg shadow-brand-main/30 hover:shadow-brand-main/50'
          } text-white ${isRTL ? 'flex-row-reverse' : ''}`}
          style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
        >
          {isSubmitting ? (
            <>
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>{language === 'ar' ? 'جارٍ الإرسال...' : 'Sending...'}</span>
            </>
          ) : (
            <>
              <span>{language === 'ar' ? 'إرسال الرسالة' : 'Send Message'}</span>
              <ArrowRight className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`} />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

// FAQ Item Component
function FAQItem({ question, answer, isOpen, onToggle, isRTL, language }) {
  return (
    <div className="bg-color-background rounded-xl border border-frost overflow-hidden">
      <button
        onClick={onToggle}
        className={`w-full flex items-center justify-between p-5 ${isRTL ? 'flex-row-reverse text-right' : 'text-left'} hover:bg-frost-soft transition-colors`}
        aria-expanded={isOpen}
      >
        <span className="font-semibold text-primary-deep flex-1" style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
          {question}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-brand-main flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''} ${isRTL ? 'mr-3' : 'ml-3'}`}
        />
      </button>
      
      <div
        className="overflow-hidden transition-all duration-300"
        style={{
          maxHeight: isOpen ? '500px' : '0',
          opacity: isOpen ? 1 : 0
        }}
      >
        <div className={`px-5 pb-5 pt-2 text-text-muted leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`} style={{ fontFamily: language === 'ar' ? 'IBM Plex Sans Arabic, sans-serif' : 'Inter, sans-serif' }}>
          {answer}
        </div>
      </div>
    </div>
  );
}
