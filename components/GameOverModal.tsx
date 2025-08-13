import React from 'react';
import { useGame } from '../context/GameContext';
import { TRANSLATIONS } from '../constants';

const GameOverModal: React.FC = () => {
    const { lang, players, story, resetGame } = useGame();
    const T = TRANSLATIONS[lang];

    const culpritNames = story?.npcs.filter(n => n.isCulprit).map(n => n.name).join(', ') || '';

    return (
        <div className="fixed inset-0 bg-black bg-opacity-85 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 max-w-3xl w-full text-left border border-green-500/30 flex flex-col" style={{maxHeight: '90vh'}}>
                <div className="flex-shrink-0">
                    <h2 className="text-4xl font-bold text-green-400 mb-2 text-center">{T.gameOver}</h2>
                    <p className="text-lg text-gray-300 mb-4 text-center">{T.culpritsWere}: <span className="font-bold text-white">{culpritNames}</span></p>

                    <div className="mb-6">
                        <h3 className="text-xl font-semibold text-cyan-300 mb-3 text-center">{T.finalScores}</h3>
                        <div className="flex justify-center flex-wrap gap-4">
                            {players.map(player => (
                                <div key={player.id} className="text-center bg-gray-700/50 p-3 rounded-lg">
                                    <span className="font-bold text-white block">{T.player} {player.id}</span>
                                    <span className="text-2xl font-mono text-green-400">{player.score}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <h3 className="text-2xl font-semibold text-yellow-300 mb-3 text-center border-t border-gray-700 pt-4">{T.fullStory}</h3>
                </div>

                <div className="flex-grow overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                  {story?.npcs.map(npc => (
                    <div key={npc.id} className={`p-4 rounded-lg border ${npc.isCulprit ? 'bg-red-900/20 border-red-700/50' : 'bg-gray-900/50 border-gray-700/50'}`}>
                      <h4 className="text-lg font-bold text-white">{npc.name} {npc.isCulprit && <span className="text-sm font-normal text-red-400">{T.culpritTag}</span>}</h4>
                      <p className="text-sm text-gray-400 italic mb-2">{npc.background}</p>
                      <p className="text-gray-300"><span className="font-semibold text-yellow-400">{T.secretRole}:</span> {npc.secretRole}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 text-center flex-shrink-0">
                  <button
                      onClick={resetGame}
                      className="w-full max-w-xs mx-auto bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg text-lg transition-transform transform hover:scale-105"
                  >
                      {T.playAgain}
                  </button>
                </div>
            </div>
        </div>
    );
};

export default GameOverModal;