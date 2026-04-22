'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  loadWorkspaceSnapshot,
  saveWorkspaceSnapshot,
} from '@/lib/workspace/persistence';
import {
  getDefaultWorkspaceSnapshot,
  getOpenPanelIds,
  reorderOpenPanels,
  resolveActivePanel,
  setActivePanel,
  togglePanel,
} from '@/lib/workspace/state';
import type { PanelId, WorkspaceSnapshot } from '@/lib/workspace/types';

export function useWorkspaceState() {
  const [snapshot, setSnapshot] = useState<WorkspaceSnapshot>(
    getDefaultWorkspaceSnapshot,
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const restoredSnapshot = loadWorkspaceSnapshot();

    setSnapshot({
      ...restoredSnapshot,
      activePanelId: resolveActivePanel(restoredSnapshot),
    });
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    saveWorkspaceSnapshot({
      ...snapshot,
      activePanelId: resolveActivePanel(snapshot),
    });
  }, [hydrated, snapshot]);

  const openPanelIds = useMemo(() => getOpenPanelIds(snapshot), [snapshot]);

  return {
    hydrated,
    snapshot: {
      ...snapshot,
      activePanelId: resolveActivePanel(snapshot),
    },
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
