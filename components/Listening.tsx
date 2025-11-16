import React, { useState, useEffect, useCallback } from 'react';
import { ListeningConversation } from '../types';
import { getListeningPractice } from '../services/geminiService';
import { useDialoguePlayer } from '../hooks/useDialoguePlayer';

type Level = 'A1' | 'A2' | 'B1' | 'B2';

const ConversationItem: React.FC<{ conversation: ListeningConversation }> = ({ conversation }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [showTranslation, setShowTranslation] = useState(false);
    const { play, isPlaying, isLoading } = useDialoguePlayer();

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 overflow-hidden">
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full text-left p-4 flex justify-between items-center"
            >
                <h3 className="font-semibold text-gray-800 dark:text-white">{conversation.title}</h3>
                <svg
                    className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                </svg>
            </button>
            {isExpanded && (
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="mb-4">
                        <button
                            onClick={() => play(conversation.script)}
                            disabled={isPlaying || isLoading}
                            className="w-full bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold shadow-md hover:bg-blue-600 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                        >
                            {isLoading ? 'Đang tải âm thanh...' : (isPlaying ? 'Đang phát...' : 'Phát âm thanh')}
                        </button>
                    </div>
                    
                    <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md">
                        <h4 className="font-semibold mb-2">Bản ghi (Tiếng Đức)</h4>
                        <pre className="whitespace-pre-wrap font-sans text-sm">{conversation.script}</pre>
                    </div>

                    <div className="text-center mb-2">
                        <button onClick={() => setShowTranslation(!showTranslation)} className="text-blue-600 dark:text-blue-400 text-sm font-medium">
                           {showTranslation ? 'Ẩn bản dịch' : 'Hiển thị bản dịch'}
                        </button>
                    </div>

                    {showTranslation && (
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-md">
                            <h4 className="font-semibold mb-2">Bản dịch (Tiếng Việt)</h4>
                            <p className="text-sm italic">{conversation.translationVI}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};


const Listening: React.FC = () => {
  const [level, setLevel] = useState<Level>('A1');
  const [conversations, setConversations] = useState<ListeningConversation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const levels: Level[] = ['A1', 'A2', 'B1', 'B2'];

  const fetchConversations = useCallback(async (currentLevel: Level) => {
    setIsLoading(true);
    setError('');
    setConversations([]);
    try {
      const convos = await getListeningPractice(currentLevel);
      if (convos && convos.length > 0) {
        setConversations(convos);
      } else {
        setError('Không thể tạo bài nghe. Vui lòng thử lại.');
      }
    } catch (err) {
      console.error('Error fetching listening practice:', err);
      setError('Đã xảy ra lỗi khi tải bài nghe.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations(level);
  }, [level, fetchConversations]);

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-center">Luyện nghe</h2>
      <p className="text-center text-gray-600 dark:text-gray-400 mb-6">
        Chọn trình độ để bắt đầu nghe các đoạn hội thoại.
      </p>

      <div className="flex justify-center mb-6 bg-gray-200 dark:bg-gray-700 p-1 rounded-full">
        {levels.map(l => (
          <button
            key={l}
            onClick={() => setLevel(l)}
            className={`w-full px-4 py-2 rounded-full text-sm font-semibold transition-colors ${level === l ? 'bg-white dark:bg-gray-800 shadow text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-300'}`}
          >
            {l}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="flex justify-center items-center mt-8">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {error && (
         <div className="mt-6 p-4 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 rounded-lg text-center">
            {error}
         </div>
      )}

      {!isLoading && !error && (
        <div className="space-y-3">
          {conversations.map((convo, index) => (
            <ConversationItem key={index} conversation={convo} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Listening;