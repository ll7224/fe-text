import {
  ChatBubbleBottomCenterIcon,
  MapIcon,
  MusicalNoteIcon,
} from '@heroicons/react/24/outline';
import { DEFAULT_PANEL_ORDER } from '@/lib/workspace/constants';
import { ExampleChatPanel } from '@/components/workspace/panels/example-chat-panel';
import { ExampleMapPanel } from '@/components/workspace/panels/example-map-panel';
import { ExampleMusicPanel } from '@/components/workspace/panels/example-music-panel';
import type { PanelDefinition, PanelId } from '@/lib/workspace/types';

export const panelRegistryById = {
  map: {
    id: 'map',
    title: 'Map',
    icon: MapIcon,
    defaultOpen: true,
    Component: ExampleMapPanel,
    summary: 'Lightweight route and places placeholder',
  },
  music: {
    id: 'music',
    title: 'Music',
    icon: MusicalNoteIcon,
    defaultOpen: true,
    Component: ExampleMusicPanel,
    summary: 'Playlist and current track placeholder',
  },
  chat: {
    id: 'chat',
    title: 'Chat',
    icon: ChatBubbleBottomCenterIcon,
    defaultOpen: true,
    Component: ExampleChatPanel,
    summary: 'Conversation preview placeholder',
  },
} satisfies Record<PanelId, PanelDefinition>;

export const panelRegistry: PanelDefinition[] = DEFAULT_PANEL_ORDER.map(
  (panelId) => panelRegistryById[panelId],
);
