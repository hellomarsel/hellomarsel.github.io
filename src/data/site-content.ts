import { Content, FAQItem, Language, Localized, PriceData, PricingItem, RoadmapItem, SeoSettings, ShopProduct, Testimonial } from '../types/content';

// ==========================================
// 1. VISUAL ASSETS (GROUPED BY SECTION)
// ==========================================

import { ASSETS } from '../config/assets';
export { ASSETS } from '../config/assets';

// ==========================================
// 2. SEO & GLOBAL SETTINGS
// ==========================================

export const seoSettings: SeoSettings = {
  siteTitle: 'Hello, Marsel`',
  faviconUrl: ASSETS.FAVICON,
  seoDescription: 'Multi-Designer specializing in branding, web design, and creative visuals.',
  seoKeywords: 'portfolio, designer, visual identity, creative design, web design, branding, graphic design, UI UX',
  ogImage: ASSETS.OG_IMAGE,
  ogTitle: 'Hello, Marsel`',
  ogDescription: 'Designing brands, websites, and creative visuals.'
};

export const logoUrl = ASSETS.LOGO_URL;
export const logoLink = ASSETS.LOGO_LINK;

const BRANDING_CONFIG = {
  preloaderLogo: ASSETS.PRELOADER_LOGOTYPE,
  socialIcons: ASSETS.SOCIAL_ICONS,
  buttonIcons: {
    ViewProjects: '',
    Contact: '',
    Request: '',
    Email: '',
  },
};

const CONTACT_LINKS = {
  email: 'heymarsel@gmail.com',
  socials: [
    { name: 'Behance', link: 'https://www.behance.net/hellomarsel' },
    { name: 'Dribbble', link: 'https://dribbble.com/hellomarsel' },
    { name: 'Telegram', link: 'https://t.me/marselspace' },
    { name: 'Instagram', link: 'https://www.instagram.com/hellomarsel/' },
    { name: 'Twitter', link: 'https://x.com/Hellomarsel' },
    { name: 'Threads', link: 'https://www.threads.com/@hellomarsel' },
    { name: 'TikTok', link: 'https://www.tiktok.com/@helllomarsel' },
    { name: 'YouTube', link: 'https://www.youtube.com/@HelloMarsel' },
  ],
  mobileMenuSocials: ['Behance', 'Telegram', 'Instagram', 'Twitter', 'Threads', 'YouTube'],
};

// ==========================================
// 3. INTERNAL DATA SOURCES
// ==========================================

const TESTIMONIALS_SOURCE: (Testimonial & { translations: Localized<{ text: string; role: string }> })[] = [
  {
    name: 'Alex Rivera',
    translations: {
      EN: { role: 'Creative Director', text: 'Michael is a rare talent who seamlessly combines technical precision with deep artistic vision. His work on our branding was truly transformative.' },
      RU: { role: 'Креативный директор', text: 'Михаил — редкий специалист, который потрясающе сочетает техническую точность и художественное видение. Его работа над нашим брендингом полностью изменила восприятие компании.' }
    }
  },
  {
    name: 'Sarah Chen',
    translations: {
      EN: { role: 'Startup Founder', text: 'Partnering with Marsel was the best decision for our product launch. The web design is incredibly clean, fast, and highly intuitive.' },
      RU: { role: 'Основатель стартапа', text: 'Сотрудничество с Марселем стало лучшим решением для запуска нашего продукта. Веб-дизайн получился чистым, быстрым и невероятно интуитивным.' }
    }
  },
  {
    name: 'James Wilson',
    translations: {
      EN: { role: 'Marketing Manager', text: 'Exceptional attention to detail. Michael delivered a sophisticated visual identity that perfectly captures our core brand essence.' },
      RU: { role: 'Маркетинг-менеджер', text: 'Невероятное внимание к деталям. Михаил разработал визуальную айдентику, которая идеально отражает философию и суть нашего бренда.' }
    }
  },
  {
    name: 'Elena Gilbert',
    translations: {
      EN: { role: 'Product Owner', text: 'The infographics Michael designed for our annual report were beautiful and successfully made complex data easy to digest for our stakeholders.' },
      RU: { role: 'Владелец продукта', text: 'Инфографика, которую Михаил разработал для нашего годового отчета, получилась не просто красивой, но и помогла легко преподнести сложные аналитические данные.' }
    }
  },
  {
    name: 'David Miller',
    translations: {
      EN: { role: 'Art Director', text: 'A true professional. Michael’s ability to adapt to diverse styles while maintaining absolute quality is impressive.' },
      RU: { role: 'Арт-директор', text: 'Настоящий профи. Способность Михаила быстро адаптироваться под разные стили, сохраняя безупречное качество, действительно впечатляет.' }
    }
  }
];

const ROADMAP_SOURCE: RoadmapItem[] = [
  {
    year: '2023',
    image: ASSETS.EXPERIENCE.ITEM_1,
    company: 'Self-employed',
    translations: {
      EN: { title: 'Junior Graphic Designer', company: 'Self-employed', description: 'Started my path in design. Made creative visuals for local brands and small businesses.' },
      RU: { title: 'Junior графический дизайнер', company: 'Самозанятый', description: 'Начал работать в дизайне: делал графику для местных брендов и малого бизнеса.' }
    },
    title: '', description: ''
  },
  {
    year: '2024',
    image: ASSETS.EXPERIENCE.ITEM_2,
    company: 'Freelance',
    translations: {
      EN: { title: 'Freelance Designer', company: 'Freelance', description: 'Gained more experience in typography and layouts while working on various freelance projects.' },
      RU: { title: 'Дизайнер-фрилансер', company: 'Фриланс', description: 'Работал над фриланс-проектами, изучал типографику и вёрстку.' }
    },
    title: '', description: ''
  },
  {
    year: '2025',
    image: ASSETS.EXPERIENCE.ITEM_3,
    company: 'Marsel Creative',
    translations: {
      EN: { title: 'Middle Graphic Designer', company: 'Marsel Creative', description: 'Led branding projects and created complete visual styles for young brands.' },
      RU: { title: 'Middle графический дизайнер', company: 'Marsel Creative', description: 'Вёл проекты по брендингу и разрабатывал фирменные стили для молодых компаний.' }
    },
    title: '', description: ''
  },
  {
    year: '2026',
    image: ASSETS.EXPERIENCE.ITEM_4,
    company: 'VA COM',
    translations: {
      EN: { title: 'Strong Middle Graphic Designer', company: 'VA COM', description: 'Currently working on design strategies and creative concepts for big international campaigns.' },
      RU: { title: 'Strong Middle графический дизайнер', company: 'VA COM', description: 'Разрабатываю дизайн-стратегии и концепции для крупных международных кампаний.' }
    },
    title: '', description: ''
  }
];

const FAQ_SOURCE: FAQItem[] = [
  {
    translations: {
      EN: { question: 'Who is a multi-designer and how does that benefit me?', answer: 'A multi-designer is a specialist who handles multiple disciplines: from logos and identity to web interfaces, presentations, and print graphics. You do not need to hire different designers for different assets. I build a unified, coherent visual ecosystem for your brand, saving your time, budget, and preventing stylistic mismatch.' },
      RU: { question: 'Что делает мультидизайнер?', answer: 'Я работаю в нескольких направлениях: делаю логотипы, фирменные стили, сайты, интерфейсы, презентации и графику. Вы можете обратиться ко мне с разными задачами и получить материалы в едином стиле.' }
    },
    question: '', answer: ''
  },
  {
    translations: {
      EN: { question: 'How long does a project typically take?', answer: 'Timelines depend on the scope. A logo or presentation takes 5 to 10 business days. Comprehensive branding or a complex multi-page website design takes 2 to 4 weeks. I always specify the final delivery dates before we start, right after discussing the project brief.' },
      RU: { question: 'Сколько времени занимает проект?', answer: 'На логотип или презентацию обычно нужно 5–10 рабочих дней. На фирменный стиль или дизайн сложного многостраничного сайта — 2–4 недели. Точный срок согласуем до начала работы, когда обсудим задачу.' }
    },
    question: '', answer: ''
  },
  {
    translations: {
      EN: { question: 'What is included in the price and are revisions included?', answer: 'Every service includes in-depth research, concept development, and the preparation of all required assets (web, print). The base price already includes 2 comprehensive rounds of feedback during the concept refinement stage to perfect the selected direction — more details in the price list.' },
      RU: { question: 'Что входит в стоимость? Включены ли правки?', answer: 'В стоимость входят исследование задачи, разработка концепций и подготовка файлов для сайта или печати. Два круга правок выбранной концепции уже включены — подробнее в прайсе.' }
    },
    question: '', answer: ''
  },
  {
    translations: {
      EN: { question: 'In which formats will I receive the final source files?', answer: 'All project source files are provided for an additional fee. You will receive fully ready-to-use or print-ready files, while working source assets in vector, Figma, or PSD formats can be purchased separately — more details in the price list.' },
      RU: { question: 'В каких форматах вы передаёте проект?', answer: 'Вы получите готовые файлы для публикации или печати. Рабочие исходники — векторные файлы, макеты Figma и PSD со слоями — можно приобрести отдельно, подробнее в прайсе.' }
    },
    question: '', answer: ''
  },
  {
    translations: {
      EN: { question: 'What if I do not have a clear project brief?', answer: 'That is completely fine. We can start with a brief video call or I can send you an interactive questionnaire. Together, we will establish project goals, identify the target audience, select the right formats, and write a clear, actionable brief to achieve flawless results.' },
      RU: { question: 'Можно начать без технического задания?', answer: 'Да. Начнём со звонка или анкеты: обсудим задачу, аудиторию и нужные материалы. На основе ваших ответов составим техническое задание.' }
    },
    question: '', answer: ''
  }
];

const SHOP_SOURCE: ShopProduct[] = [
  {
    image: ASSETS.SHOP.TEXT_STYLES,
    link: 'https://pay.hellomarsel.com/text-styles',
    translations: {
      EN: { title: 'Text Styles Pack', description: 'Ready-to-use premium text styles to speed up your creative workflow in Photoshop.', price: '$55' },
      RU: { title: 'Набор стилей текста', description: 'Готовые стили текста для работы в Photoshop.', price: '5\u00a0500\u00a0₽' }
    },
    title: '', description: '', price: ''
  },
  {
    image: ASSETS.SHOP.BRUSH_PACK,
    link: 'https://pay.hellomarsel.com/brush-pack',
    translations: {
      EN: { title: 'Brush Pack', description: 'Expressive Photoshop brush pack for digital painting and textures.', price: '$45' },
      RU: { title: 'Набор кистей', description: 'Кисти для рисования и создания текстур в Photoshop.', price: '4\u00a0500\u00a0₽' }
    },
    title: '', description: '', price: ''
  },
  {
    image: ASSETS.SHOP.EFFECTS_PACK,
    link: 'https://pay.hellomarsel.com/effects-pack',
    translations: {
      EN: { title: 'Effects Pack', description: 'Professional overlays and effects for Adobe Photoshop.', price: '$65' },
      RU: { title: 'Набор эффектов', description: 'Набор эффектов для обработки изображений в Photoshop.', price: '6\u00a0500\u00a0₽' }
    },
    title: '', description: '', price: ''
  }
];

const PRICING_SOURCE: (PricingItem & { translations: Localized<{ title: string; price: string }> })[] = [
  {
    id: 'graphic',
    features: ['Logo Design', 'Poster & Print', 'Typography', 'Visual Systems'],
    cta: '',
    translations: {
      EN: { title: 'Graphic Design', price: 'from $300' },
      RU: { title: 'Графический дизайн', price: 'от 12\u00a0000\u00a0₽' }
    },
    title: '', price: ''
  },
  {
    id: 'branding',
    features: ['Brand Guidelines', 'Color Palette', 'Typography Systems', 'Social Media Assets'],
    cta: '',
    translations: {
      EN: { title: 'Branding', price: 'from $900' },
      RU: { title: 'Брендинг', price: 'от 35\u00a0000\u00a0₽' }
    },
    title: '', price: ''
  },
  {
    id: 'web',
    features: ['UI/UX Design', 'Figma Wireframes', 'Responsive Websites', 'Developer Handoff'],
    cta: '',
    translations: {
      EN: { title: 'Web Design', price: 'from $600' },
      RU: { title: 'Веб-дизайн', price: 'от 25\u00a0000\u00a0₽' }
    },
    title: '', price: ''
  }
];

// Localized helper
const mapLocalized = <T extends { translations?: Localized<Record<string, unknown>> }>(source: T[], lang: Language) => {
  return source.map(item => ({
    ...item,
    ...(item.translations ? item.translations[lang] : {})
  }));
};

// ==========================================
// 4. THE MASTER CONTENT OBJECT
// ==========================================

export const content: Record<Language, Content> = {
  EN: {
    branding: BRANDING_CONFIG,
    nav: {
      about: 'About',
      experience: 'Experience',
      testimonials: 'Reviews',
      work: 'Portfolio',
      faq: 'FAQ',
      pricing: 'Pricing',
      shop: 'Shop',
      contact: 'Contact',
    },
    hero: {
      title: 'Michael\nMarsel`',
      subtitle: 'Multi-Designer / Graphic & Web Designer\nDesigning brands, websites, and creative visuals.',
      viewProjects: 'View My Work',
      contact: 'Contact Me',
      backgroundImageDesktop: ASSETS.HERO.BG_DESKTOP,
      backgroundImageMobile: ASSETS.HERO.BG_MOBILE,
    },
    clients: {
      title: 'Worked with',
      logos: ASSETS.CLIENTS,
    },
    about: {
      title: 'About',
      intro: 'Michael Marsel` —\u00a0Multi-Designer.',
      text: 'I’m a Multi-Designer / Graphic & Web Designer working at the intersection of branding, graphics, interfaces, presentations, websites, and social media design. I combine creativity and a clean workflow to deliver a result that works perfectly for your goals.',
      stats: [
        { label: 'Years', value: '3+' },
        { label: 'Projects', value: '180+' },
        { label: 'Clients', value: '130+' },
        { label: 'Coffee', value: '∞' },
      ],
      quote: "Design is not just what it looks like and feels like. Design is how it works.",
      stackTitle: 'Focus',
      stack: ['UX/UI Design', 'Branding', 'Graphic Design', 'Web Design', 'Infographics', 'SMM', 'Presentation Design'],
      toolsTitle: 'Tools',
      tools: ['Figma', 'Adobe Photoshop', 'Adobe Illustrator', 'Adobe After Effects', 'Framer', 'Blender', 'Canva'],
      photo: ASSETS.ABOUT.AVATAR_PRIMARY,
      photos: ASSETS.ABOUT.AVATAR_LIST,
    },
    roadmap: {
      title: 'Experience',
      items: mapLocalized(ROADMAP_SOURCE, 'EN')
    },
    testimonials: {
      title: 'Reviews',
      intro: 'What my clients say\nabout our work.',
      items: mapLocalized(TESTIMONIALS_SOURCE, 'EN'),
    },
    work: {
      title: 'Portfolio',
      projects: [],
      loadMore: 'Load More',
    },
    shop: {
      title: 'Shop',
      buyNow: 'Buy Now',
      viewAll: 'View All',
      items: mapLocalized(SHOP_SOURCE, 'EN')
    },
    pricing: {
      title: 'Pricing',
      items: mapLocalized(PRICING_SOURCE, 'EN').map(i => ({ ...i, cta: 'Get Started' }))
    },
    faq: {
      title: 'FAQ',
      items: mapLocalized(FAQ_SOURCE, 'EN')
    },
    contact: {
      ...CONTACT_LINKS,
      title: 'Contact',
      cta: "LET'S\nWORK\nTOGETHER",
      requestProject: 'Email me',
    },
    footer: {
      rights: '© 2026 All Rights Reserved',
    },
  },
  RU: {
    branding: BRANDING_CONFIG,
    nav: {
      about: 'Обо мне',
      experience: 'Опыт',
      testimonials: 'Отзывы',
      work: 'Портфолио',
      faq: 'Вопросы',
      pricing: 'Цены',
      shop: 'Магазин',
      contact: 'Контакты',
    },
    hero: {
      title: 'Michael\nMarsel`',
      subtitle: 'Multi-Designer / Graphic & Web Designer\nДелаю фирменные стили, сайты и графику.',
      viewProjects: 'Мои работы',
      contact: 'Связаться',
      backgroundImageDesktop: ASSETS.HERO.BG_DESKTOP,
      backgroundImageMobile: ASSETS.HERO.BG_MOBILE,
    },
    clients: {
      title: 'Работал с',
      logos: ASSETS.CLIENTS,
    },
    about: {
      title: 'Обо мне',
      intro: 'Михаил Марсель — мультидизайнер',
      text: 'Разрабатываю фирменные стили, сайты, интерфейсы и графику. Оформляю презентации, соцсети и печатные материалы. Помогаю собрать всё в единый стиль и довожу макеты до готовых файлов.',
      stats: [
        { label: 'года опыта', value: '3+' },
        { label: 'Проектов', value: '180+' },
        { label: 'Клиентов', value: '130+' },
        { label: 'Кофе', value: '∞' },
      ],
      quote: "Дизайн — это не то, как предмет выглядит, а то, как он работает.",
      stackTitle: 'Направления',
      stack: ['UX/UI-дизайн', 'Брендинг', 'Графический дизайн', 'Веб-дизайн', 'Инфографика', 'SMM', 'Дизайн презентаций'],
      toolsTitle: 'Инструменты',
      tools: ['Figma', 'Adobe Photoshop', 'Adobe Illustrator', 'Adobe After Effects', 'Framer', 'Blender', 'Canva'],
      photo: ASSETS.ABOUT.AVATAR_PRIMARY,
      photos: ASSETS.ABOUT.AVATAR_LIST,
    },
    roadmap: {
      title: 'Опыт работы',
      items: mapLocalized(ROADMAP_SOURCE, 'RU')
    },
    testimonials: {
      title: 'Отзывы',
      intro: 'Что говорят мои клиенты\nо нашей работе',
      items: mapLocalized(TESTIMONIALS_SOURCE, 'RU'),
    },
    work: {
      title: 'Портфолио',
      projects: [],
      loadMore: 'Смотреть ещё',
    },
    shop: {
      title: 'Магазин',
      buyNow: 'Купить',
      viewAll: 'Смотреть все',
      items: mapLocalized(SHOP_SOURCE, 'RU')
    },
    pricing: {
      title: 'Цены',
      items: mapLocalized(PRICING_SOURCE, 'RU').map(i => ({ ...i, cta: 'Начать' }))
    },
    faq: {
      title: 'Частые вопросы',
      items: mapLocalized(FAQ_SOURCE, 'RU')
    },
    contact: {
      ...CONTACT_LINKS,
      title: 'Контакты',
      cta: 'ОБСУДИМ\nВАШ\nПРОЕКТ',
      requestProject: 'Написать на почту',
    },
    footer: {
      rights: '© 2026 Все права защищены',
    },
  },
};

// ==========================================
// 5. PRICE LIST DATA
// ==========================================

export const priceData: Record<Language, PriceData> = {
  RU: {
    title: "Прайс-лист",
    subtitle: "Ниже — начальные цены на услуги. Итоговую стоимость согласуем до начала работы с учётом объёма и сложности проекта.",
    contactBtn: "Обсудить проект",
    sections: [
      {
        num: "01",
        title: "Графический дизайн и брендинг",
        description: "Логотипы, фирменные стили, презентации и печатные материалы.",
        items: [
          { id: "logo", title: "Логотип", price: "от 12\u00a0000\u00a0₽", time: "2–5\u00a0дней", details: "Разработаю логотип для вашего бренда.", features: ["2–3 концепции на выбор", "Файлы для сайта и печати: PNG, SVG, PDF", "Два круга правок"], cta: "" },
          { id: "identity", title: "Фирменный стиль под ключ", price: "от 35\u00a0000\u00a0₽", time: "5–10\u00a0дней", details: "Разработаю фирменный стиль: логотип, цвета, шрифты и оформление материалов.", features: ["Логотип и его варианты", "Цветовая палитра и пара шрифтов", "Руководство по использованию фирменного стиля"], cta: "" },
          { id: "presentation", title: "Дизайн презентаций", price: "от 5\u00a0000\u00a0₽", time: "2–4\u00a0дня", details: "Оформлю презентацию для выступления, защиты идеи или продажи продукта.", features: ["Инфографика и графики на основе ваших данных", "Оформление в фирменном стиле", "Файлы в PDF или PPTX"], cta: "" },
          { id: "poster", title: "Плакаты и полиграфия", price: "от 4\u00a0000\u00a0₽", time: "1–2\u00a0дня", details: "Оформлю афиши, плакаты, визитки и листовки.", features: ["Дизайн с учётом вашей аудитории", "Файлы для печати", "Два круга правок"], cta: "" }
        ]
      },
      {
        num: "02",
        title: "Веб-дизайн и интерфейсы",
        description: "Макеты сайтов и приложений в Figma с продуманной структурой и навигацией.",
        items: [
          { id: "landing", title: "Дизайн лендинга", price: "от 25\u00a0000\u00a0₽", time: "3–7\u00a0дней", details: "Разработаю дизайн одностраничного сайта для продукта или услуги.", features: ["Макет в Figma для передачи в разработку", "Версии для компьютеров и смартфонов", "Два круга правок"], cta: "" },
          { id: "fullweb", title: "Дизайн многостраничного сайта", price: "от 45\u00a0000\u00a0₽", time: "7–14\u00a0дней", details: "Разработаю дизайн многостраничного сайта с единой навигацией и стилем.", features: ["Дизайн всех ключевых страниц", "Структура страниц и логика переходов", "Адаптация для смартфонов"], cta: "" },
          { id: "uxui", title: "Дизайн интерфейсов и приложений", price: "от 45\u00a0000\u00a0₽", time: "10–20\u00a0дней", details: "Спроектирую интерфейс и разработаю дизайн мобильного приложения или сложного цифрового продукта.", features: ["Логика переходов между экранами", "Дизайн-система и набор компонентов интерфейса", "Макеты для передачи разработчикам"], cta: "" }
        ]
      },
      {
        num: "03",
        title: "Социальные сети и инфографика",
        description: "Оформление профилей, шаблоны публикаций и карточки товаров.",
        items: [
          { id: "smm", title: "Оформление соцсетей", price: "от 8\u00a0000\u00a0₽", time: "1–3\u00a0дня", details: "Оформлю профиль в Telegram, Instagram, YouTube, VK или Twitch.", features: ["Аватар и баннер или обложка", "Шаблоны для постов и историй", "Два круга правок"], cta: "" },
          { id: "infographics", title: "Инфографика для маркетплейсов", price: "от 8\u00a0000\u00a0₽", time: "2–3\u00a0дня", details: "Оформлю карточки товаров для Wildberries или Ozon: покажу преимущества и характеристики.", features: ["Обложка с преимуществами товара", "Четыре слайда с характеристиками", "Единый стиль оформления"], cta: "" }
        ]
      }
    ],
    extra: {
      title: "Дополнительно",
      items: [
        { name: "Срочный проект", price: "+50% к стоимости проекта", desc: "Выполню проект в сокращённые сроки." },
        { name: "Рабочие исходники", price: "от 1\u00a0500\u00a0₽", desc: "По запросу передам рабочие файлы в векторном формате, Figma или PSD." },
        { name: "Дополнительные правки", price: "+40% от стоимости услуги", desc: "Два круга правок включены в стоимость. Дальнейшие правки оплачиваются отдельно." }
      ]
    },
    terms: {
      title: "Оплата и условия работы",
      blocks: [
        { title: "Способы оплаты", items: ["Банковская карта", "СБП", "Криптовалюта (USDT / TON)"] },
        { title: "Условия работы", items: ["100% предоплата перед началом работы", "Оплата подтверждает согласие с техническим заданием и сроками", "Передаю все готовые материалы после окончательного утверждения проекта"] }
      ]
    }
  },
  EN: {
    title: "Price List",
    subtitle: "I create visual solutions that achieve goals and delight users. Below are the base rates — the final cost depends on the scope of the project.",
    contactBtn: "Book a Project",
    sections: [
      {
        num: "01",
        title: "Graphic Design & Branding",
        description: "The visual language of your project. Helping your brand stand out, leave an impression, and connect with your audience.",
        items: [
          { id: "logo", title: "Logo Design", price: "from $300", time: "2–5 days", details: "Creating a unique and memorable symbol representing your brand.", features: ["2-3 original concept directions", "All high-res print & web files (PNG, SVG, PDF)", "2 rounds of edits included"], cta: "" },
          { id: "identity", title: "Brand Identity Kit", price: "from $900", time: "5–10 days", details: "A comprehensive visual system built from scratch to launch your brand.", features: ["Main logo & alternative layouts", "Consistent color scheme & typography", "Basic visual style guidelines"], cta: "" },
          { id: "presentation", title: "Presentation Design", price: "from $150", time: "2–4 days", details: "Clean, professional slides designed to help you pitch ideas and sell products.", features: ["Custom graphics & data visualization", "Consistent brand styling", "Easy-to-use PDF & PPTX formats"], cta: "" },
          { id: "poster", title: "Posters & Prints", price: "from $120", time: "1–2 days", details: "Eye-catching layouts for your promo campaigns, ready for digital or print.", features: ["Tailored layout for your target audience", "Fully optimized print-ready files", "2 rounds of revisions"], cta: "" }
        ]
      },
      {
        num: "02",
        title: "Web Design & Interfaces",
        description: "Clean, functional layouts designed in Figma to seamlessly connect your brand with your users.",
        items: [
          { id: "landing", title: "Landing Page Design", price: "from $600", time: "3–7 days", details: "Single-page structure crafted to showcase a product, event, or service.", features: ["Figma source files, ready for developers", "Fully responsive (Desktop + Mobile)", "2 rounds of revisions included"], cta: "" },
          { id: "fullweb", title: "Full Website Design", price: "from $1,200", time: "7–14 days", details: "Multi-page website design focusing on smooth user journeys and clean look.", features: ["Layouts of all core pages", "Thoughtful UX hierarchy", "Complete desktop & mobile adaptive design"], cta: "" },
          { id: "uxui", title: "UI/UX & Mobile Apps", price: "from $1,200", time: "10–20 days", details: "Comprehensive user interface design for mobile apps and complex digital products.", features: ["Wireframes & logical user flows", "Cohesive design system & UI Kit", "Developer-ready Figma handoff"], cta: "" }
        ]
      },
      {
        num: "03",
        title: "Social Media & Graphics",
        description: "Polished and cohesive design styles to make your social media channels stand out in the feed.",
        items: [
          { id: "smm", title: "SMM Branding Package", price: "from $250", time: "1–3 days", details: "Complete profile design kit for Telegram, Instagram, YouTube, VK, or Twitch.", features: ["Profile avatar & banner/header art", "Custom post & story layout templates", "2 rounds of edits to tweak details"], cta: "" },
          { id: "infographics", title: "E-Commerce Infographics", price: "from $250", time: "2–3 days", details: "High-impact listing slides for Amazon, eBay, or other digital storefronts.", features: ["Hero cover layout that grabs attention", "4 custom slides displaying features & specs", "Polished and consistent visual style"], cta: "" }
        ]
      }
    ],
    extra: {
      title: "Extras",
      items: [
        { name: "Urgent turnaround", price: "+50% to standard project cost", desc: "Priority delivery on short notice with no compromise on quality." },
        { name: "Source files & assets", price: "from $30", desc: "Figma files, layered vector source deliveries (upon request)." },
        { name: "Additional iterations", price: "+40% of standard cost", desc: "2 rounds of revisions are included; further edits billed by complexity." }
      ]
    },
    terms: {
      title: "Payment & Terms",
      blocks: [
        { title: "Payment Methods", items: ["Cryptocurrency (USDT / TON)"] },
        { title: "Conditions", items: ["100% upfront payment before project kickoff", "Payment implies agreement with project brief and timelines", "Final deliverables are sent upon project sign-off"] }
      ]
    }
  }
};
