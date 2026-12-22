'use client';

import { useActiveSection } from '@/hooks/useActiveSection';

/** Keeps the URL hash in sync with the visible home section (side effect only). */
export default function ActiveSectionSync() {
  useActiveSection();
  return null;
}
