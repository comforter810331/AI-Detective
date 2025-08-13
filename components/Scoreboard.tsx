
import React from 'react';
import { useGame } from '../context/GameContext';
import { TRANSLATIONS } from '../constants';

const Scoreboard: React.FC = () => {
  const { players, activePlayerIndex, gameMode, lang } = useGame();
  const T = TRANSLATIONS[lang];

  return (
    <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 flex-grow">
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2 space-y-2 sm:space-y-0">
        {players.map((player, index) => (
          <div
            key={player.id}
            className={`transition-all duration-300 p-2 rounded-md ${gameMode === 'multi' && index === activePlayerIndex ? 'bg-cyan-500/20 ring-2 ring-cyan-400' : ''}`}
          >
            <span className="font-bold text-white">{T.player} {player.id}: </span>
            <span className="text-lg font-mono text-green-400">{player.score}</span>
          </div>
        ))}
      </div>
      {gameMode === 'multi' && (
        <div className="mt-2 text-left">
          <p className="text-cyan-300 font-semibold">{T.turn}: {T.player} {players[activePlayerIndex].id}</p>
        </div>
      )}
    </div>
  );
};

export default Scoreboard;