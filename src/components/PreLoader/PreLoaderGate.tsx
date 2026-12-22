'use client';

import { useState } from 'react';
import PreLoader from './index';

// Module state survives client-side navigations (e.g. switching language remounts the
// locale layout) so the preloader only plays once per full page load.
let preloaderDone = false;

export default function PreLoaderGate() {
  const [show, setShow] = useState<boolean>(() => !preloaderDone);

  if (!show) return null;
  return (
    <PreLoader
      onLoadingComplete={() => {
        preloaderDone = true;
        setShow(false);
      }}
    />
  );
}
