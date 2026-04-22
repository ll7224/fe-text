'use client';

import { useRef } from 'react';
import { PanelCard } from '@/components/workspace/panel-card';
import type { PanelDefinition, PanelId } from '@/lib/workspace/types';

type MobilePanelLayoutProps = {
  panels: PanelDefinition[];
  activePanelId: PanelId | null;
  onActivatePanel: (panelId: PanelId) => void;
  onClosePanel: (panelId: PanelId) => void;
};

export function MobilePanelLayout({
  panels,
  activePanelId,
  onActivatePanel,
  onClosePanel,
}: MobilePanelLayoutProps) {
  const touchStartX = useRef<number | null>(null);
  const fallbackPanel = panels[0];
  const activePanel =
    panels.find((panel) => panel.id === activePanelId) ?? fallbackPanel;
  const activeIndex = panels.findIndex((panel) => panel.id === activePanel.id);

  const moveBy = (offset: number) => {
    const nextPanel = panels[activeIndex + offset];

    if (nextPanel) {
      onActivatePanel(nextPanel.id);
    }
  };

  return (
    <div
      data-testid="mobile-panel-layout"
      className="h-full"
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const endX = event.changedTouches[0]?.clientX ?? null;

        if (touchStartX.current === null || endX === null) {
          return;
        }

        const delta = touchStartX.current - endX;

        if (Math.abs(delta) < 48) {
          return;
        }

        if (delta > 0) {
          moveBy(1);
        } else {
          moveBy(-1);
        }
      }}
    >
      <PanelCard
        title={activePanel.title}
        summary={activePanel.summary}
        onClose={() => onClosePanel(activePanel.id)}
      >
        <activePanel.Component />
      </PanelCard>
    </div>
  );
}
