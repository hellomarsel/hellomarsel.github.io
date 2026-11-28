import { motion } from 'motion/react';
import { memo, useState } from 'react';

import { logoLink as defaultLogoLink } from '../../data/site-content';

// Logo Component
const LogoContent = memo(({ url }: { url: string }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) return <span className="text-sm font-bold tracking-tightest">LOGO</span>;

  return (
    <img 
      src={url} 
      alt="Logo" 
      className="h-full w-auto object-contain"
      onError={() => setHasError(true)}
      referrerPolicy="no-referrer"
      decoding="async"
    />
  );
});

LogoContent.displayName = 'LogoContent';

export const Logo = memo(({ url }: { url?: string }) => {
  if (!url) return <span className="text-sm font-bold tracking-tightest">LOGO</span>;

  return (
    <motion.a 
      href={defaultLogoLink}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ opacity: 0.7 }}
      className="h-8 md:h-9 flex items-center cursor-pointer"
    >
      <LogoContent key={url} url={url} />
    </motion.a>
  );
});

Logo.displayName = 'Logo';
