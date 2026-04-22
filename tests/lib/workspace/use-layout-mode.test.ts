import { getLayoutMode } from '@/lib/workspace/use-layout-mode';

describe('getLayoutMode', () => {
  it.each([
    [1280, 'desktop'],
    [900, 'tablet'],
    [430, 'mobile'],
  ])('maps %ipx to %s mode', (width, expectedMode) => {
    expect(getLayoutMode(width)).toBe(expectedMode);
  });
});
