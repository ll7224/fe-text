'use client';

import {
  closestCenter,
  DndContext,
  PointerSensor,
  type DragEndEvent,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  horizontalListSortingStrategy,
  SortableContext,
} from '@dnd-kit/sortable';
import { SortablePanelCard } from '@/components/workspace/sortable-panel-card';
import type { PanelDefinition, PanelId } from '@/lib/workspace/types';

type DesktopPanelLayoutProps = {
  panels: PanelDefinition[];
  onClosePanel: (panelId: PanelId) => void;
  onReorderPanels: (activeId: PanelId, overId: PanelId | null) => void;
};

export function handleDesktopDragEnd(
  event: DragEndEvent,
  onReorderPanels: DesktopPanelLayoutProps['onReorderPanels'],
) {
  const activeId = event.active.id as PanelId;
  const overId = (event.over?.id as PanelId | undefined) ?? null;

  onReorderPanels(activeId, overId);
}

export function DesktopPanelLayout({
  panels,
  onClosePanel,
  onReorderPanels,
}: DesktopPanelLayoutProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={(event) => handleDesktopDragEnd(event, onReorderPanels)}
    >
      <SortableContext
        items={panels.map((panel) => panel.id)}
        strategy={horizontalListSortingStrategy}
      >
        <div className="flex h-full min-h-0 gap-4 overflow-x-auto pb-2">
          {panels.map((panel) => (
            <SortablePanelCard
              key={panel.id}
              panel={panel}
              onClose={() => onClosePanel(panel.id)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
