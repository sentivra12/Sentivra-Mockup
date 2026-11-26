/**
 * ContactSection — Homepage contact section with two options:
 * 1. Quick WhatsApp chat
 * 2. Full contact form
 */

import { useState, useEffect } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '../ui/button';
import { useTranslation } from '../../i18n/useTranslation';
import { useSiteSettings } from '../../hooks/useContent';

const ContactSection = () => {
  const { t, language } = useTranslation();
  const isRTL = language === 'ar';
  const { data: siteSettings } = useSiteSettings();
  const [formData, setFormData] = useState({ name: '', contact: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check for service prefill from hero
  useEffect(() => {
    const prefillService = sessionStorage.getItem('contactPrefillService');
    if (prefillService) {
      const serviceText = isRTL
        ? `أرغب في معرفة المزيد عن ${prefillService}. `
        : `I'd like to learn more about ${prefillService}. `;
      setFormData(prev => ({
        ...prev,
        message: serviceText + prev.message
      }));
      // Clear after using
      sessionStorage.removeItem('contactPrefillService');
    }
  }, [isRTL]);

  const whatsapp = siteSettings?.whatsapp_number || '01558952126';
  const whatsappLink = whatsapp.replace(/\D/g, '').replace(/^0/, '20');
  
  const whatsappMessage = encodeURIComponent(
    isRTL
      ? 'مرحباً، أرغب في الحصول على استشارة بخصوص مشروعي.'
      : "Hello, I'd like to request a consultation about my project."
  );

  const handleWhatsAppClick = () => {
    window.open(`https://wa.me/${whatsappLink}?text=${whatsappMessage}`, '_blank', 'noopener,noreferrer');
  };

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    // Redirect to full contact page with prefilled data
    const params = new URLSearchParams({
      name: formData.name,
      contact: formData.contact,
      message: formData.message
    });
    window.location.href = `/contact?${params.toString()}`;
  };

  return (
    <section
      id="contact"
      className="relative py-20 md:py-32 overflow-hidden bg-gradient-to-br from-[#F4FBF8] to-[#E6F6EF] dark:bg-gradient-to-br dark:from-brand-950 dark:to-brand-900 scroll-mt-20"
      aria-labelledby="contact-heading"
    >
      {/* Top hairline */}
      <div
        className="absolute top-0 left-0 right-0 h-px pointer-events-none opacity-50 dark:opacity-100"
        style={{ background: 'linear-gradient(to right, transparent, rgba(13,158,130,0.3), transparent)' }}
      />

      {/* Aurora glows - only in dark mode */}
      <div className="absolute inset-0 pointer-events-none opacity-0 dark:opacity-100">
        <div
          className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl mix-blend-screen opacity-40"
          style={{ background: 'rgba(13,158,130,0.18)' }}
        />
        <div
          className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full blur-3xl mix-blend-screen opacity-40"
          style={{ background: 'rgba(4,77,64,0.18)' }}
        />
      </div>

      {/* Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20 dark:opacity-100"
        style={{
          backgroundImage: [
            'radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.75) 100%)',
            'linear-gradient(to right, rgba(13,158,130,0.04) 1px, transparent 1px)',
            'linear-gradient(to bottom, rgba(13,158,130,0.04) 1px, transparent 1px)',
          ].join(', '),
          backgroundSize: 'auto, 60px 60px, 60px 60px',
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-4"
          >
            {t('home.contact.eyebrow') || "Let's Work Together"}
          </motion.p>

          <motion.h2
            id="contact-heading"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="font-extrabold mb-6 pb-1 text-4xl md:text-5xl lg:text-6xl leading-tight"
            style={{
              background: 'linear-gradient(135deg, var(--brand-800) 0%, var(--brand-500) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {t('home.contact.title') || 'Get in Touch'}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.16 }}
            className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto"
          >
            {t('home.contact.subtitle') || "Choose how you'd like to reach us"}
          </motion.p>
        </motion.div>

        {/* Two Options Layout */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Option 1: WhatsApp Quick Contact */}
          <motion.div
            initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="bg-white dark:bg-brand-900/60 border border-emerald-200 dark:border-emerald-900/40 rounded-2xl p-8 shadow-xl">
              <div className="flex items-start gap-4 mb-6">
                <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <MessageCircle className="w-7 h-7 text-emerald-700 dark:text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                    {t('home.contact.whatsappTitle') || 'Quick Response'}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-300">
                    {t('home.contact.whatsappDesc') || 'Get instant replies via WhatsApp'}
                  </p>
                </div>
              </div>

              <ul className={`space-y-3 mb-8 ${isRTL ? 'text-right' : 'text-left'}`}>
                <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                    <svg className="w-3 h-3 text-emerald-700 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  {t('home.contact.whatsappBenefit1') || 'Instant response within minutes'}
                </li>
                <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                    <svg className="w-3 h-3 text-emerald-700 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  {t('home.contact.whatsappBenefit2') || 'Direct conversation with our team'}
                </li>
                <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                    <svg className="w-3 h-3 text-emerald-700 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  {t('home.contact.whatsappBenefit3') || 'Available 24/7 for quick questions'}
                </li>
              </ul>

              <Button
                onClick={handleWhatsAppClick}
                size="lg"
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white dark:bg-emerald-600 dark:hover:bg-emerald-700 group"
              >
                <MessageCircle className="w-5 h-5" />
                {t('home.contact.whatsappButton') || 'Chat on WhatsApp'}
                <ArrowRight className={`w-5 h-5 group-hover:translate-x-1 transition-transform ${isRTL ? 'rotate-180' : ''}`} />
              </Button>
            </div>
          </motion.div>

          {/* Option 2: Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: isRTL ? -20 : 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="bg-white dark:bg-brand-900/60 border border-emerald-200 dark:border-emerald-900/40 rounded-2xl p-8 shadow-xl">
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  {t('home.contact.formTitle') || 'Send Us a Message'}
                </h3>
                <p className="text-slate-600 dark:text-slate-300">
                  {t('home.contact.formDesc') || "Fill out the form and we'll get back to you within 24 hours"}
                </p>
              </div>

              <form onSubmit={handleQuickSubmit} className="space-y-4">
                {/* Simple name field */}
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    {t('contact.form.name')}
                  </label>
                  <input
                    type="text"
                    id="contact-name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder={t('contact.form.namePlaceholder')}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-brand-900/40 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400"
                  />
                </div>

                {/* Simple phone/email field */}
                <div>
                  <label htmlFor="contact-phone" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    {t('contact.form.phone')} / {t('contact.form.email')}
                  </label>
                  <input
                    type="text"
                    id="contact-phone"
                    value={formData.contact}
                    onChange={(e) => setFormData(prev => ({ ...prev, contact: e.target.value }))}
                    placeholder={isRTL ? "البريد أو رقم الهاتف" : "Email or Phone"}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-brand-900/40 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400"
                  />
                </div>

                {/* Simple message field */}
                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    {t('contact.form.message')}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    placeholder={t('contact.form.messagePlaceholder')}
                    required
                    minLength={10}
                    className="w-full px-4 py-3 rounded-lg border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-brand-900/40 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 resize-none"
                  />
                </div>

                {/* Submit button */}
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white dark:bg-emerald-600 dark:hover:bg-emerald-700 group disabled:opacity-50"
                >
                  {t('contact.form.send')}
                  <ArrowRight className={`w-5 h-5 group-hover:translate-x-1 transition-transform ${isRTL ? 'rotate-180' : ''}`} />
                </Button>

                <p className="text-sm text-slate-500 dark:text-slate-400 text-center">
                  {isRTL ? 'أو' : 'or'} <Link to="/contact" className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium">
                    {isRTL ? 'املأ النموذج الكامل' : 'fill out the complete form'}
                  </Link>
                </p>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
