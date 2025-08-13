import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { TRANSLATIONS } from '../constants';
import { LoadingIcon } from './icons/SvgIcons';

const ChiefCard: React.FC = () => {
  const { lang, story, accuseSuspects, activePlayerIndex, players, gameMode } = useGame();
  const T = TRANSLATIONS[lang];
  const [isOpen, setIsOpen] = useState(false);
  const [selectedNpcIds, setSelectedNpcIds] = useState<string[]>([]);
  const [isAccusing, setIsAccusing] = useState(false);
  const [feedback, setFeedback] = useState('');

  if (!story) return null;

  const isMyTurn = gameMode === 'single' || players[activePlayerIndex]?.id === players.find(p => p.id === (activePlayerIndex + 1))?.id;

  const handleToggleNpc = (npcId: string) => {
    setSelectedNpcIds(prev =>
      prev.includes(npcId) ? prev.filter(id => id !== npcId) : [...prev, npcId]
    );
  };

  const handleAccuse = async () => {
    if (selectedNpcIds.length === 0 || !isMyTurn) return;
    setIsAccusing(true);
    setFeedback('');
    const result = await accuseSuspects(selectedNpcIds);
    setFeedback(result.feedback);
    if (!result.correct) {
      setSelectedNpcIds([]);
    }
    setIsAccusing(false);
  };
  
  return (
    <div className="bg-gray-800/50 rounded-lg border border-yellow-700">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left p-4 flex justify-between items-center"
      >
        <div>
          <h3 className="text-lg font-semibold text-yellow-300">{T.policeChief}</h3>
          <p className="text-sm text-gray-400">{T.makeAccusation}</p>
        </div>
        <span className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : 'rotate-0'}`}>
          ▼
        </span>
      </button>
      {isOpen && (
        <div className="p-4 border-t border-yellow-800">
          <p className="mb-3 text-gray-300">{T.selectSuspects}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
            {story.npcs.map(npc => (
              <label key={npc.id} className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors ${selectedNpcIds.includes(npc.id) ? 'bg-red-800' : 'bg-gray-700 hover:bg-gray-600'}`}>
                <input
                  type="checkbox"
                  checked={selectedNpcIds.includes(npc.id)}
                  onChange={() => handleToggleNpc(npc.id)}
                  disabled={!isMyTurn || isAccusing}
                  className="w-4 h-4 text-red-600 bg-gray-900 border-gray-500 rounded focus:ring-red-600"
                />
                <span className="text-white font-medium">{npc.name}</span>
              </label>
            ))}
          </div>
          <button
            onClick={handleAccuse}
            disabled={!isMyTurn || isAccusing || selectedNpcIds.length === 0}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAccusing ? <LoadingIcon className="w-6 h-6 animate-spin" /> : T.accuse}
          </button>
          {feedback && (
            <div className="mt-4 p-3 bg-gray-900/70 rounded-lg border border-gray-600">
              <p className="text-center text-yellow-300 whitespace-pre-wrap">{feedback}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChiefCard;