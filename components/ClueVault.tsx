import React, { useMemo } from 'react';
import { useGame } from '../context/GameContext';
import { TRANSLATIONS } from '../constants';
import { Clue } from '../types';
import { BotIcon, UserIcon } from './icons/SvgIcons';

interface ClueVaultProps {
  isVisible: boolean;
  onClose: () => void;
}

interface GroupedClues {
    [npcId: string]: {
        npcName: string;
        clues: Clue[];
    }
}

const ClueVault: React.FC<ClueVaultProps> = ({ isVisible, onClose }) => {
  const { lang, clues, story } = useGame();
  const T = TRANSLATIONS[lang];

  const groupedClues = useMemo(() => {
    if (!story) return {};
    return clues.reduce<GroupedClues>((acc, clue) => {
      const npc = story.npcs.find(n => n.id === clue.npcId);
      if (!npc) return acc;

      if (!acc[clue.npcId]) {
        acc[clue.npcId] = {
            npcName: npc.name,
            clues: []
        };
      }
      acc[clue.npcId].clues.push(clue);
      return acc;
    }, {});
  }, [clues, story]);

  if (!isVisible) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-800 rounded-lg shadow-xl p-6 max-w-2xl w-full border border-yellow-500/30 flex flex-col"
        onClick={e => e.stopPropagation()}
        style={{ maxHeight: '90vh' }}
      >
        <h2 className="text-2xl font-bold text-yellow-400 mb-4 flex-shrink-0">{T.clueVault}</h2>
        <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar space-y-4">
          {Object.keys(groupedClues).length === 0 ? (
            <p className="text-gray-400 text-center py-8">No clues gathered yet. Start asking questions!</p>
          ) : (
            Object.entries(groupedClues).map(([npcId, data]) => (
                <div key={npcId} className="bg-gray-900/50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-cyan-300 mb-3">{data.npcName}</h3>
                    <div className="space-y-3">
                        {data.clues.map(clue => {
                            const [question, answer] = clue.text.split('\nA: ');
                            const qText = question.replace('Q: ', '');
                            return (
                                <div key={clue.id} className="text-sm border-t border-gray-700 pt-3 first:pt-0 first:border-none">
                                    <div className="flex items-start gap-2">
                                        <UserIcon className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                                        <p className="text-gray-300">{qText}</p>
                                    </div>
                                    <div className="flex items-start gap-2 mt-1">
                                        <BotIcon className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                                        <p className="text-gray-100 italic">{answer || '...'}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))
          )}
        </div>
        <div className="mt-6 text-right flex-shrink-0">
          <button
            onClick={onClose}
            className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            {T.close}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClueVault;