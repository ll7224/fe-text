import { WORKSPACE_STORAGE_KEY } from '@/lib/workspace/constants';
import { loadWorkspaceSnapshot } from '@/lib/workspace/persistence';
import { getDefaultWorkspaceSnapshot } from '@/lib/workspace/state';

describe('workspace persistence', () => {
  it('falls back to defaults when storage contains invalid JSON', () => {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, '{not-json');

    expect(loadWorkspaceSnapshot()).toEqual(getDefaultWorkspaceSnapshot());
  });
});
