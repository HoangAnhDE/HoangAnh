
import React, { useState, useEffect, useCallback } from 'react';
import { Exercise as ExerciseType } from '../types';
import { generateExercise } from '../services/geminiService';

const Exercise: React.FC = () => {
  const [topic, setTopic] = useState('Alltag');
  const [exercise, setExercise] = useState<ExerciseType | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | ''>('');
  const [isChecked, setIsChecked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fetchExercise = useCallback(async () => {
    if (!topic.trim()) return;
    setIsLoading(true);
    setExercise(null);
    setUserAnswer('');
    setFeedback('');
    setIsChecked(false);
    try {
      const newExercise = await generateExercise(topic);
      setExercise(newExercise);
    } catch (error) {
      console.error('Error generating exercise:', error);
    } finally {
      setIsLoading(false);
    }
  }, [topic]);

  useEffect(() => {
    fetchExercise();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCheck = () => {
    if (!exercise) return;
    setIsChecked(true);
    if (userAnswer.trim().toLowerCase() === exercise.answer.toLowerCase()) {
      setFeedback('correct');
    } else {
      setFeedback('incorrect');
    }
  };

  const handleNext = () => {
    fetchExercise();
  };

  const formattedQuestion = exercise?.question.replace('___', `<span class="font-bold text-lg inline-block w-24 border-b-2 text-center ${isChecked ? (feedback === 'correct' ? 'border-green-500 text-green-600 dark:text-green-400' : 'border-red-500 text-red-600 dark:text-red-400') : 'border-gray-400 dark:border-gray-500'}">${userAnswer || ''}</span>`);

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-center">Luyện tập</h2>
      <div className="flex flex-col sm:flex-row gap-2 mb-6">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Chủ đề (ví dụ: Thời tiết, Sở thích)"
          className="flex-grow p-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white dark:bg-gray-700"
        />
        <button
          onClick={handleNext}
          disabled={isLoading}
          className="bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold shadow-md hover:bg-blue-600 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Đang tải...' : 'Bài tập tiếp theo'}
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 min-h-[250px] flex flex-col justify-center items-center">
        {isLoading ? (
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        ) : exercise ? (
          <>
            <p className="text-lg text-center text-gray-700 dark:text-gray-300 mb-4">
              Điền vào chỗ trống:
            </p>
            <div className="text-xl text-center mb-6 leading-relaxed" dangerouslySetInnerHTML={{ __html: isChecked ? formattedQuestion?.replace(userAnswer, exercise.answer) || '' : exercise.question.replace('___', '<input id="answer-input" class="w-24 text-center mx-2 p-1 border-b-2 border-blue-500 bg-transparent focus:outline-none" />') || '' }} />
            
            {!isChecked && (
                 <div className="flex flex-col w-full max-w-xs">
                    <input
                     id="answer-input-real"
                     type="text"
                     value={userAnswer}
                     onChange={(e) => setUserAnswer(e.target.value)}
                     className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg text-center bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <button onClick={handleCheck} disabled={!userAnswer.trim()} className="mt-4 bg-green-500 text-white px-6 py-2 rounded-lg font-semibold shadow-md hover:bg-green-600 disabled:bg-green-300 dark:disabled:bg-green-800 disabled:cursor-not-allowed transition-colors">
                      Kiểm tra
                    </button>
                 </div>
            )}

            {isChecked && (
              <div className="text-center mt-4">
                {feedback === 'correct' && (
                  <p className="text-green-600 dark:text-green-400 font-bold text-lg">Đúng rồi! Rất tốt!</p>
                )}
                {feedback === 'incorrect' && (
                  <div>
                    <p className="text-red-600 dark:text-red-400 font-bold text-lg">Chưa đúng lắm...</p>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                      Đáp án đúng: <span className="font-bold text-green-600 dark:text-green-400">{exercise.answer}</span>
                    </p>
                  </div>
                )}
                <button onClick={handleNext} className="mt-4 bg-blue-500 text-white px-6 py-2 rounded-lg font-semibold shadow-md hover:bg-blue-600 transition-colors">
                  Tiếp theo
                </button>
              </div>
            )}
          </>
        ) : (
          <p className="text-gray-500">Chưa có bài tập nào được tải. Vui lòng chọn một chủ đề.</p>
        )}
      </div>
    </div>
  );
};

export default Exercise;