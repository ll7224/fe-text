import { act, renderHook, waitFor } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { useWorkspaceState } from '@/lib/workspace/use-workspace-state';
import { WORKSPACE_STORAGE_KEY } from '@/lib/workspace/constants';

function WorkspaceHarness() {
  const { hydrated, snapshot } = useWorkspaceState();

  return (
    <div data-hydrated={hydrated} data-order={snapshot.panelOrder.join(',')} />
  );
}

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

  it('uses the persisted snapshot after server rendering and does not overwrite it on mount', async () => {
    const originalWindow = globalThis.window;
    const originalDocument = globalThis.document;

    window.localStorage.setItem(
      WORKSPACE_STORAGE_KEY,
      JSON.stringify({
        panelOrder: ['chat', 'map', 'music'],
        closedPanelIds: ['music'],
        activePanelId: 'chat',
      }),
    );

    const setItemSpy = vi.spyOn(window.localStorage, 'setItem');

    try {
      // Simulate the server render where `window` is unavailable.
      // @ts-expect-error Intentional SSR simulation.
      delete globalThis.window;
      // @ts-expect-error Intentional SSR simulation.
      delete globalThis.document;

      const serverMarkup = renderToString(<WorkspaceHarness />);

      expect(serverMarkup).toContain('data-order="map,music,chat"');

      globalThis.window = originalWindow;
      globalThis.document = originalDocument;

      const container = document.createElement('div');
      container.innerHTML = serverMarkup;
      document.body.appendChild(container);

      hydrateRoot(container, <WorkspaceHarness />);

      await waitFor(() => {
        expect(container.firstElementChild?.getAttribute('data-order')).toBe(
          'chat,map,music',
        );
      });

      expect(setItemSpy).not.toHaveBeenCalledWith(
        WORKSPACE_STORAGE_KEY,
        JSON.stringify({
          panelOrder: ['map', 'music', 'chat'],
          closedPanelIds: [],
          activePanelId: 'map',
        }),
      );
    } finally {
      setItemSpy.mockRestore();
      globalThis.window = originalWindow;
      globalThis.document = originalDocument;
      document.body.innerHTML = '';
    }
  });
});
