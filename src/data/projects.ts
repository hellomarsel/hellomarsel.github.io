import { ASSETS } from '../config/assets';

import { Project } from '../types/content';

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: "default-1",
    title: "Colizeum Esports Arena",
    category: "Branding & Identity",
    image: ASSETS.EXPERIENCE.ITEM_1,
    link: "https://t.me/marselspace",
    order: 1,
    translations: {
      EN: { title: "Colizeum Esports Arena", category: "Branding & Identity" },
      RU: { title: "Colizeum Esports Arena", category: "Брендинг и айдентика" }
    }
  },
  {
    id: "default-2",
    title: "Hookah Place",
    category: "Visual Identity & Menu Design",
    image: ASSETS.EXPERIENCE.ITEM_2,
    link: "https://t.me/marselspace",
    order: 2,
    translations: {
      EN: { title: "Hookah Place", category: "Visual Identity & Menu Design" },
      RU: { title: "Hookah Place", category: "Айдентика и дизайн меню" }
    }
  },
  {
    id: "default-3",
    title: "Indastrum Corporation",
    category: "Industrial Branding & Web Design",
    image: ASSETS.EXPERIENCE.ITEM_3,
    link: "https://t.me/marselspace",
    order: 3,
    translations: {
      EN: { title: "Indastrum Corporation", category: "Industrial Corporate Branding" },
      RU: { title: "Indastrum Corporation", category: "Промышленный брендинг" }
    }
  },
  {
    id: "default-4",
    title: "Gleb Solomin Channel",
    category: "SMM & Social Media Art Direction",
    image: ASSETS.EXPERIENCE.ITEM_4,
    link: "https://t.me/marselspace",
    order: 4,
    translations: {
      EN: { title: "Gleb Solomin Channel", category: "SMM & YouTube Art Direction" },
      RU: { title: "Канал Глеба Соломина", category: "Оформление YouTube и соцсетей" }
    }
  }
];

export const DEFAULT_DRIBBBLE_PROJECTS: Project[] = [
  {
    id: "dribbble-1",
    title: "Minimalist Mobile Wallet UI",
    category: "UI/UX & Mobile App Design",
    image: ASSETS.EXPERIENCE.ITEM_1,
    link: "https://dribbble.com/hellomarsel",
    order: 1,
    translations: {
      EN: { title: "Minimalist Mobile Wallet UI", category: "UI/UX Design" },
      RU: { title: "Минималистичный криптокошелёк", category: "UI/UX-дизайн" }
    }
  },
  {
    id: "dribbble-2",
    title: "Typography Poster Design System",
    category: "Graphic Design & Typography",
    image: ASSETS.EXPERIENCE.ITEM_3,
    link: "https://dribbble.com/hellomarsel",
    order: 2,
    translations: {
      EN: { title: "Typography Poster Design System", category: "Graphic Design" },
      RU: { title: "Система типографических плакатов", category: "Графический дизайн" }
    }
  }
];
