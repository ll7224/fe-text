'use client';

import { useEffect, useState } from 'react';
import {
  DESKTOP_MIN_WIDTH,
  TABLET_MIN_WIDTH,
} from '@/lib/workspace/constants';
import type { LayoutMode } from '@/lib/workspace/types';

export function getLayoutMode(width: number): LayoutMode {
  if (width >= DESKTOP_MIN_WIDTH) {
    return 'desktop';
  }

  if (width >= TABLET_MIN_WIDTH) {
    return 'tablet';
  }

  return 'mobile';
}

export function useLayoutMode() {
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('desktop');

  useEffect(() => {
    const syncLayoutMode = () => {
      setLayoutMode(getLayoutMode(window.innerWidth));
    };

    syncLayoutMode();
    window.addEventListener('resize', syncLayoutMode);

    return () => {
      window.removeEventListener('resize', syncLayoutMode);
    };
  }, []);

  return layoutMode;
}
