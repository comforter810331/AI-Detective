
import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { TRANSLATIONS } from '../constants';
import GameRulesModal from './GameRulesModal';
import { isApiKeyConfigured } from '../services/geminiService';
import { ExclamationTriangleIcon } from './icons/SvgIcons';

const ApiKeyWarning: React.FC<{ lang: 'en' | 'zh' }> = ({ lang }) => {
    const en = {
        title: 'API Key Not Configured',
        description: 'This application requires a Google Gemini API key to function. For security, only environment variables prefixed with VITE_ are available in the browser.',
        howToFix: 'How to Fix:',
        step1: "In your development or deployment environment's settings, find the section for 'Secrets' or 'Environment Variables'.",
        step2: "Create a new secret with the exact name (the 'VITE_' prefix is important):",
        name: 'VITE_API_KEY',
        step3: "For the value, paste your Google Gemini API key.",
        step4: "Save the secret and then refresh/re-deploy the application."
    };
    const zh = {
        title: 'API 金鑰未設定',
        description: '此應用程式需要 Google Gemini API 金鑰才能運作。基於安全考量，只有以 VITE_ 為前綴的環境變數才能在瀏覽器中使用。',
        howToFix: '如何修正：',
        step1: "在您的開發或部署環境的設定中，找到「Secrets」或「Environment Variables」區塊。",
        step2: "建立一個新密鑰，名稱必須完全符合 (VITE_ 前綴非常重要)：",
        name: 'VITE_API_KEY',
        step3: "在「Value」欄位中，貼上您的 Google Gemini API 金鑰。",
        step4: "儲存密鑰，然後刷新或重新部署您的應用程式。"
    };
    const T = lang === 'zh' ? zh : en;

    return (
        <div className="max-w-lg mx-auto p-6 bg-red-900/40 rounded-2xl shadow-2xl shadow-red-500/20 border border-red-700 text-left">
            <div className="flex items-center mb-4">
                <ExclamationTriangleIcon className="w-8 h-8 text-red-400 mr-4 flex-shrink-0" />
                <h2 className="text-xl font-bold text-red-300">
                    {T.title}
                </h2>
            </div>
            <p className="text-red-200 mb-4">{T.description}</p>
            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                <h3 className="font-semibold text-white mb-2">{T.howToFix}</h3>
                <ol className="list-decimal list-inside space-y-2 text-gray-300">
                    <li>{T.step1}</li>
                    <li>{T.step2} <code className="bg-gray-700 text-yellow-300 font-mono px-2 py-1 rounded-md text-sm">{T.name}</code></li>
                    <li>{T.step3}</li>
                    <li>{T.step4}</li>
                </ol>
            </div>
        </div>
    );
};


const StartScreen: React.FC = () => {
  const { lang, setLang, gameMode, setGameMode, startGame, gameState, numPlayers, setNumPlayers } = useGame();
  const [isRulesVisible, setIsRulesVisible] = useState(false);

  const T = TRANSLATIONS[lang];

  const handleStartGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isApiKeyConfigured) return; // Extra safety
    startGame();
  };

  if (!isApiKeyConfigured) {
      return <ApiKeyWarning lang={lang} />;
  }

  if (gameState === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center text-center p-8 bg-gray-800/50 rounded-lg max-w-lg mx-auto">
        <p className="text-xl text-gray-200 mb-4">{T.generatingStory}</p>
        <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden border border-gray-600 shadow-inner">
            <div 
                className="w-1/2 h-full bg-cyan-400 rounded-full animate-slide-progress"
            />
        </div>
        <p className="mt-4 text-sm text-gray-400">{T.loadingPleaseWait}</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-8 bg-gray-800 rounded-2xl shadow-2xl shadow-cyan-500/10 border border-gray-700">
      <form onSubmit={handleStartGame}>
        <div className="space-y-6">
          {/* Language Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">{T.language}</label>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`w-full py-2 px-4 rounded-md transition-colors duration-200 ${lang === 'en' ? 'bg-cyan-500 text-white shadow-lg' : 'bg-gray-700 hover:bg-gray-600'}`}
              >
                {T.english}
              </button>
              <button
                type="button"
                onClick={() => setLang('zh')}
                className={`w-full py-2 px-4 rounded-md transition-colors duration-200 ${lang === 'zh' ? 'bg-cyan-500 text-white shadow-lg' : 'bg-gray-700 hover:bg-gray-600'}`}
              >
                {T.chinese}
              </button>
            </div>
          </div>

          {/* Game Mode Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">{T.gameMode || 'Game Mode'}</label>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setGameMode('single')}
                className={`w-full py-2 px-4 rounded-md transition-colors duration-200 ${gameMode === 'single' ? 'bg-cyan-500 text-white shadow-lg' : 'bg-gray-700 hover:bg-gray-600'}`}
              >
                {T.singlePlayer}
              </button>
              <button
                type="button"
                onClick={() => setGameMode('multi')}
                className={`w-full py-2 px-4 rounded-md transition-colors duration-200 ${gameMode === 'multi' ? 'bg-cyan-500 text-white shadow-lg' : 'bg-gray-700 hover:bg-gray-600'}`}
              >
                {T.multiPlayer}
              </button>
            </div>
          </div>
          
          {/* Player Count Selection */}
          {gameMode === 'multi' && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{T.players}</label>
              <div className="grid grid-cols-4 gap-2">
                {[2, 3, 4, 5].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setNumPlayers(count)}
                    className={`py-2 px-4 rounded-md transition-colors duration-200 text-center ${
                      numPlayers === count
                        ? 'bg-cyan-500 text-white shadow-lg'
                        : 'bg-gray-700 hover:bg-gray-600'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-col space-y-3">
          <button
            type="submit"
            className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg text-lg transition-transform transform hover:scale-105"
          >
            {T.startGame}
          </button>
          <button
            type="button"
            onClick={() => setIsRulesVisible(true)}
            className="w-full bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg transition"
          >
            {T.gameRules}
          </button>
        </div>
      </form>
      <GameRulesModal isVisible={isRulesVisible} onClose={() => setIsRulesVisible(false)} />
    </div>
  );
};

export default StartScreen;