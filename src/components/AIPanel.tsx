import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Send, Sparkles, Trash2, X } from 'lucide-react';

interface AIPanelProps {
  onClose?: () => void;
}

export const AIPanel: React.FC<AIPanelProps> = ({ onClose }) => {
  const { aiMessages, sendAIMessage, clearAIChat, t, lang } = useApp();
  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendAIMessage(input.trim());
    setInput('');
  };

  const handleSuggestionClick = (text: string) => {
    sendAIMessage(text);
  };

  const renderMessageText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const suggestions = lang === 'en' ? [
    'Add task Gym at 18:00 high',
    'Dishes washed',
    'Workout completed',
    'Add habit Read goal 20 pages'
  ] : [
    'Добавь дело Спортзал в 18:00 важно',
    'Посуда помыта',
    'Сделал зарядку',
    'Добавь привычку Чтение цель 20 стр'
  ];

  return (
    <div className="ai-panel glass-card">
      <div className="ai-panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={18} style={{ color: 'var(--color-habit)' }} />
          <h3>{t('aiAssistant')}</h3>
        </div>
        
        <div style={{ display: 'flex', gap: '0.25rem' }}>
          <button 
            className="btn-circle" 
            style={{ width: '30px', height: '30px', background: 'none' }}
            onClick={clearAIChat}
            title={t('clearChat')}
          >
            <Trash2 size={14} />
          </button>
          {onClose && (
            <button 
              className="btn-circle" 
              style={{ width: '30px', height: '30px', background: 'none' }}
              onClick={onClose}
              title={lang === 'en' ? 'Close' : 'Закрыть'}
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Окно сообщений */}
      <div className="ai-messages-container">
        {aiMessages.map((msg) => (
          <div key={msg.id} className={`ai-message-row ${msg.sender}`}>
            <div className="ai-message-bubble">
              <div className="ai-message-text">{renderMessageText(msg.text)}</div>
              <span className="ai-message-time">{msg.timestamp}</span>
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Быстрые подсказки */}
      <div className="ai-suggestions">
        {suggestions.map((s, idx) => (
          <button 
            key={idx} 
            className="ai-suggestion-btn"
            onClick={() => handleSuggestionClick(s)}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Поле ввода */}
      <form onSubmit={handleSend} className="ai-input-form">
        <input 
          type="text" 
          className="form-input ai-chat-input"
          placeholder={t('aiInputPlaceholder')} 
          value={input}
          onChange={e => setInput(e.target.value)}
        />
        <button type="submit" className="btn btn-primary ai-send-btn">
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};
