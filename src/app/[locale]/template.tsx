'use client';

import { type ReactNode, useEffect } from 'react';
import { notifyRouteReady } from '@/lib/motion/page-transition';

/** Re-mounts on every navigation: tells the page-transition overlay the new route is ready to be uncovered. */
export default function Template({ children }: { children: ReactNode }) {
  useEffect(() => {
    notifyRouteReady();
  }, []);

  return <>{children}</>;
}
