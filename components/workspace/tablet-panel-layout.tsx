import { PanelCard } from '@/components/workspace/panel-card';
import type { PanelDefinition, PanelId } from '@/lib/workspace/types';

type TabletPanelLayoutProps = {
  panels: PanelDefinition[];
  onClosePanel: (panelId: PanelId) => void;
};

export function TabletPanelLayout({
  panels,
  onClosePanel,
}: TabletPanelLayoutProps) {
  return (
    <div
      data-testid="tablet-panel-layout"
      className="flex h-full gap-4 overflow-x-auto pb-3 [scrollbar-width:none]"
    >
      {panels.map((panel) => (
        <div key={panel.id} className="min-w-[22rem] max-w-[24rem] shrink-0">
          <PanelCard
            title={panel.title}
            summary={panel.summary}
            onClose={() => onClosePanel(panel.id)}
          >
            <panel.Component />
          </PanelCard>
        </div>
      ))}
    </div>
  );
}
