import React from 'react';
import { Bot, User } from 'lucide-react'; // Elegant icons

const ChatMessage = ({ role, text }) => {
  const isAI = role === 'ai';

  return (
    <div className={`flex w-full my-4 ${isAI ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[80%] ${isAI ? 'flex-row' : 'flex-row-reverse'}`}>
        {/* Avatar Circle */}
        <div className={`shrink-0 h-10 w-10 rounded-full flex items-center justify-center border shadow-sm
          ${isAI ? 'bg-blue-900 border-blue-400 mr-3' : 'bg-gray-700 border-gray-500 ml-3'}`}>
          {isAI ? <Bot size={20} className="text-blue-400" /> : <User size={20} className="text-gray-300" />}
        </div>

        {/* Message Bubble */}
        <div className={`relative px-4 py-3 rounded-2xl text-sm md:text-base transition-all
          ${isAI 
            ? 'bg-gray-800 text-gray-100 rounded-tl-none border border-gray-700 shadow-lg' 
            : 'bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-900/20'}`}>
          <p className="leading-relaxed whitespace-pre-wrap">{text}</p>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;