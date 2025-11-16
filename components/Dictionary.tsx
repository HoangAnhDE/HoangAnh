import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { VocabularyItem } from '../types';
import { getDictionaryWords } from '../services/geminiService';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { SpeakerIcon, SaveIcon } from './icons/Icons';

type Level = 'A1' | 'A2' | 'B1' | 'B2';

const Dictionary: React.FC = () => {
  const [level, setLevel] = useState<Level>('A1');
  const [words, setWords] = useState<VocabularyItem[]>([]);
  const [savedWords, setSavedWords] = useState<VocabularyItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const { speak, isPlaying } = useTextToSpeech();

  useEffect(() => {
    const storedWords = localStorage.getItem('savedGermanWords');
    if (storedWords) {
      setSavedWords(JSON.parse(storedWords));
    }
  }, []);

  const fetchWords = useCallback(async (currentLevel: Level) => {
    setIsLoading(true);
    setWords([]);
    try {
      const wordList = await getDictionaryWords(currentLevel);
      setWords(wordList);
    } catch (error) {
      console.error('Error fetching dictionary words:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWords(level);
  }, [level, fetchWords]);

  const handleSaveWord = (wordToSave: VocabularyItem) => {
    const isAlreadySaved = savedWords.some(w => w.word === wordToSave.word);
    if (!isAlreadySaved) {
      const newSavedWords = [...savedWords, wordToSave];
      setSavedWords(newSavedWords);
      localStorage.setItem('savedGermanWords', JSON.stringify(newSavedWords));
    }
  };

  const filteredWords = useMemo(() => {
    if (!searchTerm) return words;
    return words.filter(item =>
      item.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.meaning.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, words]);

  const levels: Level[] = ['A1', 'A2', 'B1', 'B2'];

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-center">Từ điển</h2>
      
      <div className="mb-4">
        <div className="flex justify-center mb-4 bg-gray-200 dark:bg-gray-700 p-1 rounded-full">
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
        <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Tìm trong ${words.length} từ...`}
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white dark:bg-gray-700"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center mt-8">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-2">
            {filteredWords.length > 0 ? filteredWords.map(item => (
                <div key={item.word} className="bg-white dark:bg-gray-800 rounded-lg shadow p-3 border border-gray-200 dark:border-gray-700 flex items-center">
                    <div className="flex-grow">
                        <p className="font-bold text-gray-800 dark:text-white">
                            <span className="text-blue-500">{item.article}</span> {item.word}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{item.meaning}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                         <button onClick={() => speak(`${item.article} ${item.word}`)} disabled={isPlaying} className="p-2 text-gray-500 hover:text-blue-500 disabled:opacity-50">
                            <SpeakerIcon />
                        </button>
                        <button onClick={() => handleSaveWord(item)} className="p-2 text-gray-500 hover:text-blue-500 disabled:opacity-50 disabled:cursor-not-allowed" disabled={savedWords.some(w => w.word === item.word)}>
                            <SaveIcon />
                        </button>
                    </div>
                </div>
            )) : (
                 <p className="text-center text-gray-500 dark:text-gray-400 mt-8">Không tìm thấy từ nào.</p>
            )}
        </div>
      )}
    </div>
  );
};

export default Dictionary;