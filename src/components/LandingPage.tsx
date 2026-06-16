import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  CalendarRange, 
  Sparkles, 
  Download, 
  ShieldCheck, 
  CheckSquare, 
  Wrench,
  ChevronRight,
  User,
  Check,
  Languages,
  Smartphone,
  Monitor,
  Copy
} from 'lucide-react';

interface LandingPageProps {
  onLaunchTracker: () => void;
}

interface SimulatedHabit {
  id: string;
  name: string;
  category: string;
  type: 'yesno' | 'number';
  target: number;
  current: number;
  unit: string;
  completed: boolean;
}

interface SimulatedTask {
  id: string;
  title: string;
  timeSlot: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLaunchTracker }) => {
  const { installPWA, isStandalone, t, lang, setLang } = useApp();
  
  // Состояния для генератора инвайтов
  const [friendName, setFriendName] = useState('Денис');
  const [inviteStyle, setInviteStyle] = useState<'bro' | 'business' | 'geek'>('bro');
  const [copied, setCopied] = useState(false);
  const [inviteText, setInviteText] = useState('');

  // Состояния для симулятора интерфейса
  const [simTab, setSimTab] = useState<'habits' | 'tasks' | 'ai'>('habits');
  const [simHabits, setSimHabits] = useState<SimulatedHabit[]>([
    { id: '1', name: 'Пить 2л воды', category: 'Здоровье', type: 'number', target: 2, current: 1.5, unit: 'л', completed: false },
    { id: '2', name: 'Утренняя медитация', category: 'Тело', type: 'yesno', target: 1, current: 0, unit: '', completed: false },
    { id: '3', name: 'Чтение книги', category: 'Ум', type: 'number', target: 20, current: 20, unit: 'стр', completed: true },
  ]);
  const [simTasks, setSimTasks] = useState<SimulatedTask[]>([
    { id: '1', title: 'Сделать макет лендинга', timeSlot: '12:00', priority: 'high', completed: true },
    { id: '2', title: 'Силовая тренировка', timeSlot: '18:00', priority: 'medium', completed: false },
  ]);
  const [aiChat, setAiChat] = useState<{ sender: 'user' | 'ai'; text: string }[]>([
    { sender: 'ai', text: '🤖 Привет! Нажми на одну из быстрых команд ниже, чтобы увидеть, как я автоматически планирую день!' }
  ]);
  const [aiTyping, setAiTyping] = useState(false);

  // Обновление ссылки инвайта
  useEffect(() => {
    const origin = window.location.origin;
    const shareUrl = origin.includes('localhost') ? 'https://leo24102020.github.io/hermes-life-tracker/' : origin + window.location.pathname;
    let text = '';
    
    if (inviteStyle === 'bro') {
      text = `🚀 Салют, ${friendName}! Зацени, какую пушку я использую — Hermes Life Tracker! 

Это умный оффлайн-трекер привычек, расписания дел и быта со встроенным ИИ Google Gemini. Можно планировать день простым текстом, например: "Добавь дело Написать Денису в 18:00 важно" или "Отметил воду 0.5 литра".

* Все данные хранятся только у тебя (100% приватно)
* Работает полностью оффлайн
* Устанавливается на ПК или мобилу в один клик.

Попробуй сам: ${shareUrl} ⚡`;
    } else if (inviteStyle === 'business') {
      text = `Приветствую, ${friendName}. Рекомендую обратить внимание на персональную CRM-систему Hermes Life Tracker.

Проект автоматизирует ведение привычек, планирование задач и контроль бытовых обязанностей с интеграцией искусственного интеллекта Google Gemini.

* Локальное хранение данных (полная конфиденциальность)
* Offline-first архитектура (работает без интернета)
* Установка PWA в один клик на iOS, Android или ПК.

Ссылка на проект для ознакомления: ${shareUrl}`;
    } else {
      text = `Hey, ${friendName}! Зарегистрирован новый коммит в моей системе продуктивности. Hermes Life Tracker — оффлайн-нода с Gemini AI на борту.

Интерфейс на чистом CSS/JS, локальная база данных, PWA-сервисворкер для мгновенного отклика. Gemini парсит строковые команды и компилирует расписание.

Запустить локальный билд: ${shareUrl} 💻`;
    }
    setInviteText(text);
  }, [friendName, inviteStyle]);

  const copyInvite = () => {
    navigator.clipboard.writeText(inviteText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    });
  };

  // Логика интерактивного симулятора
  const toggleHabit = (id: string) => {
    setSimHabits(prev => prev.map(h => {
      if (h.id === id) {
        const nextCompleted = !h.completed;
        return {
          ...h,
          completed: nextCompleted,
          current: h.type === 'number' ? (nextCompleted ? h.target : 0) : (nextCompleted ? 1 : 0)
        };
      }
      return h;
    }));
  };

  const addWaterSim = () => {
    setSimHabits(prev => prev.map(h => {
      if (h.id === '1') {
        const nextVal = Math.min(h.target, h.current + 0.5);
        return { ...h, current: nextVal, completed: nextVal >= h.target };
      }
      return h;
    }));
  };

  const toggleTask = (id: string) => {
    setSimTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const runAiCommand = (cmd: string) => {
    if (aiTyping) return;
    setAiChat(prev => [...prev, { sender: 'user', text: cmd }]);
    setAiTyping(true);

    setTimeout(() => {
      setAiTyping(false);
      if (cmd.includes('Денису')) {
        setAiChat(prev => [...prev, { 
          sender: 'ai', 
          text: `🤖 Принято! Добавил новую задачу в расписание:\n• "Написать Денису"\n• Время: 18:00\n• Приоритет: Высокий` 
        }]);
        setSimTasks(prev => [
          ...prev, 
          { id: String(Date.now()), title: 'Написать Денису', timeSlot: '18:00', priority: 'high', completed: false }
        ]);
        setSimTab('tasks');
      } else if (cmd.includes('воду')) {
        setAiChat(prev => [...prev, { 
          sender: 'ai', 
          text: `🤖 Зафиксировано! Добавил 0.5 л воды к привычке "Пить 2л воды". Прогресс обновлен!` 
        }]);
        addWaterSim();
        setSimTab('habits');
      } else if (cmd.includes('Читать')) {
        setAiChat(prev => [...prev, { 
          sender: 'ai', 
          text: `🤖 Отлично! Создал новую привычку "Читать книги" с целью 20 страниц в день. Умственная активность в приоритете!` 
        }]);
        setSimHabits(prev => [
          ...prev,
          { id: String(Date.now()), name: 'Читать книги', category: 'Ум', type: 'number', target: 20, current: 0, unit: 'стр', completed: false }
        ]);
        setSimTab('habits');
      }
    }, 1200);
  };

  return (
    <div className="landing-page" style={{
      minHeight: '100vh',
      background: 'radial-gradient(circle at 80% 10%, rgba(99, 102, 241, 0.15), transparent 800px), radial-gradient(circle at 10% 90%, rgba(139, 92, 246, 0.1), transparent 800px), #0b0f19',
      color: 'var(--text-primary)',
      padding: '1.5rem 1rem',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      fontFamily: 'var(--font-main)',
      overflowY: 'auto'
    }}>
      
      {/* Шапка */}
      <header style={{
        width: '100%',
        maxWidth: '1200px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '4rem',
        padding: '0.5rem 1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--color-accent), #8b5cf6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            boxShadow: '0 0 20px rgba(99, 102, 241, 0.5)'
          }}>
            <CalendarRange size={22} strokeWidth={2.5} />
          </div>
          <span style={{ 
            fontFamily: 'var(--font-display)', 
            fontWeight: 800, 
            fontSize: '1.5rem', 
            letterSpacing: '-0.5px',
            background: 'linear-gradient(to right, #ffffff, #a5b4fc)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Hermes Life
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          {/* Языковой селектор */}
          <button 
            onClick={() => setLang(lang === 'ru' ? 'en' : 'ru')}
            style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--glass-border)',
              borderRadius: '8px',
              padding: '0.5rem 0.75rem',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.85rem',
              fontWeight: 500,
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'}
          >
            <Languages size={15} />
            {lang === 'ru' ? 'RU' : 'EN'}
          </button>

          <button 
            onClick={onLaunchTracker}
            className="btn-primary"
            style={{
              padding: '0.6rem 1.4rem',
              fontSize: '0.9rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              borderRadius: '10px'
            }}
          >
            {t('openTrackerBtn')}
            <ChevronRight size={16} />
          </button>
        </div>
      </header>

      {/* Hero Секция */}
      <section style={{
        maxWidth: '900px',
        textAlign: 'center',
        marginBottom: '4rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.5rem',
        animation: 'fadeIn 0.8s ease-out',
        padding: '0 1rem'
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '6px 14px',
          background: 'rgba(99, 102, 241, 0.1)',
          border: '1px solid rgba(99, 102, 241, 0.25)',
          borderRadius: '100px',
          color: '#a5b4fc',
          fontSize: '0.85rem',
          fontWeight: 600,
          marginBottom: '1rem'
        }}>
          <Sparkles size={14} style={{ color: 'var(--color-accent)' }} />
          Powered by Google Gemini AI
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '3.8rem',
          fontWeight: 800,
          lineHeight: '1.1',
          letterSpacing: '-1.5px',
          background: 'linear-gradient(135deg, #ffffff 30%, #a5b4fc 70%, #c084fc 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '0.5rem'
        }}>
          {t('landingTitle')}
        </h1>

        <p style={{
          fontSize: '1.25rem',
          color: 'var(--text-secondary)',
          lineHeight: '1.6',
          maxWidth: '720px',
          margin: '0 auto'
        }}>
          {t('landingSub')}
        </p>

        <div style={{ 
          display: 'flex', 
          gap: '1rem', 
          marginTop: '1.5rem', 
          flexWrap: 'wrap', 
          justifyContent: 'center' 
        }}>
          <button 
            onClick={onLaunchTracker}
            className="btn-primary"
            style={{
              padding: '0.95rem 2.2rem',
              fontSize: '1.05rem',
              fontWeight: 700,
              boxShadow: '0 8px 30px rgba(99, 102, 241, 0.4)',
              borderRadius: '12px'
            }}
          >
            {t('openTrackerBtn')}
          </button>

          {!isStandalone && (
            <button 
              onClick={installPWA}
              style={{
                padding: '0.95rem 2.2rem',
                fontSize: '1.05rem',
                fontWeight: 700,
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--glass-border)',
                borderRadius: '12px',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'}
            >
              <Download size={18} />
              {t('installAppBtn')}
            </button>
          )}
        </div>
      </section>

      {/* Интерактивный Мокап приложения (Simulator) */}
      <section style={{
        width: '100%',
        maxWidth: '900px',
        marginBottom: '6rem',
        padding: '0 1rem'
      }}>
        <div className="glass-card" style={{
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 30px 60px rgba(0, 0, 0, 0.6), 0 0 100px rgba(99, 102, 241, 0.1)',
          overflow: 'hidden',
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(20px)'
        }}>
          {/* Бар управления окном */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.03)',
            padding: '12px 20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }} />
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b' }} />
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }} />
            </div>
            <div style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              fontFamily: 'monospace',
              background: 'rgba(0,0,0,0.2)',
              padding: '4px 12px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.05)'
            }}>
              Interactive Demo Sandbox
            </div>
            <div style={{ width: '42px' }} />
          </div>

          {/* Контент Симулятора */}
          <div style={{ display: 'flex', minHeight: '380px', flexWrap: 'wrap' }}>
            {/* Меню симулятора */}
            <div style={{
              width: '100%',
              maxWidth: '220px',
              borderRight: '1px solid rgba(255, 255, 255, 0.05)',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              background: 'rgba(0,0,0,0.1)'
            }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Разделы трекера
              </div>
              <button 
                onClick={() => setSimTab('habits')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '10px 12px',
                  background: simTab === 'habits' ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  border: 'none',
                  borderRadius: '10px',
                  color: simTab === 'habits' ? 'var(--color-accent)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  transition: 'all 0.2s'
                }}
              >
                <CheckSquare size={16} />
                Привычки
              </button>
              <button 
                onClick={() => setSimTab('tasks')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '10px 12px',
                  background: simTab === 'tasks' ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  border: 'none',
                  borderRadius: '10px',
                  color: simTab === 'tasks' ? 'var(--color-accent)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  transition: 'all 0.2s'
                }}
              >
                <CalendarRange size={16} />
                Расписание
              </button>
              <button 
                onClick={() => setSimTab('ai')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '10px 12px',
                  background: simTab === 'ai' ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
                  border: 'none',
                  borderRadius: '10px',
                  color: simTab === 'ai' ? '#c084fc' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  transition: 'all 0.2s'
                }}
              >
                <Sparkles size={16} />
                Hermes AI
                <span style={{ fontSize: '0.7rem', background: 'var(--color-accent)', color: 'white', padding: '2px 6px', borderRadius: '100px', marginLeft: 'auto' }}>
                  Тест
                </span>
              </button>
            </div>

            {/* Правая часть с данными */}
            <div style={{ flex: 1, padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: '280px' }}>
              
              {/* Вкладка: Привычки */}
              {simTab === 'habits' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Утренние и дневные триггеры</h4>
                    <button 
                      onClick={addWaterSim}
                      style={{
                        padding: '4px 10px',
                        background: 'rgba(56, 189, 248, 0.1)',
                        border: '1px solid rgba(56, 189, 248, 0.2)',
                        borderRadius: '6px',
                        color: '#38bdf8',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        fontWeight: 600
                      }}
                    >
                      + 0.5л Воды
                    </button>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {simHabits.map(h => (
                      <div 
                        key={h.id}
                        style={{
                          background: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid rgba(255, 255, 255, 0.05)',
                          padding: '12px 16px',
                          borderRadius: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <button 
                            onClick={() => toggleHabit(h.id)}
                            style={{
                              width: '22px',
                              height: '22px',
                              borderRadius: '6px',
                              border: `2px solid ${h.completed ? 'var(--color-success)' : 'rgba(255,255,255,0.2)'}`,
                              background: h.completed ? 'var(--color-success)' : 'transparent',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              padding: 0
                            }}
                          >
                            {h.completed && <Check size={14} strokeWidth={3} />}
                          </button>
                          <div>
                            <div style={{ fontSize: '0.9rem', fontWeight: 600, textDecoration: h.completed ? 'line-through' : 'none', color: h.completed ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                              {h.name}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              {h.category}
                            </div>
                          </div>
                        </div>

                        {h.type === 'number' && (
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: h.completed ? 'var(--color-success)' : 'var(--text-primary)' }}>
                              {h.current}
                            </span>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              /{h.target} {h.unit}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Вкладка: Задачи */}
              {simTab === 'tasks' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Сетка дня (Тайм-блокинг)</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {simTasks.map(t => (
                      <div 
                        key={t.id}
                        style={{
                          background: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid rgba(255, 255, 255, 0.05)',
                          borderLeft: `4px solid ${t.priority === 'high' ? 'var(--color-danger)' : 'var(--color-accent)'}`,
                          padding: '12px 16px',
                          borderRadius: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <button 
                            onClick={() => toggleTask(t.id)}
                            style={{
                              width: '22px',
                              height: '22px',
                              borderRadius: '6px',
                              border: `2px solid ${t.completed ? 'var(--color-accent)' : 'rgba(255,255,255,0.2)'}`,
                              background: t.completed ? 'var(--color-accent)' : 'transparent',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              padding: 0
                            }}
                          >
                            {t.completed && <Check size={14} strokeWidth={3} />}
                          </button>
                          <div>
                            <div style={{ fontSize: '0.9rem', fontWeight: 600, textDecoration: t.completed ? 'line-through' : 'none', color: t.completed ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                              {t.title}
                            </div>
                            <span style={{
                              fontSize: '0.75rem',
                              color: t.priority === 'high' ? 'var(--color-danger)' : 'var(--text-secondary)',
                              fontWeight: 500
                            }}>
                              {t.timeSlot} • {t.priority === 'high' ? 'Срочно' : 'Средний'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Вкладка: ИИ */}
              {simTab === 'ai' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', height: '100%' }}>
                  <div style={{
                    flex: 1,
                    background: 'rgba(0,0,0,0.2)',
                    borderRadius: '12px',
                    padding: '12px',
                    fontSize: '0.85rem',
                    overflowY: 'auto',
                    maxHeight: '180px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}>
                    {aiChat.map((m, idx) => (
                      <div 
                        key={idx}
                        style={{
                          alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                          background: m.sender === 'user' ? 'var(--color-accent)' : 'rgba(255,255,255,0.05)',
                          color: 'var(--text-primary)',
                          padding: '8px 12px',
                          borderRadius: '10px',
                          maxWidth: '85%',
                          whiteSpace: 'pre-line'
                        }}
                      >
                        {m.text}
                      </div>
                    ))}
                    {aiTyping && (
                      <div style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.05)', padding: '8px 12px', borderRadius: '10px', color: 'var(--text-muted)' }}>
                        Hermes AI думает...
                      </div>
                    )}
                  </div>

                  {/* Кнопки промптов */}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button 
                      onClick={() => runAiCommand('Добавь дело Написать Денису в 18:00 важно')}
                      disabled={aiTyping}
                      style={{
                        padding: '6px 10px',
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '8px',
                        fontSize: '0.75rem',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-accent)'}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'}
                    >
                      💬 «Написать Денису в 18:00»
                    </button>
                    <button 
                      onClick={() => runAiCommand('Добавил воду 0.5 литра')}
                      disabled={aiTyping}
                      style={{
                        padding: '6px 10px',
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '8px',
                        fontSize: '0.75rem',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-accent)'}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'}
                    >
                      💧 «Выпил 0.5 литра воды»
                    </button>
                    <button 
                      onClick={() => runAiCommand('Добавь привычку Читать книги')}
                      disabled={aiTyping}
                      style={{
                        padding: '6px 10px',
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '8px',
                        fontSize: '0.75rem',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-accent)'}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'}
                    >
                      📚 «Добавь привычку Читать»
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </section>

      {/* Grid Фич */}
      <section style={{
        width: '100%',
        maxWidth: '1200px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '2rem',
        marginBottom: '6rem',
        padding: '0 1rem'
      }}>
        {/* Карточка 1: ИИ */}
        <div className="glass-card" style={{
          padding: '2.2rem 2rem',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          transition: 'all 0.3s ease',
          cursor: 'default',
          background: 'rgba(255, 255, 255, 0.02)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-6px)';
          e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.3)';
          e.currentTarget.style.boxShadow = '0 10px 30px rgba(99, 102, 241, 0.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'none';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
          e.currentTarget.style.boxShadow = 'none';
        }}
        >
          <div style={{ 
            width: '50px', 
            height: '50px', 
            borderRadius: '12px', 
            background: 'rgba(99, 102, 241, 0.1)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'var(--color-accent)'
          }}>
            <Sparkles size={24} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>{t('featureAiTitle')}</h3>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '1.6', margin: 0 }}>{t('featureAiDesc')}</p>
        </div>

        {/* Карточка 2: Привычки */}
        <div className="glass-card" style={{
          padding: '2.2rem 2rem',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          transition: 'all 0.3s ease',
          cursor: 'default',
          background: 'rgba(255, 255, 255, 0.02)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-6px)';
          e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.3)';
          e.currentTarget.style.boxShadow = '0 10px 30px rgba(16, 185, 129, 0.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'none';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
          e.currentTarget.style.boxShadow = 'none';
        }}
        >
          <div style={{ 
            width: '50px', 
            height: '50px', 
            borderRadius: '12px', 
            background: 'rgba(16, 185, 129, 0.1)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'var(--color-success)'
          }}>
            <CheckSquare size={24} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>{t('featureHabitsTitle')}</h3>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '1.6', margin: 0 }}>{t('featureHabitsDesc')}</p>
        </div>

        {/* Карточка 3: Обязанности */}
        <div className="glass-card" style={{
          padding: '2.2rem 2rem',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          transition: 'all 0.3s ease',
          cursor: 'default',
          background: 'rgba(255, 255, 255, 0.02)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-6px)';
          e.currentTarget.style.borderColor = 'rgba(245, 158, 11, 0.3)';
          e.currentTarget.style.boxShadow = '0 10px 30px rgba(245, 158, 11, 0.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'none';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
          e.currentTarget.style.boxShadow = 'none';
        }}
        >
          <div style={{ 
            width: '50px', 
            height: '50px', 
            borderRadius: '12px', 
            background: 'rgba(245, 158, 11, 0.1)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'var(--color-warning)'
          }}>
            <Wrench size={24} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>{t('featureChoresTitle')}</h3>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '1.6', margin: 0 }}>{t('featureChoresDesc')}</p>
        </div>

        {/* Карточка 4: Оффлайн */}
        <div className="glass-card" style={{
          padding: '2.2rem 2rem',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          transition: 'all 0.3s ease',
          cursor: 'default',
          background: 'rgba(255, 255, 255, 0.02)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-6px)';
          e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.3)';
          e.currentTarget.style.boxShadow = '0 10px 30px rgba(16, 185, 129, 0.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'none';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
          e.currentTarget.style.boxShadow = 'none';
        }}
        >
          <div style={{ 
            width: '50px', 
            height: '50px', 
            borderRadius: '12px', 
            background: 'rgba(16, 185, 129, 0.1)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'var(--color-success)'
          }}>
            <ShieldCheck size={24} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>{t('featureOfflineTitle')}</h3>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '1.6', margin: 0 }}>{t('featureOfflineDesc')}</p>
        </div>
      </section>

      {/* Конструктор инвайтов для друзей (Супер фича!) */}
      <section style={{
        width: '100%',
        maxWidth: '750px',
        marginBottom: '6rem',
        padding: '0 1rem'
      }}>
        <div className="glass-card" style={{
          padding: '2.5rem 2rem',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.01) 100%)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem'
        }}>
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 0.5rem 0' }}>🚀 Отправь другу красивую ссылку</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', margin: 0 }}>
              Настрой имя друга и стиль приглашения. Мы сгенерируем сочный текст со ссылкой для Telegram/WhatsApp!
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginTop: '0.5rem'
          }}>
            {/* Ввод имени */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Имя друга:
              </label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  value={friendName} 
                  onChange={(e) => setFriendName(e.target.value)}
                  placeholder="Например, Денис"
                  style={{
                    width: '100%',
                    background: 'rgba(0, 0, 0, 0.25)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '10px',
                    padding: '10px 12px 10px 38px',
                    color: 'white',
                    fontSize: '0.9rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            {/* Выбор стиля */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Тональность текста:
              </label>
              <div style={{ display: 'flex', gap: '6px', height: '100%', alignItems: 'center' }}>
                {(['bro', 'business', 'geek'] as const).map(style => (
                  <button
                    key={style}
                    onClick={() => setInviteStyle(style)}
                    style={{
                      flex: 1,
                      padding: '8px 10px',
                      borderRadius: '8px',
                      background: inviteStyle === style ? 'var(--color-accent)' : 'rgba(255,255,255,0.03)',
                      border: inviteStyle === style ? 'none' : '1px solid rgba(255,255,255,0.06)',
                      color: 'white',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      textTransform: 'capitalize'
                    }}
                  >
                    {style === 'bro' ? 'Бро-вайб' : style === 'business' ? 'Бизнес' : 'AI-Гик'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Превью текста */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Превью сообщения:
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-accent)', fontWeight: 600 }}>
                Готово к копированию
              </span>
            </div>
            
            <div style={{
              background: 'rgba(0, 0, 0, 0.25)',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              borderRadius: '12px',
              padding: '1.25rem',
              color: 'var(--text-primary)',
              fontSize: '0.9rem',
              lineHeight: '1.5',
              whiteSpace: 'pre-line',
              fontFamily: inviteStyle === 'geek' ? 'monospace' : 'var(--font-main)',
              maxHeight: '200px',
              overflowY: 'auto'
            }}>
              {inviteText}
            </div>
          </div>

          {/* Кнопка скопировать */}
          <button 
            onClick={copyInvite}
            className="btn-primary"
            style={{
              padding: '0.9rem 1.5rem',
              fontSize: '0.95rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              borderRadius: '10px'
            }}
          >
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? 'Приглашение скопировано!' : 'Скопировать приглашение'}
          </button>
        </div>
      </section>

      {/* Пошаговая инструкция установки */}
      <section style={{
        width: '100%',
        maxWidth: '900px',
        marginBottom: '6rem',
        padding: '0 1rem'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0 0 0.5rem 0' }}>📱 Как установить на любое устройство</h3>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', margin: 0 }}>
            Приложение использует технологию Progressive Web App (PWA) и не требует скачивания из App Store или Google Play.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '2rem'
        }}>
          {/* iOS Safari */}
          <div className="glass-card" style={{
            padding: '2rem 1.5rem',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.05)',
            background: 'rgba(255, 255, 255, 0.01)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Smartphone size={20} style={{ color: 'var(--color-accent)' }} />
              <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Установка на iPhone / iOS</h4>
            </div>
            <ol style={{ 
              margin: 0, 
              paddingLeft: '1.2rem', 
              fontSize: '0.9rem', 
              color: 'var(--text-secondary)', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '0.6rem',
              lineHeight: '1.5'
            }}>
              <li>Откройте сайт в стандартном браузере <strong>Safari</strong>.</li>
              <li>Нажмите на иконку <strong>«Поделиться»</strong> (квадрат со стрелкой вверх 📤) на панели управления.</li>
              <li>Прокрутите список действий вниз и выберите пункт <strong>«На экран Домой»</strong> (иконка ➕).</li>
              <li>Нажмите <strong>«Добавить»</strong> в правом верхнем углу.</li>
            </ol>
          </div>

          {/* Android Chrome */}
          <div className="glass-card" style={{
            padding: '2rem 1.5rem',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.05)',
            background: 'rgba(255, 255, 255, 0.01)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Smartphone size={20} style={{ color: 'var(--color-success)' }} />
              <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Установка на Android</h4>
            </div>
            <ol style={{ 
              margin: 0, 
              paddingLeft: '1.2rem', 
              fontSize: '0.9rem', 
              color: 'var(--text-secondary)', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '0.6rem',
              lineHeight: '1.5'
            }}>
              <li>Откройте сайт в браузере <strong>Google Chrome</strong>.</li>
              <li>Нажмите на всплывающий баннер <strong>«Установить приложение»</strong> внизу экрана.</li>
              <li>Если баннера нет, нажмите на три точки (настройки) в правом верхнем углу браузера.</li>
              <li>Выберите пункт <strong>«Установить приложение»</strong> или <strong>«Добавить на главный экран»</strong>.</li>
            </ol>
          </div>

          {/* PC (Chrome/Edge) */}
          <div className="glass-card" style={{
            padding: '2rem 1.5rem',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.05)',
            background: 'rgba(255, 255, 255, 0.01)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Monitor size={20} style={{ color: 'var(--color-warning)' }} />
              <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Установка на ПК (Windows / macOS)</h4>
            </div>
            <ol style={{ 
              margin: 0, 
              paddingLeft: '1.2rem', 
              fontSize: '0.9rem', 
              color: 'var(--text-secondary)', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '0.6rem',
              lineHeight: '1.5'
            }}>
              <li>Откройте сайт в <strong>Google Chrome</strong> или <strong>Microsoft Edge</strong>.</li>
              <li>В правой части адресной строки браузера нажмите на иконку монитора со стрелочкой (<strong>Установить</strong>).</li>
              <li>Подтвердите установку во всплывающем окне.</li>
              <li>Приложение появится на рабочем столе и будет открываться в отдельном окне.</li>
            </ol>
          </div>
        </div>
      </section>

      {/* Подвал */}
      <footer style={{
        width: '100%',
        maxWidth: '1200px',
        textAlign: 'center',
        padding: '2.5rem 0',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        color: 'var(--text-muted)',
        fontSize: '0.85rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <span>© 2026 Hermes Life Tracker. Powered by AI. All rights reserved.</span>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <span style={{ cursor: 'pointer' }} onClick={onLaunchTracker}>Запустить трекер</span>
          <span style={{ cursor: 'pointer' }} onClick={copyInvite}>Отправить Денису</span>
        </div>
      </footer>
    </div>
  );
};
