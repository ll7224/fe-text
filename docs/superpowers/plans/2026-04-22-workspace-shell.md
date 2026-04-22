# Workspace Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a reusable `Next.js` workspace shell with a fixed sidebar, sortable panels, responsive desktop/tablet/mobile layouts, and persisted local state.

**Architecture:** The app is split into a workspace core and example panel modules. A single canonical state model drives ordering, open and close state, active panel focus, and persistence, while dedicated desktop, tablet, and mobile layout components interpret that state for each breakpoint.

**Tech Stack:** `Next.js` App Router, `React`, `TypeScript`, `Tailwind CSS`, `dnd-kit`, `Heroicons`, `Vitest`, `React Testing Library`

---

## File Structure

- `package.json`
  - Project scripts and runtime dependencies
- `app/layout.tsx`
  - Root document shell
- `app/page.tsx`
  - Entry page that renders `WorkspaceShell`
- `app/globals.css`
  - Base styles, workspace tokens, shared motion classes
- `next-env.d.ts`
  - Next.js TypeScript type references
- `vitest.config.ts`
  - Test runner configuration
- `eslint.config.mjs`
  - Flat ESLint configuration for Next.js
- `tests/setup.ts`
  - Shared test environment and browser mocks
- `tests/app/home.test.tsx`
  - Initial smoke test for the page
- `tests/app/workspace-page.test.tsx`
  - Page-level persistence and layout smoke tests
- `lib/workspace/types.ts`
  - Shared workspace type definitions
- `lib/workspace/constants.ts`
  - Known panel ids, defaults, and storage key
- `lib/workspace/state.ts`
  - Pure state helpers for reorder, toggle, close, sanitize, and fallback logic
- `lib/workspace/persistence.ts`
  - `localStorage` load and save helpers
- `lib/workspace/use-layout-mode.ts`
  - Breakpoint derivation hook and pure width-to-mode helper
- `lib/workspace/use-workspace-state.ts`
  - Client hook that hydrates persisted state and exposes actions
- `lib/workspace/panel-registry.tsx`
  - Panel metadata and example module registration
- `components/workspace/workspace-shell.tsx`
  - Main client shell that wires sidebar, layout switching, and empty state
- `components/workspace/sidebar-nav.tsx`
  - Fixed left rail navigation and toggle buttons
- `components/workspace/panel-card.tsx`
  - Shared panel chrome, title row, close button, content slot
- `components/workspace/sortable-panel-card.tsx`
  - `dnd-kit` wrapper around `PanelCard`
- `components/workspace/desktop-panel-layout.tsx`
  - Sortable desktop layout
- `components/workspace/tablet-panel-layout.tsx`
  - Horizontally scrollable medium-width layout
- `components/workspace/mobile-panel-layout.tsx`
  - Single-panel mobile view with swipe gesture support
- `components/workspace/empty-workspace-state.tsx`
  - Empty state shown when all panels are closed
- `components/workspace/panels/example-map-panel.tsx`
  - Lightweight map placeholder content
- `components/workspace/panels/example-music-panel.tsx`
  - Lightweight music placeholder content
- `components/workspace/panels/example-chat-panel.tsx`
  - Lightweight chat placeholder content
- `tests/lib/workspace/state.test.ts`
  - Pure state logic coverage
- `tests/lib/workspace/persistence.test.ts`
  - Invalid storage payload recovery coverage
- `tests/lib/workspace/use-layout-mode.test.ts`
  - Breakpoint mapping coverage
- `tests/lib/workspace/use-workspace-state.test.tsx`
  - Hydration and persistence coverage
- `tests/components/sidebar-nav.test.tsx`
  - Sidebar interaction coverage
- `tests/components/desktop-panel-layout.test.tsx`
  - Desktop drag event mapping coverage
- `tests/components/mobile-panel-layout.test.tsx`
  - Mobile swipe behavior coverage
- `tests/components/workspace-shell.test.tsx`
  - Shell branch and empty state coverage

## Task 1: Bootstrap the App and Test Harness

**Files:**
- Create: `package.json`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `next-env.d.ts`, `eslint.config.mjs`, `vitest.config.ts`, `tests/setup.ts`, `tests/app/home.test.tsx`
- Modify: repository root to add the app structure inside the existing git repo
- Test: `tests/app/home.test.tsx`

- [ ] **Step 1: Bootstrap the app manually inside the existing repository**

```bash
npm init -y
npm install next react react-dom @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities @heroicons/react
npm install -D typescript @types/node @types/react @types/react-dom eslint eslint-config-next tailwindcss @tailwindcss/postcss vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
npm pkg set private=true
mkdir -p app components/workspace/panels lib/workspace tests/app tests/components tests/lib/workspace
```

Expected:

```text
package.json created
dependencies installed
app/, components/, lib/, and tests/ directories created
```

- [ ] **Step 2: Wire Vitest and write the failing page smoke test**

```tsx
// tests/app/home.test.tsx
import { render, screen } from '@testing-library/react';
import HomePage from '@/app/page';

describe('HomePage', () => {
  it('renders the workspace shell heading', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', { name: /workspace shell/i }),
    ).toBeInTheDocument();
  });
});
```

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@': rootDir,
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
});
```

```ts
// tests/setup.ts
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, vi } from 'vitest';

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  });

  Element.prototype.scrollIntoView = vi.fn();
});

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});
```

```json
// package.json (scripts section)
{
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint . --max-warnings=0",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 3: Run the smoke test to verify it fails**

Run:

```bash
npm run test -- tests/app/home.test.tsx
```

Expected:

```text
FAIL  tests/app/home.test.tsx
Error: Failed to resolve import "@/app/page"
```

- [ ] **Step 4: Add the Next.js config files and the first visible page shell**

```ts
// next.config.ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {};

export default nextConfig;
```

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "baseUrl": ".",
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

```ts
// next-env.d.ts
/// <reference types="next" />
/// <reference types="next/image-types/global" />

// This file is generated by Next.js conventions and should stay checked in.
```

```js
// postcss.config.mjs
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};
```

```js
// eslint.config.mjs
import nextVitals from 'eslint-config-next/core-web-vitals';

export default [...nextVitals];
```

```tsx
// app/layout.tsx
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Workspace Shell',
  description: 'Reusable panel workspace demo',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

```tsx
// app/page.tsx
export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-semibold tracking-tight">Workspace Shell</h1>
        <p className="mt-3 max-w-2xl text-sm text-slate-600">
          Baseline shell placeholder for the reusable panel workspace.
        </p>
      </div>
    </main>
  );
}
```

- [ ] **Step 5: Run the test again and commit the scaffold**

Run:

```bash
npm run test -- tests/app/home.test.tsx
git add .
git commit -m "chore: scaffold workspace shell app"
```

Expected:

```text
PASS  tests/app/home.test.tsx
```

## Task 2: Build the Pure Workspace State Model

**Files:**
- Create: `lib/workspace/types.ts`, `lib/workspace/constants.ts`, `lib/workspace/state.ts`, `lib/workspace/persistence.ts`, `tests/lib/workspace/state.test.ts`, `tests/lib/workspace/persistence.test.ts`
- Test: `tests/lib/workspace/state.test.ts`, `tests/lib/workspace/persistence.test.ts`

- [ ] **Step 1: Write failing tests for state transitions and invalid storage fallback**

```ts
// tests/lib/workspace/state.test.ts
import {
  closePanel,
  getDefaultWorkspaceSnapshot,
  reorderOpenPanels,
  sanitizeSnapshot,
  togglePanel,
} from '@/lib/workspace/state';

describe('workspace state helpers', () => {
  it('keeps closed panels anchored while reordering open panels', () => {
    const snapshot = {
      panelOrder: ['map', 'music', 'chat'],
      closedPanelIds: ['music'],
      activePanelId: 'map',
    };

    expect(reorderOpenPanels(snapshot, 'map', 'chat').panelOrder).toEqual([
      'chat',
      'music',
      'map',
    ]);
  });

  it('falls back to the next open panel when the active one closes', () => {
    const snapshot = getDefaultWorkspaceSnapshot();

    expect(closePanel(snapshot, 'map').activePanelId).toBe('music');
  });

  it('restores a reopened panel to its original order slot', () => {
    const closed = togglePanel(getDefaultWorkspaceSnapshot(), 'music');

    expect(togglePanel(closed, 'music').panelOrder).toEqual([
      'map',
      'music',
      'chat',
    ]);
  });

  it('sanitizes invalid persisted snapshots', () => {
    expect(
      sanitizeSnapshot({
        panelOrder: ['chat', 'ghost', 'map'] as never,
        closedPanelIds: ['chat', 'ghost'] as never,
        activePanelId: 'ghost' as never,
      }),
    ).toEqual({
      panelOrder: ['chat', 'map', 'music'],
      closedPanelIds: ['chat'],
      activePanelId: 'map',
    });
  });
});
```

```ts
// tests/lib/workspace/persistence.test.ts
import { WORKSPACE_STORAGE_KEY } from '@/lib/workspace/constants';
import { loadWorkspaceSnapshot } from '@/lib/workspace/persistence';
import { getDefaultWorkspaceSnapshot } from '@/lib/workspace/state';

describe('workspace persistence', () => {
  it('falls back to defaults when storage contains invalid JSON', () => {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, '{not-json');

    expect(loadWorkspaceSnapshot()).toEqual(getDefaultWorkspaceSnapshot());
  });
});
```

- [ ] **Step 2: Run the state test to verify it fails**

Run:

```bash
npm run test -- tests/lib/workspace/state.test.ts tests/lib/workspace/persistence.test.ts
```

Expected:

```text
FAIL  tests/lib/workspace/state.test.ts
Error: Failed to resolve import "@/lib/workspace/state"
```

- [ ] **Step 3: Implement the shared types, constants, state helpers, and persistence helpers**

```ts
// lib/workspace/types.ts
import type { ComponentType, ReactNode, SVGProps } from 'react';

export type PanelId = 'map' | 'music' | 'chat';
export type LayoutMode = 'desktop' | 'tablet' | 'mobile';

export type WorkspaceSnapshot = {
  panelOrder: PanelId[];
  closedPanelIds: PanelId[];
  activePanelId: PanelId | null;
};

export type PanelDefinition = {
  id: PanelId;
  title: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  defaultOpen: boolean;
  Component: ComponentType;
  summary: string;
};

export type PanelAction = (panelId: PanelId) => void;
```

```ts
// lib/workspace/constants.ts
import type { PanelId } from '@/lib/workspace/types';

export const WORKSPACE_STORAGE_KEY = 'workspace-shell:v1';
export const DEFAULT_PANEL_ORDER: PanelId[] = ['map', 'music', 'chat'];
export const DEFAULT_ACTIVE_PANEL: PanelId = 'map';
export const DESKTOP_MIN_WIDTH = 1024;
export const TABLET_MIN_WIDTH = 768;
```

```ts
// lib/workspace/state.ts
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

  return {
    ...nextSnapshot,
    activePanelId: resolveActivePanel(nextSnapshot),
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
```

```ts
// lib/workspace/persistence.ts
import { WORKSPACE_STORAGE_KEY } from '@/lib/workspace/constants';
import { getDefaultWorkspaceSnapshot, sanitizeSnapshot } from '@/lib/workspace/state';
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

  window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(snapshot));
}
```

- [ ] **Step 4: Run the state tests to verify the helpers pass**

Run:

```bash
npm run test -- tests/lib/workspace/state.test.ts tests/lib/workspace/persistence.test.ts
```

Expected:

```text
PASS  tests/lib/workspace/state.test.ts
```

- [ ] **Step 5: Commit the pure state layer**

```bash
git add lib/workspace tests/lib/workspace
git commit -m "feat: add workspace state helpers"
```

## Task 3: Implement Registry, Example Modules, and Client Hooks

**Files:**
- Create: `components/workspace/panels/example-map-panel.tsx`, `components/workspace/panels/example-music-panel.tsx`, `components/workspace/panels/example-chat-panel.tsx`, `lib/workspace/panel-registry.tsx`, `lib/workspace/use-layout-mode.ts`, `lib/workspace/use-workspace-state.ts`, `tests/lib/workspace/use-layout-mode.test.ts`, `tests/lib/workspace/use-workspace-state.test.tsx`
- Test: `tests/lib/workspace/use-layout-mode.test.ts`, `tests/lib/workspace/use-workspace-state.test.tsx`

- [ ] **Step 1: Write failing tests for breakpoint mapping and state hydration**

```ts
// tests/lib/workspace/use-layout-mode.test.ts
import { getLayoutMode } from '@/lib/workspace/use-layout-mode';

describe('getLayoutMode', () => {
  it.each([
    [1280, 'desktop'],
    [900, 'tablet'],
    [430, 'mobile'],
  ])('maps %ipx to %s mode', (width, expectedMode) => {
    expect(getLayoutMode(width)).toBe(expectedMode);
  });
});
```

```tsx
// tests/lib/workspace/use-workspace-state.test.tsx
import { act, renderHook, waitFor } from '@testing-library/react';
import { WORKSPACE_STORAGE_KEY } from '@/lib/workspace/constants';
import { useWorkspaceState } from '@/lib/workspace/use-workspace-state';

describe('useWorkspaceState', () => {
  it('hydrates from local storage and persists toggle changes', async () => {
    window.localStorage.setItem(
      WORKSPACE_STORAGE_KEY,
      JSON.stringify({
        panelOrder: ['chat', 'map', 'music'],
        closedPanelIds: ['music'],
        activePanelId: 'chat',
      }),
    );

    const { result } = renderHook(() => useWorkspaceState());

    await waitFor(() => expect(result.current.hydrated).toBe(true));

    expect(result.current.snapshot.panelOrder).toEqual([
      'chat',
      'map',
      'music',
    ]);
    expect(result.current.openPanelIds).toEqual(['chat', 'map']);

    act(() => {
      result.current.togglePanel('music');
    });

    expect(
      JSON.parse(window.localStorage.getItem(WORKSPACE_STORAGE_KEY) ?? '{}'),
    ).toMatchObject({
      closedPanelIds: [],
      activePanelId: 'music',
    });
  });
});
```

- [ ] **Step 2: Run the hook tests to verify they fail**

Run:

```bash
npm run test -- tests/lib/workspace/use-layout-mode.test.ts tests/lib/workspace/use-workspace-state.test.tsx
```

Expected:

```text
FAIL  tests/lib/workspace/use-layout-mode.test.ts
Error: Failed to resolve import "@/lib/workspace/use-layout-mode"

FAIL  tests/lib/workspace/use-workspace-state.test.tsx
Error: Failed to resolve import "@/lib/workspace/use-workspace-state"
```

- [ ] **Step 3: Add the panel registry, example modules, and state hooks**

```tsx
// components/workspace/panels/example-map-panel.tsx
export function ExampleMapPanel() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-sky-100 px-4 py-3 text-sm text-sky-900">
        Route planning placeholder
      </div>
      <ul className="space-y-2 text-sm text-slate-600">
        <li>Harbor District</li>
        <li>Old Town Boardwalk</li>
        <li>Riverside Loop</li>
      </ul>
    </div>
  );
}
```

```tsx
// components/workspace/panels/example-music-panel.tsx
export function ExampleMusicPanel() {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-emerald-100 px-4 py-3 text-sm text-emerald-900">
        Focus mix queue
      </div>
      <ul className="space-y-2 text-sm text-slate-600">
        <li className="font-medium text-slate-900">Late Night Drive</li>
        <li>Signal Bloom</li>
        <li>Glass Harbor</li>
      </ul>
    </div>
  );
}
```

```tsx
// components/workspace/panels/example-chat-panel.tsx
export function ExampleChatPanel() {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-violet-100 px-4 py-3 text-sm text-violet-900">
        Team thread preview
      </div>
      <div className="space-y-2 text-sm text-slate-600">
        <p>
          <span className="font-medium text-slate-900">Mina:</span> Mock out the
          playlist panel first.
        </p>
        <p>
          <span className="font-medium text-slate-900">Ken:</span> Sidebar order
          should follow drag order.
        </p>
      </div>
    </div>
  );
}
```

```tsx
// lib/workspace/panel-registry.tsx
import {
  ChatBubbleBottomCenterIcon,
  MapIcon,
  MusicalNoteIcon,
} from '@heroicons/react/24/outline';
import { ExampleChatPanel } from '@/components/workspace/panels/example-chat-panel';
import { ExampleMapPanel } from '@/components/workspace/panels/example-map-panel';
import { ExampleMusicPanel } from '@/components/workspace/panels/example-music-panel';
import type { PanelDefinition, PanelId } from '@/lib/workspace/types';

export const panelRegistry: PanelDefinition[] = [
  {
    id: 'map',
    title: 'Map',
    icon: MapIcon,
    defaultOpen: true,
    Component: ExampleMapPanel,
    summary: 'Lightweight route and places placeholder',
  },
  {
    id: 'music',
    title: 'Music',
    icon: MusicalNoteIcon,
    defaultOpen: true,
    Component: ExampleMusicPanel,
    summary: 'Playlist and current track placeholder',
  },
  {
    id: 'chat',
    title: 'Chat',
    icon: ChatBubbleBottomCenterIcon,
    defaultOpen: true,
    Component: ExampleChatPanel,
    summary: 'Conversation preview placeholder',
  },
];

export const panelRegistryById = Object.fromEntries(
  panelRegistry.map((panel) => [panel.id, panel]),
) as Record<PanelId, PanelDefinition>;
```

```ts
// lib/workspace/use-layout-mode.ts
'use client';

import { useEffect, useState } from 'react';
import {
  DESKTOP_MIN_WIDTH,
  TABLET_MIN_WIDTH,
} from '@/lib/workspace/constants';
import type { LayoutMode } from '@/lib/workspace/types';

export function getLayoutMode(width: number): LayoutMode {
  if (width >= DESKTOP_MIN_WIDTH) {
    return 'desktop';
  }

  if (width >= TABLET_MIN_WIDTH) {
    return 'tablet';
  }

  return 'mobile';
}

export function useLayoutMode() {
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('desktop');

  useEffect(() => {
    const syncLayoutMode = () => {
      setLayoutMode(getLayoutMode(window.innerWidth));
    };

    syncLayoutMode();
    window.addEventListener('resize', syncLayoutMode);

    return () => {
      window.removeEventListener('resize', syncLayoutMode);
    };
  }, []);

  return layoutMode;
}
```

```ts
// lib/workspace/use-workspace-state.ts
'use client';

import { useEffect, useMemo, useState } from 'react';
import { loadWorkspaceSnapshot, saveWorkspaceSnapshot } from '@/lib/workspace/persistence';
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
```

- [ ] **Step 4: Run the hook tests again**

Run:

```bash
npm run test -- tests/lib/workspace/use-layout-mode.test.ts tests/lib/workspace/use-workspace-state.test.tsx
```

Expected:

```text
PASS  tests/lib/workspace/use-layout-mode.test.ts
PASS  tests/lib/workspace/use-workspace-state.test.tsx
```

- [ ] **Step 5: Commit the registry and hook layer**

```bash
git add components/workspace/panels lib/workspace tests/lib/workspace
git commit -m "feat: add workspace hooks and panel registry"
```

## Task 4: Build Sidebar and Shared Panel Primitives

**Files:**
- Create: `components/workspace/sidebar-nav.tsx`, `components/workspace/panel-card.tsx`, `components/workspace/empty-workspace-state.tsx`, `tests/components/sidebar-nav.test.tsx`
- Modify: `app/globals.css`
- Test: `tests/components/sidebar-nav.test.tsx`

- [ ] **Step 1: Write failing tests for sidebar toggle behavior and panel close actions**

```tsx
// tests/components/sidebar-nav.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PanelCard } from '@/components/workspace/panel-card';
import { SidebarNav } from '@/components/workspace/sidebar-nav';

describe('SidebarNav', () => {
  it('renders closed panels as muted buttons and toggles by click', async () => {
    const user = userEvent.setup();
    const onTogglePanel = vi.fn();

    render(
      <SidebarNav
        panelOrder={['map', 'music', 'chat']}
        closedPanelIds={['chat']}
        activePanelId="map"
        onTogglePanel={onTogglePanel}
        onActivatePanel={vi.fn()}
      />,
    );

    const chatButton = screen.getByRole('button', {
      name: /toggle chat panel/i,
    });

    expect(chatButton).toHaveAttribute('data-state', 'closed');

    await user.click(chatButton);

    expect(onTogglePanel).toHaveBeenCalledWith('chat');
  });

  it('calls onClose when the panel close button is pressed', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <PanelCard title="Map" onClose={onClose}>
        <div>Map content</div>
      </PanelCard>,
    );

    await user.click(screen.getByRole('button', { name: /close map panel/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run the primitive tests to verify they fail**

Run:

```bash
npm run test -- tests/components/sidebar-nav.test.tsx
```

Expected:

```text
FAIL  tests/components/sidebar-nav.test.tsx
Error: Failed to resolve import "@/components/workspace/sidebar-nav"
```

- [ ] **Step 3: Implement the sidebar, panel frame, empty state, and shared motion classes**

```tsx
// components/workspace/sidebar-nav.tsx
import { panelRegistryById } from '@/lib/workspace/panel-registry';
import type { PanelId } from '@/lib/workspace/types';

type SidebarNavProps = {
  panelOrder: PanelId[];
  closedPanelIds: PanelId[];
  activePanelId: PanelId | null;
  onTogglePanel: (panelId: PanelId) => void;
  onActivatePanel: (panelId: PanelId) => void;
};

export function SidebarNav({
  panelOrder,
  closedPanelIds,
  activePanelId,
  onTogglePanel,
  onActivatePanel,
}: SidebarNavProps) {
  return (
    <aside className="flex w-24 shrink-0 flex-col border-r border-slate-200 bg-white/80 px-3 py-5 backdrop-blur">
      <nav className="space-y-2">
        {panelOrder.map((panelId) => {
          const panel = panelRegistryById[panelId];
          const Icon = panel.icon;
          const isClosed = closedPanelIds.includes(panelId);
          const isActive = activePanelId === panelId && !isClosed;

          return (
            <button
              key={panel.id}
              type="button"
              data-state={isClosed ? 'closed' : isActive ? 'active' : 'open'}
              aria-label={`Toggle ${panel.title} panel`}
              onClick={() => {
                if (isClosed) {
                  onTogglePanel(panel.id);
                  onActivatePanel(panel.id);
                  return;
                }

                onTogglePanel(panel.id);
              }}
              className={[
                'workspace-sidebar-button',
                isClosed ? 'text-slate-300' : 'text-slate-700 hover:bg-slate-100',
                isActive ? 'bg-slate-900 text-white shadow-sm' : '',
              ].join(' ')}
            >
              <Icon className="h-6 w-6" />
              <span>{panel.title}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
```

```tsx
// components/workspace/panel-card.tsx
import { XMarkIcon } from '@heroicons/react/24/outline';
import type { ReactNode } from 'react';

type PanelCardProps = {
  title: string;
  summary?: string;
  headerContent?: ReactNode;
  onClose: () => void;
  children: ReactNode;
};

export function PanelCard({
  title,
  summary,
  headerContent,
  onClose,
  children,
}: PanelCardProps) {
  return (
    <article className="workspace-panel flex h-full flex-col overflow-hidden">
      <header className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          {summary ? (
            <p className="mt-1 text-sm text-slate-500">{summary}</p>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {headerContent}
          <button
            type="button"
            aria-label={`Close ${title} panel`}
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="flex-1 px-5 py-4">{children}</div>
    </article>
  );
}
```

```tsx
// components/workspace/empty-workspace-state.tsx
export function EmptyWorkspaceState() {
  return (
    <div className="flex h-full min-h-[24rem] items-center justify-center rounded-[32px] border border-dashed border-slate-300 bg-white/70 p-8 text-center">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">No panels open</h2>
        <p className="mt-2 text-sm text-slate-500">
          Reopen a panel from the left sidebar to continue.
        </p>
      </div>
    </div>
  );
}
```

```css
/* app/globals.css */
@import "tailwindcss";

:root {
  color-scheme: light;
}

body {
  min-height: 100vh;
  background: rgb(241 245 249);
  color: rgb(15 23 42);
}

@layer components {
  .workspace-sidebar-button {
    @apply flex w-full flex-col items-center gap-1 rounded-2xl px-2 py-3 text-xs font-medium transition-all duration-200 ease-out;
  }

  .workspace-panel {
    @apply rounded-[28px] border border-slate-200 bg-white shadow-sm transition-[opacity,transform,width] duration-300 ease-out;
  }
}
```

- [ ] **Step 4: Run the primitive tests again**

Run:

```bash
npm run test -- tests/components/sidebar-nav.test.tsx
```

Expected:

```text
PASS  tests/components/sidebar-nav.test.tsx
```

- [ ] **Step 5: Commit the shared UI primitives**

```bash
git add app/globals.css components/workspace tests/components/sidebar-nav.test.tsx
git commit -m "feat: add workspace sidebar and panel primitives"
```

## Task 5: Implement the Sortable Desktop Layout

**Files:**
- Create: `components/workspace/sortable-panel-card.tsx`, `components/workspace/desktop-panel-layout.tsx`, `tests/components/desktop-panel-layout.test.tsx`
- Test: `tests/components/desktop-panel-layout.test.tsx`

- [ ] **Step 1: Write failing tests for desktop drag event mapping and render order**

```tsx
// tests/components/desktop-panel-layout.test.tsx
import { render, screen } from '@testing-library/react';
import {
  DesktopPanelLayout,
  handleDesktopDragEnd,
} from '@/components/workspace/desktop-panel-layout';
import { panelRegistry } from '@/lib/workspace/panel-registry';

describe('DesktopPanelLayout', () => {
  it('maps drag end events to reorder calls', () => {
    const onReorderPanels = vi.fn();

    handleDesktopDragEnd(
      {
        active: { id: 'chat' },
        over: { id: 'map' },
      } as never,
      onReorderPanels,
    );

    expect(onReorderPanels).toHaveBeenCalledWith('chat', 'map');
  });

  it('renders open panels in the provided order', () => {
    render(
      <DesktopPanelLayout
        panels={panelRegistry.filter((panel) => panel.id !== 'music')}
        onClosePanel={vi.fn()}
        onReorderPanels={vi.fn()}
      />,
    );

    expect(
      screen.getAllByRole('article').map((panel) => panel.textContent),
    ).toEqual([
      expect.stringContaining('Map'),
      expect.stringContaining('Chat'),
    ]);
  });
});
```

- [ ] **Step 2: Run the desktop layout test to verify it fails**

Run:

```bash
npm run test -- tests/components/desktop-panel-layout.test.tsx
```

Expected:

```text
FAIL  tests/components/desktop-panel-layout.test.tsx
Error: Failed to resolve import "@/components/workspace/desktop-panel-layout"
```

- [ ] **Step 3: Implement `dnd-kit` sorting for desktop**

```tsx
// components/workspace/sortable-panel-card.tsx
'use client';

import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import type { PanelDefinition } from '@/lib/workspace/types';
import { PanelCard } from '@/components/workspace/panel-card';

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
```

```tsx
// components/workspace/desktop-panel-layout.tsx
'use client';

import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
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
        <div className="flex h-full gap-4">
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
```

- [ ] **Step 4: Run the desktop layout tests**

Run:

```bash
npm run test -- tests/components/desktop-panel-layout.test.tsx
```

Expected:

```text
PASS  tests/components/desktop-panel-layout.test.tsx
```

- [ ] **Step 5: Commit the desktop sortable layout**

```bash
git add components/workspace/sortable-panel-card.tsx components/workspace/desktop-panel-layout.tsx tests/components/desktop-panel-layout.test.tsx
git commit -m "feat: add sortable desktop panel layout"
```

## Task 6: Build Tablet and Mobile Layouts and Compose the Workspace Shell

**Files:**
- Create: `components/workspace/tablet-panel-layout.tsx`, `components/workspace/mobile-panel-layout.tsx`, `components/workspace/workspace-shell.tsx`, `tests/components/mobile-panel-layout.test.tsx`, `tests/components/workspace-shell.test.tsx`
- Modify: `app/page.tsx`
- Test: `tests/components/mobile-panel-layout.test.tsx`, `tests/components/workspace-shell.test.tsx`

- [ ] **Step 1: Write failing tests for mobile swipe behavior and shell empty-state branching**

```tsx
// tests/components/mobile-panel-layout.test.tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { MobilePanelLayout } from '@/components/workspace/mobile-panel-layout';
import { panelRegistry } from '@/lib/workspace/panel-registry';

describe('MobilePanelLayout', () => {
  it('activates the next open panel on a left swipe', () => {
    const onActivatePanel = vi.fn();

    render(
      <MobilePanelLayout
        panels={panelRegistry}
        activePanelId="map"
        onActivatePanel={onActivatePanel}
        onClosePanel={vi.fn()}
      />,
    );

    const surface = screen.getByTestId('mobile-panel-layout');

    fireEvent.touchStart(surface, {
      touches: [{ clientX: 240 }],
    });
    fireEvent.touchEnd(surface, {
      changedTouches: [{ clientX: 40 }],
    });

    expect(onActivatePanel).toHaveBeenCalledWith('music');
  });
});
```

```tsx
// tests/components/workspace-shell.test.tsx
import { render, screen } from '@testing-library/react';
import { WorkspaceShell } from '@/components/workspace/workspace-shell';

vi.mock('@/lib/workspace/use-layout-mode', () => ({
  useLayoutMode: () => 'mobile',
}));

vi.mock('@/lib/workspace/use-workspace-state', () => ({
  useWorkspaceState: () => ({
    hydrated: true,
    snapshot: {
      panelOrder: ['map', 'music', 'chat'],
      closedPanelIds: ['map', 'music', 'chat'],
      activePanelId: null,
    },
    openPanelIds: [],
    hasOpenPanels: false,
    togglePanel: vi.fn(),
    activatePanel: vi.fn(),
    reorderPanels: vi.fn(),
  }),
}));

describe('WorkspaceShell', () => {
  it('renders the empty state when all panels are closed', () => {
    render(<WorkspaceShell />);

    expect(
      screen.getByRole('heading', { name: /no panels open/i }),
    ).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the layout tests to verify they fail**

Run:

```bash
npm run test -- tests/components/mobile-panel-layout.test.tsx tests/components/workspace-shell.test.tsx
```

Expected:

```text
FAIL  tests/components/mobile-panel-layout.test.tsx
Error: Failed to resolve import "@/components/workspace/mobile-panel-layout"

FAIL  tests/components/workspace-shell.test.tsx
Error: Failed to resolve import "@/components/workspace/workspace-shell"
```

- [ ] **Step 3: Implement the responsive layouts and compose the page shell**

```tsx
// components/workspace/tablet-panel-layout.tsx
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
```

```tsx
// components/workspace/mobile-panel-layout.tsx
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
```

```tsx
// components/workspace/workspace-shell.tsx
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
```

```tsx
// app/page.tsx
import { WorkspaceShell } from '@/components/workspace/workspace-shell';

export default function HomePage() {
  return <WorkspaceShell />;
}
```

- [ ] **Step 4: Run the layout and shell tests**

Run:

```bash
npm run test -- tests/components/mobile-panel-layout.test.tsx tests/components/workspace-shell.test.tsx
```

Expected:

```text
PASS  tests/components/mobile-panel-layout.test.tsx
PASS  tests/components/workspace-shell.test.tsx
```

- [ ] **Step 5: Commit the responsive shell composition**

```bash
git add app/page.tsx components/workspace tests/components/mobile-panel-layout.test.tsx tests/components/workspace-shell.test.tsx
git commit -m "feat: add responsive workspace shell"
```

## Task 7: Add Page-Level Persistence Coverage and Run Final Verification

**Files:**
- Create: `tests/app/workspace-page.test.tsx`
- Modify: `components/workspace/sidebar-nav.tsx`, `components/workspace/workspace-shell.tsx`, `app/globals.css`
- Test: `tests/app/workspace-page.test.tsx`

- [ ] **Step 1: Write the failing page-level persistence smoke test**

```tsx
// tests/app/workspace-page.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import HomePage from '@/app/page';
import { WORKSPACE_STORAGE_KEY } from '@/lib/workspace/constants';

describe('workspace page persistence', () => {
  it('restores sidebar order from persisted state', async () => {
    window.localStorage.setItem(
      WORKSPACE_STORAGE_KEY,
      JSON.stringify({
        panelOrder: ['chat', 'map', 'music'],
        closedPanelIds: ['music'],
        activePanelId: 'chat',
      }),
    );

    render(<HomePage />);

    await waitFor(() => {
      expect(
        screen
          .getAllByRole('button', { name: /toggle .* panel/i })
          .map((button) => button.textContent?.trim()),
      ).toEqual(['Chat', 'Map', 'Music']);
    });
  });
});
```

- [ ] **Step 2: Run the page-level smoke test to verify it fails**

Run:

```bash
npm run test -- tests/app/workspace-page.test.tsx
```

Expected:

```text
FAIL  tests/app/workspace-page.test.tsx
AssertionError: expected [ 'Map', 'Music', 'Chat' ] to deeply equal [ 'Chat', 'Map', 'Music' ]
```

- [ ] **Step 3: Keep ordering stable during hydration and make sidebar labels test-safe**

```tsx
// components/workspace/workspace-shell.tsx (keep hydration gating and stable ordering)
const orderedPanels = useMemo(
  () => snapshot.panelOrder.map((panelId) => panelRegistryById[panelId]),
  [snapshot.panelOrder],
);
```

```tsx
// components/workspace/sidebar-nav.tsx (make labels stable for page tests)
<span className="leading-tight">{panel.title}</span>
```

```css
/* app/globals.css (final polish for open/close and drag motion) */
@layer components {
  .workspace-panel {
    @apply rounded-[28px] border border-slate-200 bg-white shadow-sm transition-[opacity,transform,width,box-shadow] duration-300 ease-out;
  }
}
```

- [ ] **Step 4: Run the full quality gate**

Run:

```bash
npm run test
npm run lint
npm run build
```

Expected:

```text
All tests passed
Lint completed with 0 warnings
Next.js production build completed successfully
```

- [ ] **Step 5: Commit the finished shell**

```bash
git add .
git commit -m "feat: finish workspace shell demo"
```

## Self-Review Checklist

- Spec coverage:
  - fixed sidebar and synced ordering are covered in Tasks 4, 5, and 6
  - desktop drag sorting is covered in Task 5
  - tablet and mobile responsive behavior are covered in Task 6
  - persistence and invalid snapshot recovery are covered in Tasks 2, 3, and 7
  - example modules are covered in Task 3
  - empty state is covered in Tasks 4 and 6
  - motion polish is covered in Tasks 4 and 7
- Placeholder scan:
  - no `TODO`, `TBD`, or “implement later” markers remain
- Type consistency:
  - `PanelId`, `WorkspaceSnapshot`, `togglePanel`, `activatePanel`, and `reorderPanels` are used consistently across tasks
