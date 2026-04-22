import { fireEvent, render, screen } from '@testing-library/react';
import { MobilePanelLayout } from '@/components/workspace/mobile-panel-layout';
import { panelRegistry } from '@/lib/workspace/panel-registry';

describe('MobilePanelLayout', () => {
  it('activates the next open panel on a left swipe', () => {
    const onActivatePanel = vi.fn();

    render(
      <MobilePanelLayout
        panels={panelRegistry}
        activePanelId="map"
        onActivatePanel={onActivatePanel}
        onClosePanel={vi.fn()}
      />,
    );

    const surface = screen.getByTestId('mobile-panel-layout');

    fireEvent.touchStart(surface, {
      touches: [{ clientX: 240 }],
    });
    fireEvent.touchEnd(surface, {
      changedTouches: [{ clientX: 40 }],
    });

    expect(onActivatePanel).toHaveBeenCalledWith('music');
  });
});
