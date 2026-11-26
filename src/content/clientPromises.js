/**
 * clientPromises.js
 * Shown in the testimonials carousel ONLY when there are 0 published real testimonials.
 * These are company commitments, NOT customer quotes.
 * No person name, no avatar, no stars, no fabricated data.
 */

export const CLIENT_PROMISES = [
  {
    id: 'cp-1',
    icon: 'check',      // matched to an SVG inside PromiseCard
    title_en: 'Built around your workflow',
    title_ar: 'مبني على طريقة شغلك',
    text_en: 'We start from how your team actually works, then design the system to fit it, not the other way around.',
    text_ar: 'بنبدأ من إزاي فريقك بيشتغل فعلًا، وبعدين نصمم النظام على قده، مش العكس.',
  },
  {
    id: 'cp-2',
    icon: 'clock',
    title_en: 'Clear scope, clear timeline',
    title_ar: 'نطاق واضح ومواعيد واضحة',
    text_en: 'You know what you get, when you get it, and what it costs before we write a line of code.',
    text_ar: 'تعرف إيه اللي هتستلمه ومتى وبكام، قبل ما نكتب سطر كود.',
  },
  {
    id: 'cp-3',
    icon: 'support',
    title_en: 'We stay after launch',
    title_ar: 'بنفضل معاك بعد التسليم',
    text_en: 'Training, fixes and improvements continue once the system is live, with one team that knows your project.',
    text_ar: 'تدريب وإصلاحات وتحسينات مستمرة مع فريق واحد عارف مشروعك.',
  },
];
