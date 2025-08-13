
import React, { useState, useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { type NPC } from '../types';
import { TRANSLATIONS } from '../constants';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { SendIcon, MicIcon, LoadingIcon, UserIcon, BotIcon } from './icons/SvgIcons';

interface NpcCardProps {
  npc: NPC;
}

const NpcCard: React.FC<NpcCardProps> = ({ npc }) => {
  const { lang, askNpc, messages, activePlayerIndex, players, gameMode } = useGame();
  const T = TRANSLATIONS[lang];
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const { text: voiceText, isListening, startListening, hasRecognitionSupport } = useSpeechRecognition(lang);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isMyTurn = gameMode === 'single' || players[activePlayerIndex]?.id === players.find(p => p.id === (activePlayerIndex + 1))?.id;

  useEffect(() => {
    if (voiceText) {
      setQuestion(voiceText);
    }
  }, [voiceText]);

  useEffect(() => {
    if (isOpen) {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !isMyTurn || isAsking) return;
    setIsAsking(true);
    await askNpc(npc.id, question);
    setQuestion('');
    setIsAsking(false);
  };

  const npcMessages = messages.filter(m => m.npcId === npc.id);

  return (
    <div className="bg-gray-700/60 rounded-lg border border-gray-600 transition-all duration-300">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left p-4 flex justify-between items-center"
      >
        <div>
          <h3 className="text-lg font-semibold text-white">{npc.name}</h3>
          <p className="text-sm text-gray-400">{npc.background}</p>
        </div>
        <span className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : 'rotate-0'}`}>
          ▼
        </span>
      </button>
      {isOpen && (
        <div className="p-4 border-t border-gray-600">
          <div className="mb-4 max-h-64 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {npc.storyUpdate && (
                <div className="p-3 my-2 bg-yellow-900/50 rounded-lg border border-yellow-700">
                    <p className="text-sm text-yellow-300 font-semibold">Event Update:</p>
                    <p className="text-sm text-yellow-200">{npc.storyUpdate}</p>
                </div>
            )}
            {npcMessages.map(msg => (
              <div key={msg.id} className={`flex items-start gap-3 ${msg.sender === 'player' ? 'justify-end' : 'justify-start'}`}>
                {msg.sender === 'npc' && <BotIcon className="w-6 h-6 text-cyan-400 mt-1 flex-shrink-0" />}
                <div className={`max-w-xs md:max-w-md p-3 rounded-lg ${msg.sender === 'player' ? 'bg-blue-800' : 'bg-gray-600'}`}>
                  <p className="text-white whitespace-pre-wrap">{msg.text}</p>
                </div>
                {msg.sender === 'player' && <UserIcon className="w-6 h-6 text-green-400 mt-1 flex-shrink-0" />}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={handleSubmit} className="flex gap-2 items-center">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={T.askQuestion}
              disabled={!isMyTurn || isAsking}
              className="flex-grow bg-gray-800 border border-gray-600 rounded-lg p-2 focus:ring-2 focus:ring-cyan-500 focus:outline-none disabled:opacity-50"
            />
            {hasRecognitionSupport && (
                <button
                    type="button"
                    onClick={startListening}
                    disabled={isListening || !isMyTurn || isAsking}
                    className="p-2 bg-gray-700 hover:bg-gray-600 rounded-full transition-colors disabled:opacity-50"
                    title={isListening ? T.listening : 'Use voice input'}
                >
                    <MicIcon className={`w-6 h-6 ${isListening ? 'text-red-500 animate-pulse' : 'text-cyan-400'}`} />
                </button>
            )}
            <button
              type="submit"
              disabled={!isMyTurn || isAsking || !question.trim()}
              className="p-2 bg-cyan-600 hover:bg-cyan-700 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAsking ? <LoadingIcon className="w-6 h-6 animate-spin" /> : <SendIcon className="w-6 h-6" />}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default NpcCard;
