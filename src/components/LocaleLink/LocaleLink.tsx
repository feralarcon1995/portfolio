'use client';

import { forwardRef, type ComponentProps, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/i18n/client';
import { localizePath } from '@/lib/i18n/locale';
import { runTransition, shouldIntercept } from '@/lib/motion/page-transition';

type LocaleLinkProps = Omit<ComponentProps<typeof Link>, 'href'> & { href: string };

/**
 * `next/link` that prefixes in-app hrefs with the current locale (`/es/...`; `en` stays
 * unprefixed). Hash-only and external hrefs pass through unchanged. Plain left-clicks to another
 * in-app page play the page-transition overlay first (skipped for modifier clicks, new tabs,
 * same-page hashes and reduced motion).
 */
const LocaleLink = forwardRef<HTMLAnchorElement, LocaleLinkProps>(function LocaleLink(
  { href, onClick, ...props },
  ref,
) {
  const locale = useLocale();
  const router = useRouter();
  const localized = localizePath(href, locale);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (!shouldIntercept(event, localized, { target: props.target, download: props.download })) return;
    event.preventDefault();
    const hash = new URL(localized, window.location.href).hash;
    const go = () => {
      const options = { scroll: props.scroll };
      if (props.replace) router.replace(localized, options);
      else router.push(localized, options);
    };
    if (!runTransition(go, { hash })) go();
  };

  return <Link ref={ref} href={localized} onClick={handleClick} {...props} />;
});

export default LocaleLink;
