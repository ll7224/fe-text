# Workspace Shell Design

**Date:** 2026-04-22  
**Status:** Approved for planning  
**Scope:** Reusable frontend shell for a panel-based workspace demo

## Summary

Build a reusable workspace shell with `Next.js`, `Tailwind CSS`, and `dnd-kit`.
The first release is a frontend shell, not a full product. It should present a fixed left sidebar and a right-side panel workspace with three example modules: `Map`, `Music`, and `Chat`.

The shell must support:
- panel open and close from both sidebar and panel header
- horizontal drag sorting for open panels on larger screens
- synced ordering between the sidebar and the workspace
- hybrid responsive behavior across desktop, tablet, and mobile
- local persistence for order, open state, and last active panel
- light example content inside each panel to express intent without real business integrations

This version should feel polished enough to demo while keeping the core architecture reusable for future modules.

## Product Intent

This project is a reusable workspace foundation first, and a polished demo second.
The current `Map`, `Music`, and `Chat` panels are example modules only. The layout system, state model, and interaction rules should not depend on these three names.

The goal is to produce a shell that can later grow into a broader tool workspace by registering additional panels without rewriting core layout logic.

## Goals

- Create a reusable panel workspace foundation rather than a page-specific demo
- Keep the left navigation fixed while the right workspace adapts to screen width
- Make panel interactions feel deliberate and natural
- Preserve user choices locally across refreshes
- Keep example panel content light, readable, and easy to replace later

## Non-Goals

- No real map, music, or chat service integrations
- No freeform panel resizing
- No nested layouts, panel groups, or docking modes
- No account-backed sync
- No URL-based sharable layouts
- No mobile drag sorting in v1

## Recommended Approach

Use a "workspace core + example panel modules" architecture.

Two layers define the system:

1. `Workspace Shell`
   - Owns layout, state, responsiveness, drag ordering, persistence, and shared interaction rules
2. `Panel Modules`
   - Register metadata and render light example content
   - Do not own global layout behavior

This is preferred over a page-local implementation because future panels should plug into the shell without forcing a rewrite of ordering, persistence, or responsive logic.

## Architecture

### Core Structure

- `WorkspaceShell`
  - Top-level page shell
  - Composes the sidebar and the active workspace viewport
- `panelRegistry`
  - Declarative list of available panels
  - Defines `id`, `title`, `icon`, default open state, and render content
- `useWorkspaceState`
  - Central source of truth for panel order, open state, active panel, and persistence
- `SidebarNav`
  - Fixed left rail
  - Renders the same ordered panel list used by the workspace
  - Toggles panels and indicates active or closed state
- `DesktopPanelLayout`
  - Horizontal sortable layout for open panels on desktop
- `TabletPanelLayout`
  - Horizontally scrollable strip for medium widths
- `MobilePanelLayout`
  - Single active panel view for narrow widths
- `PanelCard`
  - Shared panel frame with title, close button, and content slot
- `ExamplePanelMap`, `ExamplePanelMusic`, `ExamplePanelChat`
  - Lightweight module content components

### Design Boundary

The shell knows:
- which panels exist
- their order
- whether they are open
- which one is active
- how they should render at each breakpoint

Individual panel modules know:
- their title and icon
- their sample content
- optional presentational hints such as preferred width

This boundary keeps future module replacement simple.

## State Model

The shell should use one shared state model for every breakpoint.

### Canonical State

- `panelOrder: string[]`
  - Full ordered list of all registered panels
- `closedPanelIds: string[]`
  - Tracks which panels are currently closed
- `activePanelId: string | null`
  - Current focus panel, mainly used for mobile and sidebar highlighting
- `hydrated: boolean`
  - Indicates whether client-side persisted state has been restored

### Derived State

- `openPanels`
  - `panelOrder` filtered to exclude closed panels
- `hasOpenPanels`
  - Whether the workspace should render panels or an empty state
- `layoutMode`
  - Derived from viewport width as `desktop`, `tablet`, or `mobile`

### Persistence

Persist only:
- `panelOrder`
- `closedPanelIds`
- `activePanelId`

Do not persist:
- temporary drag state
- viewport breakpoint
- animation state

Persisting only stable user preferences keeps recovery practical without making hydration fragile.

## Interaction Rules

### Panel Ordering

- Only open panels participate in desktop drag sorting
- A drag reorder updates `panelOrder`
- The sidebar uses the same ordering source, so its icon order updates with the workspace
- Closed panels keep their position in `panelOrder`
- Reopening a panel restores it to its prior relative position rather than appending it to the end

### Panel Toggle Behavior

- Clicking a sidebar icon toggles that panel open or closed
- Clicking the panel `X` closes that panel
- Closed panels remain visible in the sidebar with a muted inactive appearance
- Reopening a panel restores the panel in place and makes it visible in the workspace again

### Active Panel Behavior

- On mobile, `activePanelId` decides which panel is shown
- On desktop and tablet, `activePanelId` can still inform sidebar emphasis, but all open panels remain visible
- If the active panel becomes invalid because it is closed or removed, fallback to the first open panel
- If no panels remain open, `activePanelId` becomes `null`

## Responsive Behavior

Use one shell with three presentation modes.

### Breakpoint Rules

- `desktop`: `>= 1024px`
- `tablet`: `>= 768px` and `< 1024px`
- `mobile`: `< 768px`

These ranges should map to Tailwind breakpoints so layout decisions stay predictable during implementation.

### Desktop

- Left sidebar remains fixed
- Open panels render side by side in the workspace
- Panels are sortable by dragging their header area
- Multi-panel collaboration is the main mental model

### Tablet

- Left sidebar remains fixed
- Open panels render in a horizontally scrollable row
- Panels can visually compress while retaining card structure
- Users can swipe or scroll sideways to inspect more than one open panel
- The interface should still feel like a workspace, not a single-view app

### Mobile

- Left sidebar remains fixed
- Only the active open panel is displayed at a time
- Users can switch by sidebar tap and by horizontal swipe between open panels
- If the current panel closes, focus moves to the next available open panel
- If all panels close, the workspace shows an explicit empty state

### Responsive Principle

Avoid highly complex shared-layout animations between modes.
The goal is natural transitions, not cinematic transformations.

## Drag and Motion Design

### Drag Trigger

- Dragging begins from the panel header area only
- Panel body interactions should not accidentally trigger drag behavior

### Drag Feedback

During drag:
- the dragged panel lifts slightly
- the shadow becomes more prominent
- neighboring panels move smoothly to make room

After drop:
- the panel settles into place with a short easing animation
- the sidebar reorders smoothly after the drop completes rather than trying to mirror every drag frame

### Open and Close Motion

- Closing a panel should fade and contract rather than disappear instantly
- Reopening should restore the panel calmly in its saved position
- Sidebar icons should animate between active and muted states without becoming non-interactive

### Motion Restraint

Do not add:
- complex shared-layout morph animations across breakpoints
- high-physics bounce effects
- synchronized drag previews between sidebar and workspace in v1

## Example Panel Content

The example modules should communicate intent with light, static or semi-static content.
Use Heroicons for the first release:
- `MapIcon`
- `MusicalNoteIcon`
- `ChatBubbleBottomCenterIcon`
- `XMarkIcon`

### Map

- Title and icon
- Light placeholder region or status block
- A few sample location items or tags
- No real map SDK

### Music

- Title and icon
- Simple playlist or track list
- Clear selected or highlighted item state
- No real playback engine

### Chat

- Title and icon
- Light thread preview or short message list
- Clear empty or idle presentation
- No real messaging backend

These modules should feel coherent enough for a demo without becoming product commitments.

## Error Handling and Recovery

The shell should fail safe and fall back to usable defaults.

- If persisted state cannot be parsed, revert to default layout
- If persisted order references unknown panels, filter invalid ids out
- If `activePanelId` is invalid, choose the first open panel
- If drag completion does not yield a valid destination, keep the original order
- If all panels are closed, render an empty state with guidance to reopen from the sidebar
- Client-only state restoration must avoid hydration mismatch and obvious layout flash

## Testing Strategy

### State Tests

Test the workspace state logic for:
- open and close behavior
- drag reorder behavior
- reopening into preserved order
- active panel fallback behavior
- persistence load and reset behavior

### UI Interaction Tests

Test key UI flows for:
- sidebar toggling panels
- closing from panel headers
- synced order between sidebar and workspace
- mobile active panel rendering

### Manual Verification

Verify by hand:
- desktop multi-panel layout
- tablet horizontal browsing
- mobile single-panel focus
- persistence after refresh
- empty-state behavior
- motion quality with no major jumps or flicker

## MVP Boundaries

### Included in v1

- Next.js shell page
- Tailwind styling
- dnd-kit header-based horizontal panel sorting on larger screens
- fixed left sidebar
- three example panels
- synced sidebar and workspace ordering
- panel open and close behavior
- local persistence
- hybrid responsive layout
- basic empty state
- polished but restrained motion

### Excluded from v1

- real business data
- panel resizing
- advanced docking
- authenticated persistence
- URL-sharing
- mobile drag sorting

## Acceptance Criteria

The first version is complete when all of the following are true:

- The left sidebar stays fixed while the workspace adapts to width
- Sidebar icon order always matches the panel order source of truth
- Open desktop panels can be reordered by dragging their headers horizontally
- Drag drop finishes with natural movement and no abrupt jumps
- Closing a panel removes it from the workspace and mutes its sidebar icon
- Reopening a panel restores it to its saved order position
- Desktop shows multiple panels side by side
- Tablet allows horizontal browsing of multiple open panels
- Mobile shows one active panel at a time and supports switching between open panels
- Refresh restores panel order, open state, and last active panel
- When all panels are closed, the workspace shows a clear empty state
- Each example panel contains light content that communicates purpose
- Core workspace state has baseline automated test coverage

## Implementation Notes for Planning

The next planning step should preserve these constraints:

- Keep shell state centralized
- Keep panel modules replaceable
- Separate desktop and mobile layout rendering to reduce conditional complexity
- Reuse the same canonical state across every breakpoint
- Treat animation polish as part of the feature, not post-processing

This spec is intentionally scoped as one implementation track: build the workspace shell foundation and prove it with three sample modules.
