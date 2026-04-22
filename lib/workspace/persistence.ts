import { WORKSPACE_STORAGE_KEY } from '@/lib/workspace/constants';
import {
  getDefaultWorkspaceSnapshot,
  sanitizeSnapshot,
} from '@/lib/workspace/state';
import type { WorkspaceSnapshot } from '@/lib/workspace/types';

export function loadWorkspaceSnapshot(): WorkspaceSnapshot {
  if (typeof window === 'undefined') {
    return getDefaultWorkspaceSnapshot();
  }

  try {
    const rawValue = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);

    if (!rawValue) {
      return getDefaultWorkspaceSnapshot();
    }

    return sanitizeSnapshot(JSON.parse(rawValue));
  } catch {
    return getDefaultWorkspaceSnapshot();
  }
}

export function saveWorkspaceSnapshot(snapshot: WorkspaceSnapshot) {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(
      WORKSPACE_STORAGE_KEY,
      JSON.stringify(snapshot),
    );
  } catch {
    // Persistence is best-effort; ignore storage failures.
  }
}
