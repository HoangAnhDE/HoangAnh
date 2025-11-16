import React from 'react';
import { Tab } from '../types';
import { ChatIcon, BookIcon, CardIcon, PencilIcon, DictionaryIcon, ListeningIcon, ReadingIcon } from './icons/Icons';

interface BottomNavProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'conversation', label: 'Trò chuyện', icon: <ChatIcon /> },
    { id: 'grammar', label: 'Ngữ pháp', icon: <BookIcon /> },
    { id: 'vocabulary', label: 'Từ vựng', icon: <CardIcon /> },
    { id: 'dictionary', label: 'Từ điển', icon: <DictionaryIcon /> },
    { id: 'exercise', label: 'Bài tập', icon: <PencilIcon /> },
    { id: 'listening', label: 'Nghe', icon: <ListeningIcon /> },
    { id: 'reading', label: 'Đọc', icon: <ReadingIcon /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg">
      <div className="flex justify-around max-w-lg mx-auto">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as Tab)}
            className={`flex flex-col items-center justify-center w-full pt-3 pb-2 text-sm transition-colors duration-200 ${
              activeTab === item.id
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-300'
            }`}
          >
            <div className="w-6 h-6 mb-1">{item.icon}</div>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
