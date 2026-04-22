'use client';

import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { PanelCard } from '@/components/workspace/panel-card';
import type { PanelDefinition } from '@/lib/workspace/types';

type SortablePanelCardProps = {
  panel: PanelDefinition;
  onClose: () => void;
};

export function SortablePanelCard({
  panel,
  onClose,
}: SortablePanelCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: panel.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className="min-w-[20rem] flex-1"
    >
      <PanelCard
        title={panel.title}
        summary={panel.summary}
        onClose={onClose}
        headerContent={
          <button
            type="button"
            aria-label={`Drag ${panel.title} panel`}
            className="cursor-grab rounded-full p-1 text-slate-400 hover:bg-slate-100 active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <span className="block h-5 w-5 text-base leading-5">⋮⋮</span>
          </button>
        }
      >
        <panel.Component />
      </PanelCard>
    </div>
  );
}
