import React, { useState, useEffect, useCallback } from 'react';
import { ReadingText } from '../types';
import { getReadingPractice } from '../services/geminiService';

type Level = 'A1' | 'A2' | 'B1' | 'B2';

const Reading: React.FC = () => {
  const [level, setLevel] = useState<Level>('A1');
  const [readingText, setReadingText] = useState<ReadingText | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showTranslation, setShowTranslation] = useState(false);

  const levels: Level[] = ['A1', 'A2', 'B1', 'B2'];

  const fetchReadingText = useCallback(async (currentLevel: Level) => {
    setIsLoading(true);
    setError('');
    setReadingText(null);
    setShowTranslation(false);
    try {
      const text = await getReadingPractice(currentLevel);
      if (text) {
        setReadingText(text);
      } else {
        setError('Không thể tạo bài đọc. Vui lòng thử lại.');
      }
    } catch (err) {
      console.error('Error fetching reading practice:', err);
      setError('Đã xảy ra lỗi khi tải bài đọc.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReadingText(level);
  }, [level, fetchReadingText]);
  
  const handleNext = () => {
      fetchReadingText(level);
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-center">Luyện đọc</h2>
      <p className="text-center text-gray-600 dark:text-gray-400 mb-6">
        Chọn trình độ để bắt đầu đọc các đoạn văn bản.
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

      {!isLoading && readingText && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6 space-y-4">
            <h3 className="text-xl font-bold text-center text-gray-800 dark:text-white">{readingText.title}</h3>
            
            <div className="prose prose-sm dark:prose-invert max-w-none leading-relaxed text-justify">
                <p>{readingText.textDE}</p>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <h4 className="font-semibold mb-2 text-gray-700 dark:text-gray-300">Từ vựng chính:</h4>
                <ul className="space-y-1">
                    {readingText.vocabulary.map((item, index) => (
                        <li key={index} className="flex justify-between text-sm">
                            <span className="font-medium text-gray-800 dark:text-gray-200">{item.word}</span>
                            <span className="text-gray-600 dark:text-gray-400">{item.meaning}</span>
                        </li>
                    ))}
                </ul>
            </div>
            
            <div className="text-center border-t border-gray-200 dark:border-gray-700 pt-4">
                <button onClick={() => setShowTranslation(!showTranslation)} className="text-blue-600 dark:text-blue-400 text-sm font-medium">
                   {showTranslation ? 'Ẩn bản dịch' : 'Hiển thị bản dịch'}
                </button>
            </div>

            {showTranslation && (
                <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-md">
                    <h4 className="font-semibold mb-2 text-gray-700 dark:text-gray-300">Bản dịch (Tiếng Việt):</h4>
                    <p className="text-sm italic">{readingText.translationVI}</p>
                </div>
            )}
            
            <div className="text-center pt-4">
                 <button
                  onClick={handleNext}
                  className="bg-blue-500 text-white px-6 py-2 rounded-lg font-semibold shadow-md hover:bg-blue-600 transition-colors"
                >
                  Bài đọc tiếp theo
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default Reading;
