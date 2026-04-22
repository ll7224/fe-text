import { panelRegistryById } from '@/lib/workspace/panel-registry';
import type { PanelId } from '@/lib/workspace/types';

type SidebarNavProps = {
  panelOrder: PanelId[];
  closedPanelIds: PanelId[];
  activePanelId: PanelId | null;
  onTogglePanel: (panelId: PanelId) => void;
  onActivatePanel: (panelId: PanelId) => void;
};

export function SidebarNav({
  panelOrder,
  closedPanelIds,
  activePanelId,
  onTogglePanel,
  onActivatePanel,
}: SidebarNavProps) {
  return (
    <aside className="flex w-24 shrink-0 flex-col border-r border-slate-200/80 bg-white/70 px-3 py-5 backdrop-blur-xl">
      <nav className="space-y-2" aria-label="Workspace panels">
        {panelOrder.map((panelId) => {
          const panel = panelRegistryById[panelId];
          const Icon = panel.icon;
          const isClosed = closedPanelIds.includes(panelId);
          const isActive = activePanelId === panelId && !isClosed;

          return (
            <button
              key={panel.id}
              type="button"
              data-state={isClosed ? 'closed' : isActive ? 'active' : 'open'}
              aria-pressed={isActive}
              aria-label={`Toggle ${panel.title} panel`}
              onClick={() => {
                onTogglePanel(panel.id);

                if (isClosed) {
                  onActivatePanel(panel.id);
                }
              }}
              className={[
                'workspace-sidebar-button',
                isClosed
                  ? 'text-slate-300'
                  : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-950',
                isActive
                  ? 'bg-slate-950 text-white shadow-[0_14px_30px_rgba(15,23,42,0.18)]'
                  : 'bg-transparent',
              ].join(' ')}
            >
              <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
              <span className="leading-tight">{panel.title}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
