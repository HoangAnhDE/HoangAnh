
import React, { useState } from 'react';
import { getGrammarExplanation } from '../services/geminiService';
import { GrammarExplanation } from '../types';

const Grammar: React.FC = () => {
  const [question, setQuestion] = useState('');
  const [explanation, setExplanation] = useState<GrammarExplanation | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAsk = async () => {
    if (!question.trim()) return;
    setIsLoading(true);
    setExplanation(null);
    setError('');
    try {
      const response = await getGrammarExplanation(question);
      if (response) {
        setExplanation(response);
      } else {
        setError('Không thể phân tích phản hồi từ AI. Vui lòng thử lại.');
      }
    } catch (error) {
      console.error('Error getting grammar explanation:', error);
      setError('Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-center">Trợ giúp Ngữ pháp</h2>
      <p className="text-center text-gray-600 dark:text-gray-400 mb-6">
        Đặt câu hỏi về ngữ pháp tiếng Đức. (ví dụ: "Dativ là gì?" hoặc "Khi nào dùng 'der', 'die', 'das'?")
      </p>
      <div className="flex flex-col sm:flex-row gap-2 mb-6">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Câu hỏi của bạn..."
          className="flex-grow p-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white dark:bg-gray-700"
        />
        <button
          onClick={handleAsk}
          disabled={isLoading || !question.trim()}
          className="bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold shadow-md hover:bg-blue-600 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Đang hỏi...' : 'Hỏi'}
        </button>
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

      {explanation && (
        <div className="mt-6 space-y-4">
            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold mb-2 text-blue-600 dark:text-blue-400">Erklärung (Deutsch):</h3>
                <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: explanation.explanationDE.replace(/\n/g, '<br />') }} />
            </div>
            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold mb-2 text-blue-600 dark:text-blue-400">Giải thích (Tiếng Việt):</h3>
                <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: explanation.explanationVI.replace(/\n/g, '<br />') }} />
            </div>
        </div>
      )}
    </div>
  );
};

export default Grammar;
