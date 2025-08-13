
export type Language = 'en' | 'zh';
export type GameMode = 'single' | 'multi';
export type GameState = 'setup' | 'playing' | 'ended' | 'loading';

export interface NPC {
  id: string;
  name: string;
  background: string;
  isCulprit: boolean;
  secretRole: string;
  storyUpdate?: string;
}

export interface Story {
  background: string;
  culpritCount: number;
  npcs: NPC[];
}

export interface Player {
  id: number;
  name: string;
  score: number;
}

export interface ChatMessage {
  id: string;
  npcId: string;
  sender: 'player' | 'npc' | 'system';
  text: string;
}

export interface Clue {
    id: string;
    npcId: string;
    text: string;
}
