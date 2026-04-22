import { render, screen } from '@testing-library/react';
import {
  DesktopPanelLayout,
  handleDesktopDragEnd,
} from '@/components/workspace/desktop-panel-layout';
import { panelRegistry } from '@/lib/workspace/panel-registry';

describe('DesktopPanelLayout', () => {
  it('maps drag end events to reorder calls', () => {
    const onReorderPanels = vi.fn();

    handleDesktopDragEnd(
      {
        active: { id: 'chat' },
        over: { id: 'map' },
      } as never,
      onReorderPanels,
    );

    expect(onReorderPanels).toHaveBeenCalledWith('chat', 'map');
  });

  it('renders open panels in the provided order', () => {
    render(
      <DesktopPanelLayout
        panels={panelRegistry.filter((panel) => panel.id !== 'music')}
        onClosePanel={vi.fn()}
        onReorderPanels={vi.fn()}
      />,
    );

    expect(
      screen.getAllByRole('article').map((panel) => panel.textContent),
    ).toEqual([
      expect.stringContaining('Map'),
      expect.stringContaining('Chat'),
    ]);
  });
});
