import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { TRANSLATIONS } from '../constants';
import StoryDisplay from './StoryDisplay';
import NpcCard from './NpcCard';
import ChiefCard from './ChiefCard';
import Scoreboard from './Scoreboard';
import GameOverModal from './GameOverModal';
import ClueVault from './ClueVault';
import EventNotificationModal from './EventNotificationModal';
import { BackIcon, JournalIcon } from './icons/SvgIcons';

const GameScreen: React.FC = () => {
  const { story, gameState, resetGame, lang, latestEvent, clearLatestEvent } = useGame();
  const T = TRANSLATIONS[lang];
  const [isClueVaultVisible, setIsClueVaultVisible] = useState(false);

  if (!story) {
    return <div>{T.loading}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <Scoreboard />
        <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
          <button
            onClick={() => setIsClueVaultVisible(true)}
            className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            title={T.clueVault}
          >
            <JournalIcon className="w-5 h-5" />
            <span className="hidden sm:inline">{T.clueVault}</span>
          </button>
          <button
            onClick={resetGame}
            className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
          >
            <BackIcon className="w-5 h-5" />
            <span className="hidden sm:inline">{T.backToMenu}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Story */}
        <div className="lg:col-span-1 space-y-6">
          <StoryDisplay />
        </div>

        {/* Middle Column: NPCs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
            <h2 className="text-2xl font-bold text-cyan-300 mb-4">{T.npcs}</h2>
            <div className="space-y-4">
              {story.npcs.map(npc => (
                <NpcCard key={npc.id} npc={npc} />
              ))}
            </div>
          </div>
          <ChiefCard />
        </div>
      </div>
      
      {gameState === 'ended' && <GameOverModal />}
      <ClueVault isVisible={isClueVaultVisible} onClose={() => setIsClueVaultVisible(false)} />
      {latestEvent && (
        <EventNotificationModal 
          eventText={latestEvent}
          onClose={clearLatestEvent}
        />
      )}
    </div>
  );
};

export default GameScreen;