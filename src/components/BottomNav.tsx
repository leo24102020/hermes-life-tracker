import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  CalendarRange, 
  CheckSquare, 
  Wrench, 
  BarChart3 
} from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const { t } = useApp();

  return (
    <nav className="bottom-nav">
      <button 
        className={`bottom-nav-link ${activeTab === 'habits' ? 'active' : ''}`}
        onClick={() => setActiveTab('habits')}
      >
        <CalendarRange size={20} />
        <span>{t('habits')}</span>
      </button>

      <button 
        className={`bottom-nav-link ${activeTab === 'tasks' ? 'active' : ''}`}
        onClick={() => setActiveTab('tasks')}
      >
        <CheckSquare size={20} />
        <span>{t('tasks')}</span>
      </button>

      <button 
        className={`bottom-nav-link ${activeTab === 'chores' ? 'active' : ''}`}
        onClick={() => setActiveTab('chores')}
      >
        <Wrench size={20} />
        <span>{t('chores')}</span>
      </button>

      <button 
        className={`bottom-nav-link ${activeTab === 'stats' ? 'active' : ''}`}
        onClick={() => setActiveTab('stats')}
      >
        <BarChart3 size={20} />
        <span>{t('analytics')}</span>
      </button>
    </nav>
  );
};
