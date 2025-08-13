import React from 'react';
import { useGame } from '../context/GameContext';
import { TRANSLATIONS } from '../constants';
import { ExclamationTriangleIcon } from './icons/SvgIcons';

interface EventNotificationModalProps {
  eventText: string;
  onClose: () => void;
}

const EventNotificationModal: React.FC<EventNotificationModalProps> = ({ eventText, onClose }) => {
  const { lang } = useGame();
  const T = TRANSLATIONS[lang];

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 rounded-lg shadow-xl p-6 max-w-lg w-full border border-yellow-500/30 text-center"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-center mb-4">
            <ExclamationTriangleIcon className="w-12 h-12 text-yellow-400" />
        </div>
        <h2 className="text-2xl font-bold text-yellow-400 mb-4">{T.eventOccurred}</h2>
        <div className="prose prose-invert max-w-none text-gray-200 mb-6">
          <p>{eventText}</p>
        </div>
        <div className="mt-6 text-center">
          <button
            onClick={onClose}
            className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            {T.continueInvestigation}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventNotificationModal;