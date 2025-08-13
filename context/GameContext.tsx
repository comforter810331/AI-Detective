import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';
import { type Language, type GameMode, type GameState, type Story, type Player, type ChatMessage, type Clue } from '../types';
import { generateInitialStory, getNpcResponse, triggerRandomEvent, getChiefHint } from '../services/geminiService';
import { INITIAL_SCORE, INCORRECT_ACCUSATION_PENALTY, RANDOM_EVENT_PENALTY, RANDOM_EVENT_TRIGGERS, CHIEF_HINT_THRESHOLDS } from '../constants';

interface GameContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  gameMode: GameMode;
  setGameMode: (mode: GameMode) => void;
  numPlayers: number;
  setNumPlayers: (num: number) => void;
  gameState: GameState;
  story: Story | null;
  players: Player[];
  setPlayers: (players: Player[]) => void;
  activePlayerIndex: number;
  totalQuestions: number;
  messages: ChatMessage[];
  clues: Clue[];
  startGame: () => Promise<void>;
  askNpc: (npcId: string, question: string) => Promise<void>;
  accuseSuspects: (suspectIds: string[]) => Promise<{correct: boolean, feedback: string}>;
  resetGame: () => void;
  latestEvent: string | null;
  clearLatestEvent: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>('en');
  const [gameMode, setGameMode] = useState<GameMode>('single');
  const [gameState, setGameState] = useState<GameState>('setup');
  const [story, setStory] = useState<Story | null>(null);
  const [players, setPlayers] = useState<Player[]>([{ id: 1, name: 'Player 1', score: INITIAL_SCORE }]);
  const [numPlayers, setNumPlayers] = useState(2);
  const [activePlayerIndex, setActivePlayerIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [clues, setClues] = useState<Clue[]>([]);
  const [accusationCount, setAccusationCount] = useState(0);
  const [latestEvent, setLatestEvent] = useState<string | null>(null);

  const clearLatestEvent = () => setLatestEvent(null);

  const resetGame = () => {
    setGameState('setup');
    setStory(null);
    setPlayers([{ id: 1, name: 'Player 1', score: INITIAL_SCORE }]);
    setNumPlayers(2);
    setActivePlayerIndex(0);
    setTotalQuestions(0);
    setMessages([]);
    setClues([]);
    setAccusationCount(0);
    setLatestEvent(null);
  };

  const startGame = useCallback(async () => {
    setGameState('loading');
    try {
      const newStory = await generateInitialStory(lang);
      setStory(newStory);
      setGameState('playing');
      const initialPlayers = gameMode === 'single'
        ? [{ id: 1, name: 'Player 1', score: INITIAL_SCORE }]
        : Array.from({ length: numPlayers }, (_, i) => ({ id: i + 1, name: `Player ${i + 1}`, score: INITIAL_SCORE }));
      setPlayers(initialPlayers);
    } catch (error) {
      console.error("Failed to start game:", error);
      alert("Error generating story. Please check your API Key and try again.");
      resetGame();
    }
  }, [lang, gameMode, numPlayers]);

  const handleNextTurn = () => {
    if (gameMode === 'multi') {
      setActivePlayerIndex((prevIndex) => (prevIndex + 1) % players.length);
    }
  };

  const askNpc = useCallback(async (npcId: string, question: string) => {
    if (!story) return;

    const newTotalQuestions = totalQuestions + 1;
    setTotalQuestions(newTotalQuestions);

    const playerMessage: ChatMessage = { id: `msg-${Date.now()}`, npcId, sender: 'player', text: question };
    setMessages(prev => [...prev, playerMessage]);
    
    // Check for random event
    if (RANDOM_EVENT_TRIGGERS.includes(newTotalQuestions)) {
        const eventUpdates = await triggerRandomEvent(story, lang);
        const eventDescription = eventUpdates.find(u => u.npcId === 'system-event')?.update || "A new event occurred!";
        
        setLatestEvent(eventDescription);

        const updatedNpcs = story.npcs.map(npc => {
            const update = eventUpdates.find(u => u.npcId === npc.id);
            if (update) {
                const newStoryUpdate = [npc.storyUpdate, update.update].filter(Boolean).join('\n---\n');
                return { ...npc, storyUpdate: newStoryUpdate };
            }
            return npc;
        });
        setStory(prev => prev ? { ...prev, npcs: updatedNpcs } : null);

        // Deduct points for event
        setPlayers(prev => prev.map(p => ({ ...p, score: p.score - RANDOM_EVENT_PENALTY })));
    }

    const npc = story.npcs.find(n => n.id === npcId);
    if (!npc) return;
    
    const conversationHistory = messages.filter(m => m.npcId === npcId);
    const responseText = await getNpcResponse(story, npc, question, conversationHistory, lang);

    const npcMessage: ChatMessage = { id: `msg-${Date.now()}-res`, npcId, sender: 'npc', text: responseText };
    setMessages(prev => [...prev, npcMessage]);

    const newClue: Clue = { id: `clue-${Date.now()}`, npcId, text: `Q: ${question}\nA: ${responseText}` };
    setClues(prev => [...prev, newClue]);

    handleNextTurn();
  }, [story, totalQuestions, messages, lang, gameMode, players.length]);

  const accuseSuspects = useCallback(async (suspectIds: string[]): Promise<{correct: boolean, feedback: string}> => {
    if (!story) return {correct: false, feedback: "Error: Story not loaded."};

    const culprits = story.npcs.filter(n => n.isCulprit).map(n => n.id);
    const isCorrect = culprits.length === suspectIds.length && culprits.every(id => suspectIds.includes(id));
    
    if (isCorrect) {
      setGameState('ended');
      const culpritNames = story.npcs.filter(n => n.isCulprit).map(n => n.name).join(', ');
      const feedback = lang === 'zh' ? `正確！犯人就是 ${culpritNames}。案件結束了！` : `Correct! The culprit(s) were ${culpritNames}. Case closed!`;
      return { correct: true, feedback };
    } else {
      // Incorrect accusation logic
      const newAccusationCount = accusationCount + 1;
      setAccusationCount(newAccusationCount);
      
      setPlayers(prev => prev.map((player, index) => 
        index === activePlayerIndex 
          ? { ...player, score: player.score - INCORRECT_ACCUSATION_PENALTY }
          : player
      ));
      
      let feedback = lang === 'zh' ? '不對，你的推理似乎有誤。再多收集一些線索吧。' : 'That is not correct. Your theory has some holes. Keep investigating.';

      // Check for hint
      if (CHIEF_HINT_THRESHOLDS.includes(newAccusationCount)) {
        try {
            const hint = await getChiefHint(story, lang);
            feedback += `\n\n${lang === 'zh' ? '局長悄悄說：' : 'The Chief quietly adds:'} "${hint}"`;
        } catch (error) {
            console.error("Failed to get chief's hint:", error);
        }
      }

      handleNextTurn();
      return { correct: false, feedback };
    }
  }, [story, lang, activePlayerIndex, players, accusationCount]);

  const value = {
    lang, setLang, gameMode, setGameMode, numPlayers, setNumPlayers, gameState, story, players, setPlayers, activePlayerIndex, totalQuestions, messages, clues, startGame, askNpc, accuseSuspects, resetGame, latestEvent, clearLatestEvent
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGame = (): GameContextType => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};