import {
  closePanel,
  getDefaultWorkspaceSnapshot,
  reorderOpenPanels,
  sanitizeSnapshot,
  togglePanel,
} from '@/lib/workspace/state';

describe('workspace state helpers', () => {
  it('keeps closed panels anchored while reordering open panels', () => {
    const snapshot = {
      panelOrder: ['map', 'music', 'chat'],
      closedPanelIds: ['music'],
      activePanelId: 'map',
    };

    expect(reorderOpenPanels(snapshot, 'map', 'chat').panelOrder).toEqual([
      'chat',
      'music',
      'map',
    ]);
  });

  it('falls back to the next open panel when the active one closes', () => {
    const snapshot = getDefaultWorkspaceSnapshot();

    expect(closePanel(snapshot, 'map').activePanelId).toBe('music');
  });

  it('falls back to the next open panel when closing an active middle panel', () => {
    const snapshot = {
      panelOrder: ['map', 'music', 'chat'],
      closedPanelIds: [],
      activePanelId: 'music',
    };

    expect(closePanel(snapshot, 'music').activePanelId).toBe('chat');
  });

  it('falls back to the previous open panel when closing an active rightmost panel', () => {
    const snapshot = {
      panelOrder: ['map', 'music', 'chat'],
      closedPanelIds: [],
      activePanelId: 'chat',
    };

    expect(closePanel(snapshot, 'chat').activePanelId).toBe('music');
  });

  it('clears the active panel when closing the last remaining open panel', () => {
    const snapshot = {
      panelOrder: ['map', 'music', 'chat'],
      closedPanelIds: ['music', 'chat'],
      activePanelId: 'map',
    };

    expect(closePanel(snapshot, 'map').activePanelId).toBeNull();
  });

  it('restores a reopened panel to its original order slot', () => {
    const closed = togglePanel(getDefaultWorkspaceSnapshot(), 'music');

    expect(togglePanel(closed, 'music').panelOrder).toEqual([
      'map',
      'music',
      'chat',
    ]);
  });

  it('sanitizes invalid persisted snapshots', () => {
    expect(
      sanitizeSnapshot({
        panelOrder: ['chat', 'ghost', 'map'] as never,
        closedPanelIds: ['chat', 'ghost'] as never,
        activePanelId: 'ghost' as never,
      }),
    ).toEqual({
      panelOrder: ['chat', 'map', 'music'],
      closedPanelIds: ['chat'],
      activePanelId: 'map',
    });
  });
});
