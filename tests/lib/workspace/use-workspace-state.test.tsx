import { act, renderHook, waitFor } from '@testing-library/react';
import { WORKSPACE_STORAGE_KEY } from '@/lib/workspace/constants';
import { useWorkspaceState } from '@/lib/workspace/use-workspace-state';

describe('useWorkspaceState', () => {
  it('hydrates from local storage and persists toggle changes', async () => {
    window.localStorage.setItem(
      WORKSPACE_STORAGE_KEY,
      JSON.stringify({
        panelOrder: ['chat', 'map', 'music'],
        closedPanelIds: ['music'],
        activePanelId: 'chat',
      }),
    );

    const { result } = renderHook(() => useWorkspaceState());

    await waitFor(() => expect(result.current.hydrated).toBe(true));

    expect(result.current.snapshot.panelOrder).toEqual([
      'chat',
      'map',
      'music',
    ]);
    expect(result.current.openPanelIds).toEqual(['chat', 'map']);

    act(() => {
      result.current.togglePanel('music');
    });

    expect(
      JSON.parse(window.localStorage.getItem(WORKSPACE_STORAGE_KEY) ?? '{}'),
    ).toMatchObject({
      closedPanelIds: [],
      activePanelId: 'music',
    });
  });
});
