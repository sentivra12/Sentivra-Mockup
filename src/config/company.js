/**
 * Company data configuration - HONESTY RULES APPLIED
 * All flags OFF by default. Fill with REAL, VERIFIABLE data before enabling.
 */

export const companyConfig = {
  showStats: false,
  stats: {},
  showTimeline: false,
  timeline: [],
  showRegions: false,
  regions: [],
  showTeam: false,
  team: [],
  showTestimonials: false,
  testimonials: [],
  showAwards: false,
  awards: []
};

export const companyValues = [
  {
    icon: 'Target',
    title: { en: 'Client-First Approach', ar: 'العميل أولاً' },
    desc: {
      en: "We build solutions that solve real business problems, not just check boxes on a spec sheet.",
      ar: 'نبني حلول تحل مشاكل حقيقية، ليس فقط متطلبات على الورق.'
    }
  },
  {
    icon: 'Code2',
    title: { en: 'Quality Engineering', ar: 'هندسة عالية الجودة' },
    desc: {
      en: "Clean code, secure architecture, and scalable systems built to last and evolve with your business.",
      ar: 'كود نظيف، بنية آمنة، وأنظمة قابلة للتوسع تدوم وتتطور مع عملك.'
    }
  },
  {
    icon: 'MessageSquare',
    title: { en: 'Transparent Communication', ar: 'تواصل شفاف' },
    desc: {
      en: "No jargon, no surprises. You know what we're building, why, and how it's progressing at every stage.",
      ar: 'بدون مصطلحات معقدة أو مفاجآت. تعرف ماذا نبني ولماذا وكيف يتقدم المشروع في كل مرحلة.'
    }
  },
  {
    icon: 'Users',
    title: { en: 'Long-Term Partnership', ar: 'شراكة طويلة الأمد' },
    desc: {
      en: "We don't disappear after launch. Ongoing support, maintenance, and evolution as your needs change.",
      ar: 'لا نختفي بعد الإطلاق. دعم مستمر وصيانة وتطور مع احتياجاتك.'
    }
  }
];

export const engineeringPrinciples = [
  {
    icon: 'Search',
    title: { en: 'Understand Before We Build', ar: 'نفهم قبل أن نبني' },
    desc: {
      en: "We spend time understanding your business, users, and goals before writing a single line of code.",
      ar: 'نقضي وقتاً في فهم عملك ومستخدميك وأهدافك قبل كتابة أي كود.'
    }
  },
  {
    icon: 'Layers',
    title: { en: 'Clean, Scalable Architecture', ar: 'بنية نظيفة وقابلة للتوسع' },
    desc: {
      en: "Systems designed to grow with you, not hold you back when you need to scale or add features.",
      ar: 'أنظمة مصممة لتنمو معك، لا تعيقك عند التوسع أو إضافة ميزات.'
    }
  },
  {
    icon: 'Shield',
    title: { en: 'Security by Default', ar: 'الأمان أولاً' },
    desc: {
      en: "Industry-standard security practices built in from day one, not bolted on as an afterthought.",
      ar: 'ممارسات أمان متوافقة مع المعايير من اليوم الأول، ليس كإضافة لاحقة.'
    }
  },
  {
    icon: 'MessageCircle',
    title: { en: 'Transparent Communication', ar: 'تواصل شفاف' },
    desc: {
      en: "Clear updates, honest timelines, and straightforward explanations. No technical jargon unless you want it.",
      ar: 'تحديثات واضحة، جداول زمنية صادقة، وشرح مباشر. بدون مصطلحات تقنية إلا إذا أردت.'
    }
  },
  {
    icon: 'RefreshCw',
    title: { en: 'Iterate With Feedback', ar: 'نطور بناءً على الملاحظات' },
    desc: {
      en: "Regular demos, user testing, and refinement cycles to ensure we're building what you actually need.",
      ar: 'عروض منتظمة، اختبارات مستخدمين، ودورات تحسين لضمان بناء ما تحتاجه فعلاً.'
    }
  },
  {
    icon: 'Headphones',
    title: { en: 'Reliable Support', ar: 'دعم موثوق' },
    desc: {
      en: "We're here after launch with maintenance, updates, and support as your solution evolves.",
      ar: 'نحن هنا بعد الإطلاق بالصيانة والتحديثات والدعم مع تطور حلك.'
    }
  }
];

export const processSteps = [
  {
    title: { en: 'Understand', ar: 'الفهم' },
    desc: {
      en: "Discovery sessions, user research, and requirement analysis to define the right solution.",
      ar: 'جلسات اكتشاف، بحث مستخدمين، وتحليل متطلبات لتحديد الحل المناسب.'
    }
  },
  {
    title: { en: 'Design & Develop', ar: 'التصميم والتطوير' },
    desc: {
      en: "Iterative design, clean code, and regular demos to keep you involved every step of the way.",
      ar: 'تصميم تكراري، كود نظيف، وعروض منتظمة لإبقائك مشاركاً في كل خطوة.'
    }
  },
  {
    title: { en: 'Launch & Support', ar: 'الإطلاق والدعم' },
    desc: {
      en: "Smooth deployment, user training, and ongoing support to ensure long-term success.",
      ar: 'نشر سلس، تدريب مستخدمين، ودعم مستمر لضمان النجاح طويل الأمد.'
    }
  }
];

export const technologies = [
  'React',
  'Next.js',
  'TypeScript',
  'Node.js',
  'Python',
  'Flutter',
  'React Native',
  'PostgreSQL',
  'MongoDB',
  'Redis',
  'Docker',
  'Kubernetes',
  'AWS',
  'Azure',
  'Tailwind CSS',
  'GraphQL',
  'REST API',
  'Socket.io'
];
