import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { localizedPath, normalizeLocale, stripLocalePrefix } from '@/lib/i18n/locale';

export const useActiveSection = () => {
  const [activeSection, setActiveSection] = useState('Home');
  const { locale } = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      const sections = document.querySelectorAll('section[id]');
      const scrollPosition = window.scrollY;
      const windowHeight = window.innerHeight;
      const path = stripLocalePrefix(window.location.pathname);
      const homePath = localizedPath(normalizeLocale(locale), '/');
      const skipHomeHashSync =
        path.startsWith('/projects/') || path.startsWith('/journal/');

      if (scrollPosition < windowHeight * 0.5 && !skipHomeHashSync) {
        setActiveSection('Home');
        history.replaceState(null, '', homePath);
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
          history.replaceState(null, '', `#${sectionId}`);
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [locale]);

  return activeSection;
};