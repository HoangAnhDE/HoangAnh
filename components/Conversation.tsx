
import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { getConversationResponse } from '../services/geminiService';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { MicrophoneIcon, SpeakerIcon, SendIcon } from './icons/Icons';

const Conversation: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Xin chào! Tôi là Alex. Hôm nay tôi có thể giúp bạn học tiếng Đức như thế nào?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { isListening, transcript, startListening, stopListening } = useSpeechRecognition({ lang: 'de-DE' });
  const { speak, isPlaying } = useTextToSpeech();

  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.slice(-10); // Use last 10 messages for context
      const responseText = await getConversationResponse(history, input);
      const modelMessage: ChatMessage = { role: 'model', text: responseText };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (error) {
      console.error('Error getting response from Gemini:', error);
      const errorMessage: ChatMessage = { role: 'model', text: 'Xin lỗi, đã có lỗi xảy ra.' };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      setInput('');
      startListening();
    }
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto">
      <div className="flex-grow space-y-4 overflow-y-auto pr-2">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex items-end max-w-xs md:max-w-md p-3 rounded-2xl ${msg.role === 'user' ? 'bg-blue-500 text-white rounded-br-none' : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none shadow'}`}>
               <p className="text-sm">{msg.text}</p>
                {msg.role === 'model' && (
                  <button onClick={() => speak(msg.text)} disabled={isPlaying} className="ml-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 disabled:opacity-50">
                    <SpeakerIcon />
                  </button>
                )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="p-3 rounded-2xl bg-white dark:bg-gray-700 rounded-bl-none shadow">
              <div className="flex items-center space-x-2">
                 <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                 <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse delay-150"></div>
                 <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse delay-300"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>
      <div className="mt-4 flex items-center space-x-2 bg-white dark:bg-gray-800 p-2 rounded-full shadow-md">
        <button onClick={handleMicClick} className={`p-2 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300'}`}>
          <MicrophoneIcon />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Viết hoặc nói tiếng Đức..."
          className="flex-grow bg-transparent focus:outline-none px-2 text-sm text-gray-800 dark:text-gray-200"
          disabled={isLoading}
        />
        <button onClick={handleSend} disabled={isLoading || !input.trim()} className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:cursor-not-allowed">
          <SendIcon />
        </button>
      </div>
    </div>
  );
};

export default Conversation;