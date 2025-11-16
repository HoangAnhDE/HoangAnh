
import React, { useState, useEffect, useCallback } from 'react';
import { VocabularyItem } from '../types';
import { generateVocabularyList } from '../services/geminiService';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { SpeakerIcon, SaveIcon } from './icons/Icons';

const Vocabulary: React.FC = () => {
  const [topic, setTopic] = useState('Reisen');
  const [vocabList, setVocabList] = useState<VocabularyItem[]>([]);
  const [savedWords, setSavedWords] = useState<VocabularyItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [view, setView] = useState<'generate' | 'saved'>('generate');

  const { speak, isPlaying } = useTextToSpeech();

  useEffect(() => {
    const storedWords = localStorage.getItem('savedGermanWords');
    if (storedWords) {
      setSavedWords(JSON.parse(storedWords));
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) return;
    setIsLoading(true);
    setVocabList([]);
    try {
      const words = await generateVocabularyList(topic);
      setVocabList(words);
    } catch (error) {
      console.error('Error generating vocabulary:', error);
    } finally {
      setIsLoading(false);
    }
  }, [topic]);
  
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    handleGenerate();
  }, []);

  const handleSaveWord = (wordToSave: VocabularyItem) => {
    const isAlreadySaved = savedWords.some(w => w.word === wordToSave.word);
    if (!isAlreadySaved) {
      const newSavedWords = [...savedWords, wordToSave];
      setSavedWords(newSavedWords);
      localStorage.setItem('savedGermanWords', JSON.stringify(newSavedWords));
    }
  };
  
  const handleRemoveWord = (wordToRemove: VocabularyItem) => {
    const newSavedWords = savedWords.filter(w => w.word !== wordToRemove.word);
    setSavedWords(newSavedWords);
    localStorage.setItem('savedGermanWords', JSON.stringify(newSavedWords));
  };

  const renderCard = (item: VocabularyItem, isSavedView: boolean) => (
     <div key={item.word} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 border border-gray-200 dark:border-gray-700 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                    <span className="text-blue-500">{item.article}</span> {item.word}
                </h3>
                <button onClick={() => speak(`${item.article} ${item.word}`)} disabled={isPlaying} className="text-gray-500 hover:text-blue-500 disabled:opacity-50">
                    <SpeakerIcon />
                </button>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-3">{item.meaning}</p>
            <p className="text-sm italic text-gray-500 dark:text-gray-500">"{item.example}"</p>
          </div>
          <div className="mt-4">
             {isSavedView ? (
                 <button onClick={() => handleRemoveWord(item)} className="w-full text-sm text-red-500 hover:text-red-700 font-medium py-2 rounded-lg transition-colors">
                     Xóa
                 </button>
             ) : (
                <button onClick={() => handleSaveWord(item)} className="w-full text-sm flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/50 dark:hover:bg-blue-900 text-blue-600 dark:text-blue-300 font-medium py-2 rounded-lg transition-colors disabled:opacity-50" disabled={savedWords.some(w => w.word === item.word)}>
                    <SaveIcon /> {savedWords.some(w => w.word === item.word) ? 'Đã lưu' : 'Lưu'}
                </button>
             )}
          </div>
      </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-center">Luyện từ vựng</h2>
      
      <div className="flex justify-center mb-6 bg-gray-200 dark:bg-gray-700 p-1 rounded-full">
        <button onClick={() => setView('generate')} className={`px-6 py-2 rounded-full text-sm font-semibold transition-colors ${view === 'generate' ? 'bg-white dark:bg-gray-800 shadow text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-300'}`}>Tạo từ mới</button>
        <button onClick={() => setView('saved')} className={`px-6 py-2 rounded-full text-sm font-semibold transition-colors ${view === 'saved' ? 'bg-white dark:bg-gray-800 shadow text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-300'}`}>Từ của tôi ({savedWords.length})</button>
      </div>

      {view === 'generate' && (
        <>
        <div className="flex flex-col sm:flex-row gap-2 mb-6">
            <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Chủ đề (ví dụ: Đồ ăn, Gia đình)"
            className="flex-grow p-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white dark:bg-gray-700"
            />
            <button
            onClick={handleGenerate}
            disabled={isLoading || !topic.trim()}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold shadow-md hover:bg-blue-600 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors"
            >
            {isLoading ? 'Đang tạo...' : 'Tạo'}
            </button>
        </div>
        {isLoading && (
          <div className="flex justify-center items-center mt-8">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {vocabList.map(item => renderCard(item, false))}
        </div>
        </>
      )}

      {view === 'saved' && (
        <div>
           {savedWords.length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 mt-8">Bạn chưa lưu từ nào.</p>
           ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {savedWords.map(item => renderCard(item, true))}
                </div>
           )}
        </div>
      )}
    </div>
  );
};

export default Vocabulary;