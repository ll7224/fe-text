import { WORKSPACE_STORAGE_KEY } from '@/lib/workspace/constants';
import {
  loadWorkspaceSnapshot,
  saveWorkspaceSnapshot,
} from '@/lib/workspace/persistence';
import { getDefaultWorkspaceSnapshot } from '@/lib/workspace/state';

describe('workspace persistence', () => {
  it('falls back to defaults when storage contains invalid JSON', () => {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, '{not-json');

    expect(loadWorkspaceSnapshot()).toEqual(getDefaultWorkspaceSnapshot());
  });

  it('sanitizes valid but dirty JSON when loading', () => {
    window.localStorage.setItem(
      WORKSPACE_STORAGE_KEY,
      JSON.stringify({
        panelOrder: ['chat', 'ghost', 'map'],
        closedPanelIds: ['ghost', 'music'],
        activePanelId: 'ghost',
      }),
    );

    expect(loadWorkspaceSnapshot()).toEqual({
      panelOrder: ['chat', 'map', 'music'],
      closedPanelIds: ['music'],
      activePanelId: 'chat',
    });
  });

  it('does not throw when saving fails', () => {
    const originalSetItem = window.localStorage.setItem.bind(
      window.localStorage,
    );

    window.localStorage.setItem = vi.fn(() => {
      throw new Error('quota exceeded');
    });

    expect(() => saveWorkspaceSnapshot(getDefaultWorkspaceSnapshot())).not.toThrow();

    window.localStorage.setItem = originalSetItem;
  });
});
