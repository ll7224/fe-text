import { render, screen, waitFor } from '@testing-library/react';
import HomePage from '@/app/page';
import { WORKSPACE_STORAGE_KEY } from '@/lib/workspace/constants';

describe('workspace page persistence', () => {
  it('restores sidebar order and panel state from persisted state', async () => {
    window.localStorage.setItem(
      WORKSPACE_STORAGE_KEY,
      JSON.stringify({
        panelOrder: ['chat', 'map', 'music'],
        closedPanelIds: ['music'],
        activePanelId: 'chat',
      }),
    );

    render(<HomePage />);

    await waitFor(() => {
      expect(
        screen
          .getAllByRole('button', { name: /toggle .* panel/i })
          .map((button) => button.textContent?.trim()),
      ).toEqual(['Chat', 'Map', 'Music']);
    });

    expect(screen.getByRole('button', { name: /toggle chat panel/i })).toHaveAttribute(
      'data-state',
      'active',
    );
    expect(screen.getByRole('button', { name: /toggle chat panel/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: /toggle music panel/i })).toHaveAttribute(
      'data-state',
      'closed',
    );
    expect(screen.getByRole('button', { name: /toggle music panel/i })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });
});
