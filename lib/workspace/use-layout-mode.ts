'use client';

import { useSyncExternalStore } from 'react';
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

function subscribe(callback: () => void) {
  window.addEventListener('resize', callback);

  return () => {
    window.removeEventListener('resize', callback);
  };
}

function getSnapshot() {
  return getLayoutMode(window.innerWidth);
}

function getServerSnapshot() {
  return getLayoutMode(TABLET_MIN_WIDTH - 1);
}

export function useLayoutMode() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
