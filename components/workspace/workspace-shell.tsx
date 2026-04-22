'use client';

import { useMemo } from 'react';
import { DesktopPanelLayout } from '@/components/workspace/desktop-panel-layout';
import { EmptyWorkspaceState } from '@/components/workspace/empty-workspace-state';
import { MobilePanelLayout } from '@/components/workspace/mobile-panel-layout';
import { SidebarNav } from '@/components/workspace/sidebar-nav';
import { TabletPanelLayout } from '@/components/workspace/tablet-panel-layout';
import { panelRegistryById } from '@/lib/workspace/panel-registry';
import { useLayoutMode } from '@/lib/workspace/use-layout-mode';
import { useWorkspaceState } from '@/lib/workspace/use-workspace-state';

export function WorkspaceShell() {
  const layoutMode = useLayoutMode();
  const {
    hydrated,
    snapshot,
    openPanelIds,
    hasOpenPanels,
    togglePanel,
    activatePanel,
    reorderPanels,
  } = useWorkspaceState();

  const orderedPanels = useMemo(
    () => snapshot.panelOrder.map((panelId) => panelRegistryById[panelId]),
    [snapshot.panelOrder],
  );
  const openPanels = orderedPanels.filter((panel) =>
    openPanelIds.includes(panel.id),
  );

  return (
    <main className="flex min-h-screen bg-slate-100 text-slate-900">
      <SidebarNav
        panelOrder={snapshot.panelOrder}
        closedPanelIds={snapshot.closedPanelIds}
        activePanelId={snapshot.activePanelId}
        onTogglePanel={togglePanel}
        onActivatePanel={activatePanel}
      />

      <section className="flex-1 overflow-hidden px-4 py-5 md:px-6 md:py-6">
        {!hydrated ? (
          <div className="h-full min-h-[24rem] animate-pulse rounded-[32px] bg-white/70" />
        ) : !hasOpenPanels ? (
          <EmptyWorkspaceState />
        ) : layoutMode === 'desktop' ? (
          <DesktopPanelLayout
            panels={openPanels}
            onClosePanel={togglePanel}
            onReorderPanels={reorderPanels}
          />
        ) : layoutMode === 'tablet' ? (
          <TabletPanelLayout panels={openPanels} onClosePanel={togglePanel} />
        ) : (
          <MobilePanelLayout
            panels={openPanels}
            activePanelId={snapshot.activePanelId}
            onActivatePanel={activatePanel}
            onClosePanel={togglePanel}
          />
        )}
      </section>
    </main>
  );
}
