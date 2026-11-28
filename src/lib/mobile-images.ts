import { ASSETS } from '../config/assets';

const mobileImages: Record<string, string> = {
  [ASSETS.HERO.BG_MOBILE]: '/assets/hero/mobile/background-mobile.webp',
  [ASSETS.PRICING.HEADER]: '/assets/pricing/mobile/background-desktop.webp',
  [ASSETS.ABOUT.AVATAR_PRIMARY]: '/assets/about/mobile/portrait.webp',
  [ASSETS.CONTACT.LOGO_CHIP]: '/assets/contact/mobile/logo-coin.png',
  [ASSETS.EXPERIENCE.ITEM_1]: '/assets/experience/mobile/stage-1.webp',
  [ASSETS.EXPERIENCE.ITEM_2]: '/assets/experience/mobile/stage-2.webp',
  [ASSETS.EXPERIENCE.ITEM_3]: '/assets/experience/mobile/stage-3.webp',
};

export const mobileImage = (source: string | undefined) => {
  // Test hero replacements directly in development; the production build keeps its smaller WebP.
  if (import.meta.env.DEV && source === ASSETS.HERO.BG_MOBILE) return source;
  return source ? (Object.hasOwn(mobileImages, source) ? mobileImages[source] : source) : undefined;
};

export function startupImages(phone: boolean) {
  if (phone) return [ASSETS.LOGO_URL, ASSETS.PRELOADER_LOGOTYPE, mobileImage(ASSETS.HERO.BG_MOBILE)!, mobileImage(ASSETS.ABOUT.AVATAR_PRIMARY)!];
  return [ASSETS.LOGO_URL, ASSETS.PRELOADER_LOGOTYPE, ASSETS.HERO.BG_DESKTOP, ASSETS.ABOUT.AVATAR_PRIMARY].filter(Boolean);
}
