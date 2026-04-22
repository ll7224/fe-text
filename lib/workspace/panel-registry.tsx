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
