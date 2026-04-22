import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { PanelCard } from '@/components/workspace/panel-card';
import { SidebarNav } from '@/components/workspace/sidebar-nav';

describe('SidebarNav', () => {
  it('renders closed panels as muted buttons and toggles by click', async () => {
    const user = userEvent.setup();
    const onTogglePanel = vi.fn();

    render(
      <SidebarNav
        panelOrder={['map', 'music', 'chat']}
        closedPanelIds={['chat']}
        activePanelId="map"
        onTogglePanel={onTogglePanel}
        onActivatePanel={vi.fn()}
      />,
    );

    const chatButton = screen.getByRole('button', {
      name: /toggle chat panel/i,
    });

    expect(chatButton).toHaveAttribute('data-state', 'closed');

    await user.click(chatButton);

    expect(onTogglePanel).toHaveBeenCalledWith('chat');
  });

  it('calls onClose when the panel close button is pressed', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <PanelCard title="Map" onClose={onClose}>
        <div>Map content</div>
      </PanelCard>,
    );

    await user.click(screen.getByRole('button', { name: /close map panel/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
