
import React from 'react';
import { useGame } from '../context/GameContext';
import { TRANSLATIONS } from '../constants';

const StoryDisplay: React.FC = () => {
  const { story, lang } = useGame();
  const T = TRANSLATIONS[lang];

  if (!story) return null;

  return (
    <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 h-full">
      <h2 className="text-2xl font-bold text-cyan-300 mb-3">{T.storyBackground}</h2>
      <div className="prose prose-invert max-w-none text-gray-300 whitespace-pre-line">
        <p>{story.background}</p>
      </div>
    </div>
  );
};

export default StoryDisplay;
