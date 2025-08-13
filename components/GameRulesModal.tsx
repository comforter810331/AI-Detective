
import React from 'react';
import { useGame } from '../context/GameContext';
import { TRANSLATIONS } from '../constants';

interface GameRulesModalProps {
  isVisible: boolean;
  onClose: () => void;
}

const GameRulesModal: React.FC<GameRulesModalProps> = ({ isVisible, onClose }) => {
  const { lang } = useGame();
  const T = TRANSLATIONS[lang];

  if (!isVisible) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 rounded-lg shadow-xl p-6 max-w-lg w-full border border-cyan-500/30"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold text-cyan-400 mb-4">{T.rulesTitle}</h2>
        <div className="prose prose-invert max-w-none text-gray-300 whitespace-pre-wrap">
          {T.rulesText}
        </div>
        <div className="mt-6 text-right">
          <button
            onClick={onClose}
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            {T.close}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameRulesModal;
