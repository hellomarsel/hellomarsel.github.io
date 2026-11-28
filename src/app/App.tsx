import Lenis from '@studio-freight/lenis';
import { User, onAuthStateChanged } from 'firebase/auth';
import { AnimatePresence, motion, useAnimationControls, useInView, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { AdminPanel } from '../components/admin/AdminPanel';
import { AboutQuote } from '../components/about/AboutQuote';
import { MobileNavigation } from '../components/navigation/MobileNavigation';
import { MobileMenu } from '../components/navigation/MobileMenu';
import { useMobileOverlayLock } from '../hooks/useMobileOverlayLock';
import { DesktopExperience } from '../components/experience/DesktopExperience';
import { ExperienceImagePreview } from '../components/experience/ExperienceImagePreview';
import { MobileExperience } from '../components/experience/MobileExperience';
import { FAQItem } from '../components/faq/FAQItem';
import { HeroSection } from '../components/hero/HeroSection';
import { DesktopNavigation } from '../components/navigation/DesktopNavigation';
import { FolderPriceTrigger } from '../components/pricing/FolderPriceTrigger';
import { PriceListModal } from '../components/pricing/PriceListModal';
import { ProjectsSection } from '../components/projects/ProjectsSection';
import { PortfolioPage } from '../components/projects/PortfolioPage';
import { capturePortfolioEntrance, type EntranceCover } from '../components/projects/PortfolioEntrance';
import { TestimonialStack } from '../components/testimonials/TestimonialStack';
import { CustomCursor } from '../components/ui/CustomCursor';
import { PageScrollbar } from '../components/ui/PageScrollbar';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { Preloader } from '../components/ui/Preloader';
import { ASSETS, logoUrl as defaultLogoUrl, seoSettings as defaultSeoSettings, content as initialContent } from '../data/site-content';
import { auth } from '../lib/firebase';
import { Language } from '../types/content';
import { fixDanglingPrepositions, formatDisplayCopy } from '../utils/typography';
import { useStartupReadiness } from '../hooks/useStartupReadiness';
import { usePhoneViewport } from '../hooks/usePhoneViewport';
import { useMobileViewportHeight } from '../hooks/useMobileViewportHeight';
import { useMobileSectionScroll } from '../hooks/useMobileSectionScroll';
import { mobileImage, startupImages } from '../lib/mobile-images';
import { usePortfolio } from '../hooks/usePortfolio';
import { PORTFOLIO_CATALOG_ENABLED } from '../lib/portfolio';
import { usePriceRoute } from '../hooks/usePriceRoute';
import { usePortfolioRoute } from '../hooks/usePortfolioRoute';
import { HeadingText } from '../components/ui/HeadingText';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ContactBento } from '../components/contact/ContactBento';
import { emailLinkProps } from '../lib/email';
import { decodedImage } from '../lib/image-readiness';
import { ANCHOR_EASE, anchorDuration, UI_EASE, UI_EASE_IN_OUT, UI_MOTION } from '../lib/motion';
import { RollingStat } from '../components/about/RollingStat';
import { AvatarCoin } from '../components/about/AvatarCoin';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [lang, setLang] = useState<Language>('EN');
  const [pageLanguage, setPageLanguage] = useState<Language>('EN');
  const displayedLanguage = useRef<Language>('EN');
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isPriceListOpen, openPriceList, closePriceList } = usePriceRoute();
  const { isPortfolioOpen, selectedProjectKey, openPortfolio, closePortfolio, backToCatalog } = usePortfolioRoute();
  const [portfolioEntrance, setPortfolioEntrance] = useState<EntranceCover[]>([]);
  const [priceListScrollToExtras, setPriceListScrollToExtras] = useState(false);
  // const [isShopModalOpen, setIsShopModalOpen] = useState(false);
  // const [isFullShopModalOpen, setIsFullShopModalOpen] = useState(false);
  // const [selectedShopProduct, setSelectedShopProduct] = useState<ShopProduct | null>(null);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMouseMoved, setHasMouseMoved] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const phoneViewport = usePhoneViewport();
  useMobileViewportHeight(phoneViewport);
  const startupOnPhone = useRef(window.innerWidth < 768).current;
  const reducedMotion = useReducedMotion();
  const browsePortfolio = () => {
    setPortfolioEntrance(reducedMotion ? [] : capturePortfolioEntrance());
    openPortfolio();
  };
  useEffect(() => { if (!isPortfolioOpen) setPortfolioEntrance([]); }, [isPortfolioOpen]);
  const statsRef = useRef<HTMLDivElement>(null);
  const statsVisible = useInView(statsRef, { once: true, amount: .35 });

  const { projects, canEdit: canEditPortfolio, hasError: portfolioError, saveProjects } = usePortfolio();
  const featuredProjects = useMemo(() => projects.filter(project => project.featured !== false), [projects]);

  // First-screen data is local; only the first covers arriving during startup join the gate.
  const targetUrls = useMemo(() => [...new Set([...startupImages(startupOnPhone), ...projects.slice(0, 3).map(project => project.image).filter(Boolean)])], [projects, startupOnPhone]);
  const [loadedUrls, setLoadedUrls] = useState<Set<string>>(() => new Set());
  const isDataReady = targetUrls.every(url => loadedUrls.has(url));
  const { isReady: isStartupReady, timedOut: startupTimedOut, onHeroReady } = useStartupReadiness(isDataReady);
  useEffect(() => {
    let active = true;
    targetUrls.forEach(url => { void decodedImage(url).then(ready => {
      if (active && ready) setLoadedUrls(previous => previous.has(url) ? previous : new Set([...previous, url]));
    }); });
    return () => { active = false; };
  }, [targetUrls]);

  const [hoveredRoadmapIndex, setHoveredRoadmapIndex] = useState<number | null>(null);
  const [hoveredRoadmapImage, setHoveredRoadmapImage] = useState<string | null>(null);
  const mousePos = useRef({ x: 0, y: 0 });
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  const springConfig = { stiffness: 150, damping: 25, mass: 0.5 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  const handleGlobalMouseMove = useCallback((e: MouseEvent) => {
    mousePos.current = { x: e.clientX, y: e.clientY };
    mouseX.set(e.clientX);
    mouseY.set(e.clientY);
    setHasMouseMoved((prev) => {
      if (!prev) return true;
      return prev;
    });
  }, [mouseX, mouseY]);

  const checkHoverOnScroll = useCallback(() => {
    if (window.innerWidth < 1024) return;
    
    const target = document.elementFromPoint(mousePos.current.x, mousePos.current.y);
    if (!target || typeof target.closest !== 'function') return;

    const item = target.closest('[data-roadmap-item]') as HTMLElement;
    if (item) {
      const index = parseInt(item.getAttribute('data-roadmap-index') || '-1');
      const imageUrl = item.getAttribute('data-roadmap-image');
      
      if (index !== hoveredRoadmapIndex) {
        setHoveredRoadmapIndex(index);
        setHoveredRoadmapImage(imageUrl);
      }
    } else {
      if (hoveredRoadmapIndex !== null) {
        setHoveredRoadmapIndex(null);
        setHoveredRoadmapImage(null);
      }
    }
  }, [hoveredRoadmapIndex]);

  useEffect(() => {
    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('scroll', checkHoverOnScroll, { passive: true });
    
    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('scroll', checkHoverOnScroll);
    };
  }, [handleGlobalMouseMove, checkHoverOnScroll]);

  const handlePreloaderComplete = useCallback(() => {
    setIsLoading(false);
  }, []);

  const t = useMemo(() => formatDisplayCopy(initialContent[pageLanguage]), [pageLanguage]);
  const activeContent = useMemo(() => formatDisplayCopy(initialContent[lang]), [lang]);
  const logoUrl = defaultLogoUrl;
  const seoSettings = defaultSeoSettings;
  const isAdmin = user?.email === "marselspace@gmail.com" && user?.emailVerified;

  // Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  // Admin Panel Keyboard Shortcut (Type "marsel" anywhere on the keyboard)
  useEffect(() => {
    let strokeBuffer = "";
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in inputs, textareas, or contenteditable areas
      const target = e.target as HTMLElement;
      if (
        target && 
        (target.tagName === 'INPUT' || 
         target.tagName === 'TEXTAREA' || 
         target.isContentEditable)
      ) {
        return;
      }

      // We only append single characters (ignore Shift, Control, Alt, Arrow keys, etc.)
      if (e.key && e.key.length === 1) {
        strokeBuffer += e.key.toLowerCase();
        
        // Keep the buffer at a reasonable size (last 20 characters)
        if (strokeBuffer.length > 20) {
          strokeBuffer = strokeBuffer.substring(strokeBuffer.length - 20);
        }

        // Check if the buffer ends with "marsel" (EN), "ьфкыуд" (RU layout matching "marsel" keys), or "марсел" (RU spelling)
        if (
          strokeBuffer.endsWith("marsel") || 
          strokeBuffer.endsWith("ьфкыуд") || 
          strokeBuffer.endsWith("марсел")
        ) {
          console.log("Admin Panel Shortcut Triggered via typing 'marsel'");
          setIsAdminPanelOpen(true);
          strokeBuffer = ""; // Clear buffer after activation
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true); // Use capture to ensure it's caught
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, []);

  // Update Document Head (SEO)
  useEffect(() => {
    document.title = seoSettings.siteTitle;
    
    // Update Favicon
    let favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.rel = 'icon';
      document.head.appendChild(favicon);
    }
    favicon.href = seoSettings.faviconUrl || '/favicon.ico';

    // Update Meta Tags
    const updateMeta = (name: string, content: string, property = false) => {
      if (!content) return;
      const attr = property ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attr}="${name}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, name);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    updateMeta('description', seoSettings.seoDescription);
    updateMeta('keywords', seoSettings.seoKeywords);
    
    // Open Graph
    updateMeta('og:title', seoSettings.ogTitle || seoSettings.siteTitle, true);
    updateMeta('og:description', seoSettings.ogDescription || seoSettings.seoDescription, true);
    if (seoSettings.ogImage) updateMeta('og:image', seoSettings.ogImage, true);
    updateMeta('og:type', 'website', true);
    
    let safeHref = 'https://t.me/marselspace';
    try {
      safeHref = window.location.href;
    } catch (e) {
      console.warn("Failed to read window.location.href inside restricted environment, using fallback.", e);
    }
    updateMeta('og:url', safeHref, true);

    // Twitter
    updateMeta('twitter:card', 'summary_large_image');
    updateMeta('twitter:title', seoSettings.ogTitle || seoSettings.siteTitle);
    updateMeta('twitter:description', seoSettings.ogDescription || seoSettings.seoDescription);
    if (seoSettings.ogImage) updateMeta('twitter:image', seoSettings.ogImage);

  }, [seoSettings]);

  useLayoutEffect(() => {
    // Keep native touch inertia; enable wheel smoothing in smaller desktop windows too.
    if (phoneViewport || reducedMotion) return;

    const l = new Lenis({
      lerp: 0.1,
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      infinite: false,
      syncTouch: false,
    });

    lenisRef.current = l;

    let rafId: number;
    function raf(time: number) {
      l.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    // Lenis already observes viewport/content size; avoid a second synchronous resize pass.
    return () => {
      l.destroy();
      cancelAnimationFrame(rafId);
      if (lenisRef.current === l) lenisRef.current = null;
    };
  }, [phoneViewport, reducedMotion]);

  useEffect(() => {
    const handleScroll = () => {
      // Background appears when scrolled a bit (100px) on desktop to feel immediate but clean
      // On mobile, keep the early activation (50px)
      const threshold = window.innerWidth >= 1024 ? 100 : 50;
      setScrolled(window.scrollY > threshold);

    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    // Initial check
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useMobileOverlayLock(phoneViewport && (isMenuOpen || isPriceListOpen || isPortfolioOpen || isAdminPanelOpen || isLoading));
  useEffect(() => {
    if (phoneViewport) { lenisRef.current?.stop(); return; }
    if (isMenuOpen || isPriceListOpen || isPortfolioOpen || isAdminPanelOpen || isLoading) {
      document.body.style.overflow = 'hidden';
      lenisRef.current?.stop();
    } else {
      document.body.style.overflow = 'unset';
      lenisRef.current?.start();
    }
  }, [isMenuOpen, isPriceListOpen, isPortfolioOpen, isAdminPanelOpen, isLoading, phoneViewport, reducedMotion]);

  useEffect(() => { if (!phoneViewport) setIsMenuOpen(false); }, [phoneViewport]);

  const closeMenu = useCallback(() => setIsMenuOpen(false), []);
  const mobileLanguageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (mobileLanguageTimer.current) clearTimeout(mobileLanguageTimer.current); }, []);
  const changeMobileLanguage = () => {
    const next = lang === 'EN' ? 'RU' : 'EN';
    closeMenu();
    if (mobileLanguageTimer.current) clearTimeout(mobileLanguageTimer.current);
    // Let the drawer leave before translating the page it was covering.
    mobileLanguageTimer.current = setTimeout(() => { mobileLanguageTimer.current = null; setLang(next); }, reducedMotion ? 0 : UI_MOTION.accordion * 1000);
  };

  const smoothScrollToElement = useMobileSectionScroll();

  const anchorCancel = useRef<(() => void) | null>(null);
  useEffect(() => {
    const cancel = () => { anchorCancel.current?.(); anchorCancel.current = null; };
    const key = (event: KeyboardEvent) => { if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key) && !(event.target as HTMLElement).closest('input, textarea, select')) cancel(); };
    window.addEventListener('wheel', cancel, { passive: true });
    window.addEventListener('touchstart', cancel, { passive: true });
    window.addEventListener('keydown', key);
    return () => { cancel(); window.removeEventListener('wheel', cancel); window.removeEventListener('touchstart', cancel); window.removeEventListener('keydown', key); };
  }, []);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    
    const element = document.getElementById(id);
    
    // Close menu first
    closeMenu();
    
    if (element) {
      // Small delay to allow menu to start closing and lenis to re-enable
      setTimeout(() => {
        if (lenisRef.current) {
          lenisRef.current.start();
          scrollToDesktopSection(element, () => {});
        } else {
          smoothScrollToElement(element, id === 'home' ? 0 : -80);
        }
      }, isMenuOpen ? 100 : 0);
    }
  };

  const scrollToDesktopSection = (element: HTMLElement, onComplete: () => void) => {
    anchorCancel.current?.();
    const complete = () => { anchorCancel.current = null; onComplete(); };
    const start = window.scrollY;
    const target = Math.max(0, Math.min(
      element.id === 'home' ? 0 : start + element.getBoundingClientRect().top - 80,
      document.documentElement.scrollHeight - window.innerHeight,
    ));
    const distance = target - start;
    const duration = anchorDuration(distance);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Zero velocity and acceleration at both ends avoids a sudden launch or stop.
    const easing = ANCHOR_EASE;
    const lenis = lenisRef.current;

    if (lenis) {
      lenis.scrollTo(target, { duration, easing, immediate: reduceMotion, onComplete: complete });
      const cancel = () => lenis.scrollTo(window.scrollY, { immediate: true });
      if (!reduceMotion) anchorCancel.current = cancel;
      return cancel;
    }

    // Tablets and resized windows may not have Lenis initialized.
    let frame = 0;
    const startedAt = performance.now();
    const step = (now: number) => {
      const progress = reduceMotion ? 1 : Math.min((now - startedAt) / (duration * 1000), 1);
      window.scrollTo(0, start + distance * easing(progress));
      if (progress < 1) frame = requestAnimationFrame(step);
      else complete();
    };
    frame = requestAnimationFrame(step);
    const cancel = () => cancelAnimationFrame(frame);
    anchorCancel.current = cancel;
    return cancel;
  };

  const pageMotion = useAnimationControls();
  useEffect(() => {
    let cancelled = false;
    const change = async () => {
      if (reducedMotion || displayedLanguage.current === lang) {
        if (reducedMotion) { displayedLanguage.current = lang; setPageLanguage(lang); }
        await pageMotion.start({ opacity: 1, transition: { duration: reducedMotion ? 0 : UI_MOTION.language, ease: UI_EASE } });
        return;
      }
      // Change the copy only when the old translation is no longer visible.
      await pageMotion.start({ opacity: 0, transition: { duration: UI_MOTION.language, ease: UI_EASE_IN_OUT } });
      if (cancelled) return;
      displayedLanguage.current = lang;
      setPageLanguage(lang);
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      if (!cancelled) await pageMotion.start({ opacity: 1, transition: { duration: UI_MOTION.language, ease: UI_EASE } });
    };
    void change();
    return () => { cancelled = true; pageMotion.stop(); };
  }, [lang, reducedMotion, pageMotion]);

  const fadeIn = {
    initial: { opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-20px" },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    transition: { duration: reducedMotion ? 0 : UI_MOTION.reveal, ease: UI_EASE } as any
  };

  return (
    <ErrorBoundary lang={lang}>
      <div data-app-wrapper inert={isPortfolioOpen} className="min-h-screen bg-black text-white selection:bg-white selection:text-black md:cursor-none overflow-x-clip">
      <AnimatePresence>
        {isLoading && <Preloader onComplete={handlePreloaderComplete} isReady={isStartupReady} timedOut={startupTimedOut} branding={t.branding} />}
      </AnimatePresence>
      
      <CustomCursor />
      <PageScrollbar enabled={!phoneViewport && !isLoading && !isMenuOpen && !isPriceListOpen && !isPortfolioOpen && !isAdminPanelOpen}
        onScrollTo={top => { if (lenisRef.current) lenisRef.current.scrollTo(top, { immediate: true }); else window.scrollTo(0, top); }} />
      
      <PortfolioPage open={isPortfolioOpen} projects={projects} selectedKey={selectedProjectKey}
        onSelect={openPortfolio} onClose={closePortfolio} onBackToCatalog={backToCatalog} lang={lang} setLang={setLang}
        entrance={portfolioEntrance} onEntranceComplete={() => setPortfolioEntrance([])}
        loading={!canEditPortfolio && !portfolioError} />
      <PriceListModal 
        isOpen={isPriceListOpen} 
        onClose={closePriceList}
        lang={lang} 
        setLang={setLang}
        contactHref={emailLinkProps(activeContent.contact.email, !phoneViewport).href}
        scrollToExtras={priceListScrollToExtras}
      />

      {/* Shop Modals - Hidden for now
      <ShopProductModal 
        isOpen={isShopModalOpen}
        onClose={() => setIsShopModalOpen(false)}
        product={selectedShopProduct}
        buyNowText={t.shop.buyNow}
      />

      <FullShopModal 
        isOpen={isFullShopModalOpen}
        onClose={() => setIsFullShopModalOpen(false)}
        shop={{ ...t.shop, items: shopProducts }}
        onProductClick={(product) => {
          setSelectedShopProduct(product);
          setIsShopModalOpen(true);
        }}
      />
      */}

      {isAdminPanelOpen && <AdminPanel
        onClose={() => setIsAdminPanelOpen(false)}
        projects={projects}
        user={user}
        isAdmin={!!isAdmin}
        canEdit={canEditPortfolio}
        hasError={portfolioError}
        onUpdateProjects={saveProjects}
      />}

      <DesktopNavigation
        ready={!isLoading}
        labels={activeContent.nav}
        alternateLabels={initialContent[lang === 'EN' ? 'RU' : 'EN'].nav}
        lang={lang}
        logoUrl={logoUrl}
        scrolled={scrolled}
        onLanguageChange={() => setLang(lang === 'EN' ? 'RU' : 'EN')}
        onNavigate={scrollToDesktopSection}
      />
      <MobileNavigation
        logoUrl={logoUrl}
        lang={lang}
        ready={!isLoading}
        contactLabel={activeContent.nav.contact}
        alternateContactLabel={initialContent[lang === 'EN' ? 'RU' : 'EN'].nav.contact}
        isOpen={isMenuOpen}
        onToggle={() => setIsMenuOpen(!isMenuOpen)}
        onNavigate={scrollToSection}
      />

      <MobileMenu logoUrl={logoUrl} open={isMenuOpen} content={activeContent} alternateContent={initialContent[lang === 'EN' ? 'RU' : 'EN']} lang={lang} onClose={closeMenu} onNavigate={scrollToSection}
        onLanguageChange={changeMobileLanguage} />

      <motion.main
        id="site-main"
        inert={isMenuOpen || isPriceListOpen || isAdminPanelOpen}
        className="pt-16 px-6 md:px-12 relative z-10"
      >
          <motion.div initial={false} animate={pageMotion} data-page-language={pageLanguage}>
            {/* Hero Section */}
            <HeroSection content={t.hero} language={pageLanguage} phone={phoneViewport}
              ready={!isLoading} dataReady={isDataReady}
              paused={isLoading || isMenuOpen || isPriceListOpen || isPortfolioOpen}
              onBackgroundReady={onHeroReady}
              onPortfolio={() => { const target = document.getElementById('work'); if (target) { if (phoneViewport) smoothScrollToElement(target, -80); else scrollToDesktopSection(target, () => {}); } }}
              onContact={event => scrollToSection(event, 'contact')} />

            {/* About Section */}
            <section id="about" className="about-rounded-section site-section grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 relative">
              <div className="lg:col-span-4">
                <motion.div 
                  initial={false}
                  className="space-y-8"
                >
                  <motion.h2 {...fadeIn} className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted mb-8">
                    {t.about.title}
                  </motion.h2>
                  
                  {/* About Avatar */}
                  <div className="flex flex-col gap-8">
                      <AvatarCoin portrait={phoneViewport ? mobileImage(t.about.photo) : t.about.photo} surprise={ASSETS.ABOUT.AVATAR_EASTER_EGG} language={pageLanguage} />

                     {/* Quote under Avatar */}
                    {t.about.quote && <AboutQuote text={t.about.quote} />}
                  </div>
                </motion.div>
              </div>

              <div className="lg:col-span-8">
                <motion.div
                  initial={false}
                >
                  <div className="mb-10 lg:mb-16">
                    <h3 className="section-title">
                      <HeadingText text={t.about.intro} wrap reveal />
                    </h3>
                    <motion.p {...fadeIn} className="section-description about-description">
                      {fixDanglingPrepositions(t.about.text)}
                    </motion.p>
                  </div>
   
                  {/* Stats Grid */}
                  <div ref={statsRef} className="grid grid-cols-2 lg:grid-cols-4 border-y border-white/10 mb-12 lg:mb-16">
                    {t.about.stats.map((stat, i) => (
                      <div 
                        key={i}
                        className={`py-8 flex flex-col items-center justify-center text-center border-r border-white/10 even:border-r-0 lg:even:border-r lg:last:border-r-0 ${i < 2 ? 'border-b border-white/10 lg:border-b-0' : ''}`}
                      >
                        <span className="about-stat-value text-4xl lg:text-6xl font-bold tracking-tightest mb-2"><RollingStat value={stat.value} index={i} active={statsVisible} /></span>
                        <span className="about-stat-label text-[10px] uppercase tracking-[0.2em] font-bold text-muted">{stat.label}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-10">
                    <div>
                      <h3 className="text-xs uppercase tracking-[0.2em] text-muted mb-6 flex items-center gap-4">
                        <span className="w-8 h-px bg-white/20" />
                        {t.about.stackTitle}
                      </h3>
                      <div className="flex flex-wrap gap-3">
                        {t.about.stack.map((item, i) => (
                          <span key={i} className="inline-flex items-center justify-center px-4 py-2 border border-white/20 rounded-full text-[10px] font-semibold tracking-widest uppercase hover:bg-white hover:text-black transition-all duration-500 leading-none">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-xs uppercase tracking-[0.2em] text-muted mb-6 flex items-center gap-4">
                        <span className="w-8 h-px bg-white/20" />
                        {t.about.toolsTitle}
                      </h3>
                      <div className="flex flex-wrap gap-3">
                        {t.about.tools.map((tool, i) => (
                          <span key={i} className="inline-flex items-center justify-center px-4 py-2 border border-white/20 rounded-full text-[10px] font-semibold tracking-widest uppercase hover:bg-white hover:text-black transition-all duration-500 leading-none">
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </section>

            <ProjectsSection projects={featuredProjects} lang={pageLanguage} title={t.work.title} ready={!isLoading} onOpenAll={PORTFOLIO_CATALOG_ENABLED ? browsePortfolio : undefined} onOpenProject={openPortfolio} />

            {/* Clients Marquee Section (Work with) - Hidden per request */}
            {/* 
            {t.clients.logos.length > 0 && (
              <section className="mb-24 md:mb-32 py-12 md:py-16 relative overflow-hidden border-y border-white/5 bg-white/[0.01] -mx-6 md:-mx-12">
                <div className="flex w-max">
                  <motion.div 
                    animate={{ x: ["0%", "-50%"] }}
                    transition={{ 
                      duration: 25, 
                      repeat: Infinity, 
                      ease: "linear",
                    }}
                    className="flex items-center will-change-transform"
                  >
                    {[...t.clients.logos, ...t.clients.logos].map((logo, i) => (
                      <div 
                        key={i} 
                        className="h-8 md:h-10 w-auto flex-shrink-0 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-500 mx-12 md:mx-16"
                      >
                        <img 
                          src={logo} 
                          alt={`Client ${i}`} 
                          className="h-full w-auto object-contain pointer-events-none"
                          referrerPolicy="no-referrer"
                          loading="eager"
                        />
                      </div>
                    ))}
                  </motion.div>
                </div>
              </section>
            )}
            */}
 
 
 
            {/* Experience Section (Roadmap) */}
            <section id="experience" className="site-section relative">
              <motion.div 
                initial={false}
                className="w-full"
              >
                <div className="experience-section-heading mb-8">
                  <motion.h2 {...fadeIn} className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted">
                    {t.roadmap.title}
                  </motion.h2>
                </div>

                {/* ========== МОБИЛЬНАЯ ВЕРСИЯ (< 1024px) ========== */}
                <MobileExperience items={t.roadmap.items} label={t.roadmap.title} />
                
                {/* ========== ДЕСКТОПНАЯ ВЕРСИЯ (>= 1024px) ========== */}
                <DesktopExperience 
                  items={t.roadmap.items}
                  hoveredRoadmapIndex={hoveredRoadmapIndex}
                  setHoveredRoadmapIndex={setHoveredRoadmapIndex}
                  setHoveredRoadmapImage={setHoveredRoadmapImage}
                />
              </motion.div>

              <ExperienceImagePreview image={hoveredRoadmapImage} items={t.roadmap.items}
                active={!phoneViewport && hasMouseMoved} x={springX} y={springY} />
            </section>
 
            {/* Pricing Section */}
            {t.pricing && (
              <section id="pricing" className="pricing-rounded-section site-section relative flex flex-col items-center">
                {/* Background Image for Pricing Section */}
                <div className="pricing-background-media absolute inset-0 z-0 pointer-events-none">
                   <motion.img 
                      initial={{ scale: reducedMotion ? 1 : 1.05, opacity: reducedMotion ? 1 : 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: reducedMotion ? 0 : UI_MOTION.reveal, ease: UI_EASE }}
                      src={(phoneViewport ? mobileImage(ASSETS.PRICING.HEADER) : ASSETS.PRICING.HEADER) || '/assets/pricing/alternatives/typography-poster.jpg'}
                      loading={phoneViewport ? 'lazy' : 'eager'}
                      decoding="async" 
                      alt="" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                </div>

                <motion.div 
                  initial={false}
                  className="w-full flex flex-col items-center relative z-10"
                >
                  <SectionHeading label={t.pricing.title} title={<HeadingText text={pageLanguage === 'RU' ? 'Прайс-лист' : 'Price List'} />}>
                    {pageLanguage === 'RU' ? 'Откройте папку, чтобы посмотреть услуги, цены и условия работы.' : 'Services, packages, and how we work together. Open the folder to find the right fit for your project.'}
                  </SectionHeading>

                  <div className="w-full flex justify-center relative">
                    {/* Background Glow */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl h-full bg-white/[0.03] blur-[100px] rounded-full pointer-events-none" />
                    
                    <div className="relative z-10 w-full max-w-xl px-4 flex justify-center">
                      <FolderPriceTrigger 
                        modalOpen={isPriceListOpen}
                        lang={pageLanguage as Language} 
                        onClick={() => { setPriceListScrollToExtras(false); openPriceList(); }} 
                      />
                    </div>
                  </div>
                </motion.div>
              </section>
            )}

            {/* Reviews Section */}
            <section id="testimonials" className="site-section relative flex flex-col items-center">
              <motion.div 
                initial={false}
                className="w-full flex flex-col items-center"
              >
                <SectionHeading label={t.testimonials.title} title={<HeadingText text={t.testimonials.intro} lines={pageLanguage === 'RU' ? ['Что говорят мои клиенты', 'о нашей работе'] : ['What my clients', 'say about our work.']} italicWords={pageLanguage === 'RU' ? ['мои'] : []} />}>
                  {pageLanguage === 'RU' ? 'О результате и работе над проектом.' : 'Lasting partnerships start with quality and trust.'}
                </SectionHeading>
                <div className="w-full flex justify-center px-1 md:px-4">
                  <div className="w-full max-w-4xl flex justify-center">
                    <TestimonialStack testimonials={t.testimonials.items} lang={pageLanguage} />
                  </div>
                </div>
              </motion.div>
            </section>

        {/* Shop Section - Hidden for now
        <ShopSection 
          shop={{ ...t.shop, items: shopProducts }} 
          fadeIn={fadeIn} 
          onProductClick={(product) => {
            setSelectedShopProduct(product);
            setIsShopModalOpen(true);
          }} 
          onViewAllClick={() => setIsFullShopModalOpen(true)}
        />
        */}

        {/* FAQ Section */}
        <section id="faq" className="site-section grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-12 relative">
          <div className="md:col-span-4">
            <motion.h2 {...fadeIn} className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted mb-2 md:mb-8">
              {t.faq.title}
            </motion.h2>
          </div>
          <div className="md:col-span-8">
            <div className="flex flex-col border-y border-white/10 divide-y divide-white/10">
              {t.faq.items.map((item, i) => (
                <FAQItem 
                  key={i} 
                  item={item} 
                  index={i} 
                  fadeIn={fadeIn} 
                  onPriceListClick={(scrollToExtras) => {
                    setPriceListScrollToExtras(!!scrollToExtras);
                    openPriceList();
                  }}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="contact-section">
          <ContactBento contact={t.contact} language={pageLanguage} phone={phoneViewport} fadeIn={fadeIn} icons={t.branding?.socialIcons} />

          <motion.div {...fadeIn} className="site-footer flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4 text-[10px] uppercase tracking-widest text-muted py-6 border-t border-white/10 text-left">
            <div className="flex items-center justify-start gap-4">
              <span>{t.footer.rights}</span>
            </div>
            <span className="hidden sm:block text-muted/80">by Michael Marsel`</span>
          </motion.div>
        </section>

          </motion.div>
      </motion.main>
    </div>
    </ErrorBoundary>
  );
}
