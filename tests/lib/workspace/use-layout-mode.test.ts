import { act, renderHook } from '@testing-library/react';
import { getLayoutMode, useLayoutMode } from '@/lib/workspace/use-layout-mode';

describe('getLayoutMode', () => {
  it.each([
    [1024, 'desktop'],
    [1023, 'tablet'],
    [768, 'tablet'],
    [767, 'mobile'],
  ])('maps %ipx to %s mode', (width, expectedMode) => {
    expect(getLayoutMode(width)).toBe(expectedMode);
  });
});

describe('useLayoutMode', () => {
  it('tracks viewport resize changes', () => {
    const originalWidth = window.innerWidth;

    try {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        value: 1280,
        writable: true,
      });

      const { result } = renderHook(() => useLayoutMode());

      expect(result.current).toBe('desktop');

      act(() => {
        window.innerWidth = 430;
        window.dispatchEvent(new Event('resize'));
      });

      expect(result.current).toBe('mobile');
    } finally {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        value: originalWidth,
        writable: true,
      });
    }
  });
});
