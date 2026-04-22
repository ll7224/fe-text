'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  loadWorkspaceSnapshot,
  saveWorkspaceSnapshot,
} from '@/lib/workspace/persistence';
import {
  getOpenPanelIds,
  reorderOpenPanels,
  setActivePanel,
  togglePanel,
} from '@/lib/workspace/state';
import type { PanelId, WorkspaceSnapshot } from '@/lib/workspace/types';

export function useWorkspaceState() {
  const [snapshot, setSnapshot] = useState<WorkspaceSnapshot>(() =>
    loadWorkspaceSnapshot(),
  );
  const hydrated = true;

  useEffect(() => {
    saveWorkspaceSnapshot(snapshot);
  }, [snapshot]);

  const openPanelIds = useMemo(() => getOpenPanelIds(snapshot), [snapshot]);

  return {
    hydrated,
    snapshot,
    openPanelIds,
    hasOpenPanels: openPanelIds.length > 0,
    togglePanel: (panelId: PanelId) => {
      setSnapshot((currentSnapshot) => togglePanel(currentSnapshot, panelId));
    },
    activatePanel: (panelId: PanelId) => {
      setSnapshot((currentSnapshot) => setActivePanel(currentSnapshot, panelId));
    },
    reorderPanels: (activeId: PanelId, overId: PanelId | null) => {
      setSnapshot((currentSnapshot) =>
        reorderOpenPanels(currentSnapshot, activeId, overId),
      );
    },
  };
}
