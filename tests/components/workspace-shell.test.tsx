import { render, screen } from '@testing-library/react';
import { WorkspaceShell } from '@/components/workspace/workspace-shell';

vi.mock('@/lib/workspace/use-layout-mode', () => ({
  useLayoutMode: () => 'mobile',
}));

vi.mock('@/lib/workspace/use-workspace-state', () => ({
  useWorkspaceState: () => ({
    hydrated: true,
    snapshot: {
      panelOrder: ['map', 'music', 'chat'],
      closedPanelIds: ['map', 'music', 'chat'],
      activePanelId: null,
    },
    openPanelIds: [],
    hasOpenPanels: false,
    togglePanel: vi.fn(),
    activatePanel: vi.fn(),
    reorderPanels: vi.fn(),
  }),
}));

describe('WorkspaceShell', () => {
  it('renders the empty state when all panels are closed', () => {
    render(<WorkspaceShell />);

    expect(
      screen.getByRole('heading', { name: /no panels open/i }),
    ).toBeInTheDocument();
  });
});
