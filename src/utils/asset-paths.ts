import { ASSETS } from '../config/assets';
import type { Project } from '../types/content';

// Keep projects saved in Firestore compatible with renamed local media.
const legacyPaths: Record<string, string> = {
  '/materials/logo.svg': ASSETS.LOGO_URL,
  '/materials/logotype.svg': ASSETS.PRELOADER_LOGOTYPE,
  '/materials/banner-ceo.png': ASSETS.OG_IMAGE,
  '/hero/pc_background.png': ASSETS.HERO.BG_DESKTOP,
  '/hero/mobile_background.png': ASSETS.HERO.BG_MOBILE,
  '/hero/pc_backgound_animated.mp4': ASSETS.HERO.VIDEO_DESKTOP,
  '/about/avatar.jpg': ASSETS.ABOUT.AVATAR_PRIMARY,
  '/price/pc_background_price.png': ASSETS.PRICING.HEADER,
  '/materials/card1.png': ASSETS.EXPERIENCE.ITEM_1,
  '/materials/card2.png': ASSETS.EXPERIENCE.ITEM_2,
  '/materials/card3.png': ASSETS.EXPERIENCE.ITEM_3,
  '/materials/card4.png': ASSETS.EXPERIENCE.ITEM_4,
  '/materials/card1.jpg': '/assets/pricing/alternatives/typography-poster.jpg',
  '/materials/back1.png': '/assets/hero/alternatives/background-desktop-star.png',
  '/materials/starmobile.png': '/assets/hero/alternatives/background-mobile-star.png',
};

export function normalizeProjectAssets(project: Project): Project {
  const match = project.image?.match(/^([^?#]*)(.*)$/);
  const replacement = match && legacyPaths[match[1]];
  return replacement ? { ...project, image: replacement + match![2] } : project;
}
