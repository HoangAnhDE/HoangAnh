import React, { useState } from 'react';
import { Tab } from './types';
import BottomNav from './components/BottomNav';
import Conversation from './components/Conversation';
import Grammar from './components/Grammar';
import Vocabulary from './components/Vocabulary';
import Exercise from './components/Exercise';
import Dictionary from './components/Dictionary';
import Listening from './components/Listening';
import Reading from './components/Reading';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('conversation');

  const renderContent = () => {
    switch (activeTab) {
      case 'conversation':
        return <Conversation />;
      case 'grammar':
        return <Grammar />;
      case 'vocabulary':
        return <Vocabulary />;
      case 'dictionary':
        return <Dictionary />;
      case 'exercise':
        return <Exercise />;
      case 'listening':
        return <Listening />;
      case 'reading':
        return <Reading />;
      default:
        return <Conversation />;
    }
  };

  return (
    <div className="flex flex-col h-screen font-sans bg-gray-50 text-gray-800 dark:bg-gray-900 dark:text-gray-200">
      <header className="bg-white dark:bg-gray-800 shadow-md p-4">
        <h1 className="text-xl md:text-2xl font-bold text-center text-blue-600 dark:text-blue-400">
          Bạn đồng hành học tiếng Đức
        </h1>
      </header>
      <main className="flex-grow overflow-y-auto p-4 pb-24">
        {renderContent()}
      </main>
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;
