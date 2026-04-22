import {
  DEFAULT_ACTIVE_PANEL,
  DEFAULT_PANEL_ORDER,
} from '@/lib/workspace/constants';
import type { PanelId, WorkspaceSnapshot } from '@/lib/workspace/types';

function isPanelId(value: unknown): value is PanelId {
  return DEFAULT_PANEL_ORDER.includes(value as PanelId);
}

function uniquePanelIds(ids: PanelId[]): PanelId[] {
  return Array.from(new Set(ids));
}

function moveItem<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  const next = [...items];
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
  return next;
}

export function getDefaultWorkspaceSnapshot(): WorkspaceSnapshot {
  return {
    panelOrder: [...DEFAULT_PANEL_ORDER],
    closedPanelIds: [],
    activePanelId: DEFAULT_ACTIVE_PANEL,
  };
}

export function getOpenPanelIds(snapshot: WorkspaceSnapshot): PanelId[] {
  return snapshot.panelOrder.filter(
    (panelId) => !snapshot.closedPanelIds.includes(panelId),
  );
}

export function resolveActivePanel(snapshot: WorkspaceSnapshot): PanelId | null {
  const openPanelIds = getOpenPanelIds(snapshot);

  if (openPanelIds.length === 0) {
    return null;
  }

  if (
    snapshot.activePanelId &&
    openPanelIds.includes(snapshot.activePanelId)
  ) {
    return snapshot.activePanelId;
  }

  return openPanelIds[0];
}

function resolveCloseFallback(
  snapshot: WorkspaceSnapshot,
  closedPanelId: PanelId,
): PanelId | null {
  const closedPanelIndex = snapshot.panelOrder.indexOf(closedPanelId);

  if (closedPanelIndex === -1) {
    return resolveActivePanel(snapshot);
  }

  for (let index = closedPanelIndex + 1; index < snapshot.panelOrder.length; index++) {
    const panelId = snapshot.panelOrder[index];

    if (!snapshot.closedPanelIds.includes(panelId)) {
      return panelId;
    }
  }

  for (let index = closedPanelIndex - 1; index >= 0; index--) {
    const panelId = snapshot.panelOrder[index];

    if (!snapshot.closedPanelIds.includes(panelId)) {
      return panelId;
    }
  }

  return null;
}

export function sanitizeSnapshot(
  input: Partial<WorkspaceSnapshot> | null | undefined,
): WorkspaceSnapshot {
  if (!input) {
    return getDefaultWorkspaceSnapshot();
  }

  const inputOrder = Array.isArray(input.panelOrder)
    ? input.panelOrder.filter(isPanelId)
    : [];

  const panelOrder = uniquePanelIds([...inputOrder, ...DEFAULT_PANEL_ORDER]);
  const closedPanelIds = uniquePanelIds(
    Array.isArray(input.closedPanelIds)
      ? input.closedPanelIds.filter(
          (panelId): panelId is PanelId =>
            isPanelId(panelId) && panelOrder.includes(panelId),
        )
      : [],
  );

  const nextSnapshot: WorkspaceSnapshot = {
    panelOrder,
    closedPanelIds,
    activePanelId: isPanelId(input.activePanelId) ? input.activePanelId : null,
  };

  return {
    ...nextSnapshot,
    activePanelId: resolveActivePanel(nextSnapshot),
  };
}

export function closePanel(
  snapshot: WorkspaceSnapshot,
  panelId: PanelId,
): WorkspaceSnapshot {
  if (snapshot.closedPanelIds.includes(panelId)) {
    return snapshot;
  }

  const nextSnapshot: WorkspaceSnapshot = {
    ...snapshot,
    closedPanelIds: [...snapshot.closedPanelIds, panelId],
  };

  const activePanelId =
    snapshot.activePanelId === panelId
      ? resolveCloseFallback(nextSnapshot, panelId)
      : resolveActivePanel(nextSnapshot);

  return {
    ...nextSnapshot,
    activePanelId,
  };
}

export function togglePanel(
  snapshot: WorkspaceSnapshot,
  panelId: PanelId,
): WorkspaceSnapshot {
  if (snapshot.closedPanelIds.includes(panelId)) {
    const nextSnapshot: WorkspaceSnapshot = {
      ...snapshot,
      closedPanelIds: snapshot.closedPanelIds.filter(
        (closedPanelId) => closedPanelId !== panelId,
      ),
      activePanelId: panelId,
    };

    return nextSnapshot;
  }

  return closePanel(snapshot, panelId);
}

export function setActivePanel(
  snapshot: WorkspaceSnapshot,
  panelId: PanelId,
): WorkspaceSnapshot {
  if (snapshot.closedPanelIds.includes(panelId)) {
    return snapshot;
  }

  return {
    ...snapshot,
    activePanelId: panelId,
  };
}

export function reorderOpenPanels(
  snapshot: WorkspaceSnapshot,
  activeId: PanelId,
  overId: PanelId | null,
): WorkspaceSnapshot {
  if (!overId || activeId === overId) {
    return snapshot;
  }

  const openPanelIds = getOpenPanelIds(snapshot);
  const fromIndex = openPanelIds.indexOf(activeId);
  const toIndex = openPanelIds.indexOf(overId);

  if (fromIndex === -1 || toIndex === -1) {
    return snapshot;
  }

  const reorderedOpenPanelIds = moveItem(openPanelIds, fromIndex, toIndex);
  const nextPanelOrder = [...snapshot.panelOrder];
  const openSlots = nextPanelOrder
    .map((panelId, index) =>
      snapshot.closedPanelIds.includes(panelId) ? -1 : index,
    )
    .filter((index) => index !== -1);

  openSlots.forEach((slotIndex, index) => {
    nextPanelOrder[slotIndex] = reorderedOpenPanelIds[index];
  });

  return {
    ...snapshot,
    panelOrder: nextPanelOrder,
  };
}
