
import React from 'react';
import { GameProvider, useGame } from './context/GameContext';
import StartScreen from './components/StartScreen';
import GameScreen from './components/GameScreen';
import { TRANSLATIONS } from './constants';

const AppContent: React.FC = () => {
  const { gameState, lang } = useGame();

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <header className="text-center mb-6">
        <h1 className="text-4xl sm:text-5xl font-bold text-cyan-400 tracking-wider">
          {TRANSLATIONS[lang].title}
        </h1>
      </header>
      <main>
        {(gameState === 'setup' || gameState === 'loading') && <StartScreen />}
        {(gameState === 'playing' || gameState === 'ended') && <GameScreen />}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
};

export default App;