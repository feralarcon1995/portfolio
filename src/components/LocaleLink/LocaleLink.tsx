'use client';

import { forwardRef, type ComponentProps } from 'react';
import Link from 'next/link';
import { useLocale } from '@/i18n/client';
import { localizePath } from '@/lib/i18n/locale';

type LocaleLinkProps = Omit<ComponentProps<typeof Link>, 'href'> & { href: string };

/**
 * `next/link` that prefixes in-app hrefs with the current locale (`/es/...`; `en` stays
 * unprefixed). Hash-only and external hrefs pass through unchanged.
 */
const LocaleLink = forwardRef<HTMLAnchorElement, LocaleLinkProps>(function LocaleLink(
  { href, ...props },
  ref,
) {
  const locale = useLocale();
  return <Link ref={ref} href={localizePath(href, locale)} {...props} />;
});

export default LocaleLink;
