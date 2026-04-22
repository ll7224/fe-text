import type { ComponentType, SVGProps } from 'react';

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
