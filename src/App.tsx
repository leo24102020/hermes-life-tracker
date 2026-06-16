import { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { HabitsTab } from './components/HabitsTab';
import { TasksTab } from './components/TasksTab';
import { ChoresTab } from './components/ChoresTab';
import { StatsTab } from './components/StatsTab';
import { AIPanel } from './components/AIPanel';
import { AuthModal } from './components/AuthModal';
import { InstallModal } from './components/InstallModal';
import { LandingPage } from './components/LandingPage';
import { Sparkles, X, Download } from 'lucide-react';

const isMobile = () => window.innerWidth <= 768;

function MainApp() {
  // Навигация: 'landing' (лендинг) | 'app' (сам трекер)
  const [view, setView] = useState<'landing' | 'app'>(() => {
    const visited = localStorage.getItem('hermes_visited');
    return visited === 'true' ? 'app' : 'landing';
  });

  const [activeTab, setActiveTab] = useState<string>('habits');
  const [showAI, setShowAI] = useState<boolean>(window.innerWidth > 1100);
  const [showBanner, setShowBanner] = useState<boolean>(true);
  const { chores, isStandalone, installPWA, t } = useApp();

  // Запрос прав на уведомления при старте
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Напоминание о просроченных обязанностях при загрузке или обновлении дел
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'granted' && chores.length > 0) {
      const todayStr = new Date().toISOString().split('T')[0];
      const overdueChores = chores.filter(chore => {
        const baseDateStr = chore.lastCompleted || chore.createdAt;
        const baseDate = new Date(baseDateStr);
        const diffTime = new Date(todayStr).getTime() - baseDate.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        const daysLeft = chore.lastCompleted ? (chore.intervalDays - diffDays) : 0;
        return daysLeft < 0;
      });

      if (overdueChores.length > 0) {
        const lastNotified = sessionStorage.getItem('habitus_notified_overdue');
        if (lastNotified !== todayStr) {
          new Notification('Habitus: Напоминание об обязанностях', {
            body: `У вас есть просроченные бытовые дела (${overdueChores.length}): ${overdueChores.map(c => c.name).slice(0, 2).join(', ')}...`,
            icon: '/favicon.svg'
          });
          sessionStorage.setItem('habitus_notified_overdue', todayStr);
        }
      }
    }
  }, [chores]);

  const handleLaunchTracker = () => {
    localStorage.setItem('hermes_visited', 'true');
    setView('app');
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'habits':
        return <HabitsTab />;
      case 'tasks':
        return <TasksTab />;
      case 'chores':
        return <ChoresTab />;
      case 'stats':
        return <StatsTab />;
      default:
        return <HabitsTab />;
    }
  };

  // Если открыт Лендинг
  if (view === 'landing') {
    return (
      <>
        <LandingPage onLaunchTracker={handleLaunchTracker} />
        <InstallModal />
      </>
    );
  }

  // Если открыт сам Трекер
  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} setView={setView} />
      <main className="main-content">
        {/* PWA Установочный баннер */}
        {!isStandalone && showBanner && (
          <div className="install-banner glass-card" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.75rem 1rem',
            margin: '1rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-accent-dim)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            animation: 'fadeIn 0.3s ease-out'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Download size={18} style={{ color: 'var(--color-accent)' }} />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Hermes Life Tracker</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                  Установите на телефон или ПК для быстрой работы
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button 
                onClick={installPWA} 
                className="btn btn-primary" 
                style={{ 
                  padding: '0.35rem 0.75rem', 
                  fontSize: '0.75rem', 
                  fontWeight: 700,
                  boxShadow: 'none'
                }}
              >
                {t('installAppBtn')}
              </button>
              <button 
                onClick={() => setShowBanner(false)} 
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: 'var(--text-secondary)', 
                  cursor: 'pointer', 
                  display: 'flex',
                  padding: '4px'
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}
        {renderTabContent()}
      </main>

      {showAI && <AIPanel onClose={() => setShowAI(false)} />}

      {/* Плавающая кнопка вызова ИИ */}
      <button 
        className="btn btn-primary" 
        style={{
          position: 'fixed',
          bottom: isMobile() ? 'calc(80px + env(safe-area-inset-bottom, 0px))' : '1.5rem',
          right: '1.25rem',
          borderRadius: '50%',
          width: '52px',
          height: '52px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 30px rgba(99, 102, 241, 0.4)',
          zIndex: 110,
          padding: 0
        }}
        onClick={() => setShowAI(prev => !prev)}
        title="ИИ-Ассистент"
      >
        <Sparkles size={22} />
      </button>

      <AuthModal />
      <InstallModal />

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}

export default App;
