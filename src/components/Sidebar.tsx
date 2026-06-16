import React, { useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  CalendarRange, 
  CheckSquare, 
  Wrench, 
  BarChart3, 
  Sun, 
  Moon, 
  Download, 
  Upload,
  User,
  Cloud,
  CloudOff,
  RefreshCw,
  Info,
  Share2
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setView: (view: 'landing' | 'app') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, setView }) => {
  const { 
    theme, 
    toggleTheme, 
    exportData, 
    importData, 
    lang, 
    setLang, 
    t, 
    setIsAuthModalOpen, 
    user, 
    syncStatus,
    isStandalone,
    installPWA
  } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleShare = () => {
    const shareUrl = window.location.origin;
    const shareText = `🚀 Hermes Life Tracker — твой личный жизненный CRM-трекер!

Я использую это приложение для контроля привычек, расписания дня и бытовых дел. В него встроен ИИ-ассистент Google Gemini, который умеет планировать день по простым фразам.

* Работает полностью оффлайн
* Устанавливается как приложение на ПК и телефон в 1 клик
* 100% защита данных (хранятся локально)

Попробуй прямо сейчас: ${shareUrl}`;

    navigator.clipboard.writeText(shareText).then(() => {
      alert(t('shareLinkSuccess'));
    });
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const success = importData(content);
      if (success) {
        alert(t('aiImportSuccess'));
      } else {
        alert(t('aiImportError'));
      }
    };
    reader.readAsText(file);
  };

  return (
    <aside className="sidebar">
      <div>
        <div className="logo-section">
          <div className="logo-icon">
            <CalendarRange size={22} strokeWidth={2.5} />
          </div>
          <span className="logo-title">Hermes Life</span>
        </div>

        <nav className="nav-links">
          <button 
            className={`nav-link ${activeTab === 'habits' ? 'active' : ''}`}
            onClick={() => setActiveTab('habits')}
          >
            <CalendarRange size={20} />
            <span>{t('habits')}</span>
          </button>
          
          <button 
            className={`nav-link ${activeTab === 'tasks' ? 'active' : ''}`}
            onClick={() => setActiveTab('tasks')}
          >
            <CheckSquare size={20} />
            <span>{t('tasks')}</span>
          </button>
          
          <button 
            className={`nav-link ${activeTab === 'chores' ? 'active' : ''}`}
            onClick={() => setActiveTab('chores')}
          >
            <Wrench size={20} />
            <span>{t('chores')}</span>
          </button>
          
          <button 
            className={`nav-link ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            <BarChart3 size={20} />
            <span>{t('analytics')}</span>
          </button>

          <button 
            className="nav-link"
            onClick={() => setView('landing')}
            style={{ 
              marginTop: '0.25rem', 
              borderTop: '1px dashed var(--glass-border)', 
              paddingTop: '0.75rem',
              color: 'var(--color-accent)'
            }}
          >
            <Info size={20} />
            <span>{t('openTrackerBtn') === 'Launch Tracker' ? 'Welcome Page' : 'О проекте'}</span>
          </button>
        </nav>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.5rem 0' }} />
        
        {/* Переключатель языков */}
        <div style={{ 
          display: 'flex', 
          gap: '0.25rem', 
          padding: '0.25rem', 
          background: 'var(--border-color)', 
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--glass-border)',
          marginBottom: '0.25rem' 
        }}>
          <button 
            style={{ 
              flex: 1, 
              padding: '0.35rem', 
              borderRadius: '6px', 
              fontSize: '0.75rem', 
              fontWeight: 700, 
              background: lang === 'ru' ? 'var(--color-accent)' : 'none', 
              color: lang === 'ru' ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer'
            }}
            onClick={() => setLang('ru')}
          >
            RU
          </button>
          <button 
            style={{ 
              flex: 1, 
              padding: '0.35rem', 
              borderRadius: '6px', 
              fontSize: '0.75rem', 
              fontWeight: 700, 
              background: lang === 'en' ? 'var(--color-accent)' : 'none', 
              color: lang === 'en' ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer'
            }}
            onClick={() => setLang('en')}
          >
            EN
          </button>
        </div>

        {/* Кнопка смены темы */}
        <button className="nav-link" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          <span>{theme === 'dark' ? t('lightTheme') : t('darkTheme')}</span>
        </button>

        {/* Экспорт/Импорт/Поделиться */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            className="nav-link" 
            style={{ padding: '0.5rem', flex: 1, justifyContent: 'center' }} 
            onClick={exportData}
            title={t('exportData')}
          >
            <Download size={18} />
          </button>
          
          <button 
            className="nav-link" 
            style={{ padding: '0.5rem', flex: 1, justifyContent: 'center' }} 
            onClick={handleImportClick}
            title={t('importData')}
          >
            <Upload size={18} />
          </button>

          <button 
            className="nav-link" 
            style={{ padding: '0.5rem', flex: 1, justifyContent: 'center' }} 
            onClick={handleShare}
            title={t('shareLinkBtn')}
          >
            <Share2 size={18} />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept=".json" 
            style={{ display: 'none' }} 
          />
        </div>

        {/* Кнопка установки приложения */}
        {!isStandalone && (
          <button 
            className="nav-link" 
            onClick={installPWA}
            style={{ 
              background: 'var(--color-accent-dim)', 
              border: '1px solid rgba(99, 102, 241, 0.2)',
              color: 'var(--color-accent)',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              width: '100%',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              marginTop: '0.25rem'
            }}
          >
            <Download size={20} />
            <span>{t('installAppBtn')}</span>
          </button>
        )}

        {/* Профиль Леонида с кнопкой авторизации и статусом синхронизации */}
        <div 
          onClick={() => setIsAuthModalOpen(true)}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            padding: '0.65rem 0.5rem', 
            marginTop: '0.5rem',
            cursor: 'pointer',
            borderRadius: 'var(--radius-md)',
            transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--border-color)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: user ? 'var(--color-accent-dim)' : 'var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: user ? 'var(--color-accent)' : 'var(--text-secondary)'
            }}>
              <User size={16} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                {user ? (user.user_metadata?.full_name || user.email?.split('@')[0]) : 'Леонид'}
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {user ? 'Cloud active' : 'Local Mode'}
              </span>
            </div>
          </div>
          
          {/* Иконка синхронизации */}
          <div style={{ display: 'flex', alignItems: 'center', paddingRight: '4px' }}>
            {syncStatus === 'synced' && <span title={t('syncStatusSynced')} style={{ display: 'flex' }}><Cloud size={16} style={{ color: 'var(--color-success)' }} /></span>}
            {syncStatus === 'syncing' && <span title={t('syncStatusSyncing')} style={{ display: 'flex' }}><RefreshCw size={14} style={{ color: 'var(--color-warning)', animation: 'spin 1.5s linear infinite' }} /></span>}
            {syncStatus === 'error' && <span title={t('syncStatusError')} style={{ display: 'flex' }}><CloudOff size={16} style={{ color: 'var(--color-danger)' }} /></span>}
            {syncStatus === 'offline' && <span title={t('syncStatusOffline')} style={{ display: 'flex' }}><CloudOff size={16} style={{ color: 'var(--text-muted)' }} /></span>}
            {syncStatus === 'idle' && <Cloud size={16} style={{ color: 'var(--text-muted)' }} />}
          </div>
        </div>
      </div>
    </aside>
  );
};
