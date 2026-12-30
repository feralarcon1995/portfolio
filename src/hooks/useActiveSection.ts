'use client'

import { useState, useEffect } from 'react';
import { useLocale } from '@/i18n/client';
import { localizedPath, stripLocalePrefix } from '@/lib/i18n/locale';

const URL_SYNC_DELAY_MS = 200;

export const useActiveSection = () => {
  const [activeSection, setActiveSection] = useState('Home');
  const locale = useLocale();

  useEffect(() => {
    let syncTimer: number | undefined;

    const syncUrl = (url: string) => {
      window.clearTimeout(syncTimer);
      const scheduledPath = window.location.pathname;
      syncTimer = window.setTimeout(() => {
        const { pathname, search, hash } = window.location;
        if (pathname !== scheduledPath) return;
        const current = `${pathname}${search}${hash}`;
        const target = url.startsWith('#') ? `${pathname}${search}${url}` : url;
        if (target !== current) history.replaceState(null, '', target);
      }, URL_SYNC_DELAY_MS);
    };

    const handleScroll = () => {
      const sections = document.querySelectorAll('section[id]');
      const scrollPosition = window.scrollY;
      const windowHeight = window.innerHeight;
      const path = stripLocalePrefix(window.location.pathname);
      const homePath = localizedPath(locale, '/');
      const skipHomeHashSync =
        path.startsWith('/projects/') || path.startsWith('/journal/');

      if (scrollPosition < windowHeight * 0.5 && !skipHomeHashSync) {
        setActiveSection('Home');
        syncUrl(homePath);
        return;
      }

      sections.forEach((section) => {
        const sectionElement = section as HTMLElement;
        const sectionTop = sectionElement.offsetTop;
        const sectionHeight = sectionElement.clientHeight;
        const sectionId = sectionElement.getAttribute('id') || '';

        if (
          scrollPosition >= sectionTop - 100 &&
          scrollPosition < sectionTop + sectionHeight - 100 &&
          !skipHomeHashSync
        ) {
          setActiveSection(sectionId.charAt(0).toUpperCase() + sectionId.slice(1));
          syncUrl(`#${sectionId}`);
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => {
      window.clearTimeout(syncTimer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [locale]);

  return activeSection;
};
