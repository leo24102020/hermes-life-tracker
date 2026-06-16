import React, { useState } from 'react';
import { useApp, type Habit, getLocalDateString } from '../context/AppContext';
import { Plus, Check, Flame, X, Sparkles, Trophy } from 'lucide-react';

export const HabitsTab: React.FC = () => {
  const { habits, addHabit, toggleHabitLog, deleteHabit, archiveHabit, t, lang } = useApp();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Здоровье');
  const [type, setType] = useState<'yesno' | 'number'>('yesno');
  const [target, setTarget] = useState(1);
  const [unit, setUnit] = useState('');
  
  // Состояния для быстрого логирования числовых привычек
  const [activeLogHabit, setActiveLogHabit] = useState<Habit | null>(null);
  const [numValue, setNumValue] = useState<string>('');

  const activeHabits = habits.filter(h => !h.archived);
  const todayStr = getLocalDateString();

  // Функция расчета серий
  const getStreak = (habit: Habit) => {
    let currentStreak = 0;
    
    const logs = habit.logs;
    const createdAt = habit.createdAt;
    
    const today = getLocalDateString();
    const yesterday = getLocalDateString(new Date(Date.now() - 86400000));
    
    const hasToday = logs[today]?.completed || logs[today]?.skipped;
    const hasYesterday = logs[yesterday]?.completed || logs[yesterday]?.skipped;
    
    if (hasToday || hasYesterday) {
      let current = new Date();
      if (!logs[getLocalDateString(current)]?.completed && !logs[getLocalDateString(current)]?.skipped) {
        current.setDate(current.getDate() - 1);
      }
      
      while (true) {
        const dateStr = getLocalDateString(current);
        if (dateStr < createdAt) break;
        
        const record = logs[dateStr];
        if (record?.completed || record?.skipped) {
          currentStreak++;
          current.setDate(current.getDate() - 1);
        } else {
          break;
        }
      }
    }
    
    // Максимальная серия
    let scanDate = new Date(createdAt);
    const endScan = new Date();
    let max = 0;
    let running = 0;
    
    while (scanDate <= endScan) {
      const dateStr = getLocalDateString(scanDate);
      const record = logs[dateStr];
      
      if (record?.completed || record?.skipped) {
        running++;
        if (running > max) max = running;
      } else {
        running = 0;
      }
      scanDate.setDate(scanDate.getDate() + 1);
    }
    
    return { current: currentStreak, max: Math.max(max, currentStreak) };
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addHabit({
      name,
      category,
      type,
      target: type === 'number' ? target : 1,
      unit: type === 'number' ? unit : ''
    });

    setName('');
    setCategory(lang === 'en' ? 'Health' : 'Здоровье');
    setType('yesno');
    setTarget(1);
    setUnit('');
    setShowAddModal(false);
  };

  const handleLogClick = (habit: Habit) => {
    if (habit.type === 'yesno') {
      toggleHabitLog(habit.id, todayStr);
      playSuccessSound();
    } else {
      setActiveLogHabit(habit);
      const existingVal = habit.logs[todayStr]?.value?.toString() || '';
      setNumValue(existingVal);
    }
  };

  const handleNumLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLogHabit) return;

    const val = parseFloat(numValue) || 0;
    toggleHabitLog(activeLogHabit.id, todayStr, val);
    
    if (val >= activeLogHabit.target) {
      playSuccessSound();
    }
    
    setActiveLogHabit(null);
  };

  const playSuccessSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1); // A5
      
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
    } catch (err) {
      console.log('AudioContext not started:', err);
    }
  };

  const getLast28Days = () => {
    const dates = [];
    for (let i = 27; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(getLocalDateString(d));
    }
    return dates;
  };

  const calendarDates = getLast28Days();

  // Локализованные названия категорий для отображения
  const getLocalizedCategory = (cat: string) => {
    if (cat === 'Здоровье' || cat === 'Health') return lang === 'en' ? 'Health' : 'Здоровье';
    if (cat === 'Ум' || cat === 'Mind') return lang === 'en' ? 'Mind' : 'Ум';
    if (cat === 'Тело' || cat === 'Body') return lang === 'en' ? 'Body' : 'Тело';
    if (cat === 'Быт' || cat === 'Chores') return lang === 'en' ? 'Chores' : 'Быт';
    if (cat === 'Продуктивность' || cat === 'Productivity') return lang === 'en' ? 'Productivity' : 'Продуктивность';
    return cat;
  };

  return (
    <div>
      <div className="tab-header">
        <div>
          <h1>{t('habitsTitle')}</h1>
          <p className="subtitle">{t('habitsSub')}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={18} />
          <span>{t('newHabit')}</span>
        </button>
      </div>

      {activeHabits.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', opacity: 0.6 }}>
          <Sparkles size={48} style={{ marginBottom: '1rem', color: 'var(--color-habit)' }} />
          <p>{t('noHabits')}</p>
        </div>
      ) : (
        <div className="cards-grid">
          {activeHabits.map((habit) => {
            const isCompletedToday = habit.logs[todayStr]?.completed;
            const logValueToday = habit.logs[todayStr]?.value;
            const isSkippedToday = habit.logs[todayStr]?.skipped;
            
            const streaks = getStreak(habit);

            return (
              <div key={habit.id} className="glass-card card-habit habit-card">
                <div>
                  <div className="habit-header">
                    <div className="habit-title-container">
                      <span className="habit-category">{getLocalizedCategory(habit.category)}</span>
                      <h3 style={{ textDecoration: habit.archived ? 'line-through' : 'none' }}>
                        {habit.name}
                      </h3>
                    </div>

                    <button 
                      className={`btn-circle ${isCompletedToday ? 'checked' : ''}`}
                      style={{ 
                        background: isCompletedToday 
                          ? 'var(--color-habit)' 
                          : isSkippedToday 
                            ? 'var(--text-muted)' 
                            : 'var(--color-habit-bg)',
                        color: isCompletedToday || isSkippedToday ? 'white' : 'var(--color-habit)',
                        border: '1px solid var(--glass-border)'
                      }}
                      onClick={() => handleLogClick(habit)}
                    >
                      {isCompletedToday ? <Check size={20} /> : <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>+</span>}
                    </button>
                  </div>

                  {habit.type === 'number' && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                      {t('progressToday')}: <strong style={{ color: 'var(--color-habit)' }}>{logValueToday || 0}</strong> / {habit.target} {habit.unit}
                    </div>
                  )}

                  {/* Сетка активности */}
                  <div style={{ marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('history28')}:</span>
                    <div className="habit-heatmap">
                      {calendarDates.map((dateStr) => {
                        const log = habit.logs[dateStr];
                        const isDone = log?.completed;
                        const isSkip = log?.skipped;
                        
                        const cleanDate = dateStr.split('-').slice(1).reverse().join('.');

                        return (
                          <div 
                            key={dateStr} 
                            className={`heatmap-cell ${isDone ? 'completed' : isSkip ? 'skipped' : ''}`}
                            data-date={cleanDate}
                            onClick={() => toggleHabitLog(habit.id, dateStr)}
                            title={cleanDate}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="habit-stats">
                  <div className="habit-stat-item">
                    <div className="habit-stat-value" style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--color-chore)' }}>
                      <Flame size={16} fill="var(--color-chore)" />
                      {streaks.current}
                    </div>
                    <div className="habit-stat-label">{t('currentStreak')}</div>
                  </div>
                  <div className="habit-stat-item">
                    <div className="habit-stat-value" style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--color-habit)' }}>
                      <Trophy size={16} />
                      {streaks.max}
                    </div>
                    <div className="habit-stat-label">{t('recordStreak')}</div>
                  </div>
                  
                  <button 
                    onClick={() => archiveHabit(habit.id)} 
                    style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'none', padding: '0.25rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', alignSelf: 'center' }}
                  >
                    {t('archiveBtn')}
                  </button>
                  <button 
                    onClick={() => { if(confirm(t('deleteHabitConfirm'))) deleteHabit(habit.id); }} 
                    style={{ fontSize: '0.75rem', color: 'var(--color-overdue)', background: 'none', alignSelf: 'center' }}
                  >
                    {t('deleteBtn')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Модалка создания Привычки */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="btn-circle" style={{ position: 'absolute', top: '1rem', right: '1rem' }} onClick={() => setShowAddModal(false)}>
              <X size={18} />
            </button>
            <h2 style={{ marginBottom: '1.5rem' }}>{t('newHabit')}</h2>
            <form onSubmit={handleAddHabit}>
              <div className="form-group">
                <label className="form-label">{t('habitName')}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder={lang === 'en' ? 'e.g. Read books, Workout...' : 'Например: Читать книги, Зарядка...'} 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('habitCategory')}</label>
                <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                  <option value="Здоровье">{lang === 'en' ? 'Health' : 'Здоровье'}</option>
                  <option value="Ум">{lang === 'en' ? 'Mind' : 'Ум'}</option>
                  <option value="Тело">{lang === 'en' ? 'Body' : 'Тело'}</option>
                  <option value="Быт">{lang === 'en' ? 'Chores' : 'Быт'}</option>
                  <option value="Продуктивность">{lang === 'en' ? 'Productivity' : 'Продуктивность'}</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">{t('habitType')}</label>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input type="radio" name="type" checked={type === 'yesno'} onChange={() => setType('yesno')} />
                    <span>{t('yesNoType')}</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input type="radio" name="type" checked={type === 'number'} onChange={() => setType('number')} />
                    <span>{t('numericType')}</span>
                  </label>
                </div>
              </div>

              {type === 'number' && (
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">{t('targetNum')}</label>
                    <input 
                      type="number" 
                      className="form-input" 
                      value={target} 
                      onChange={e => setTarget(parseInt(e.target.value) || 1)} 
                      min="1" 
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">{t('unitLabel')}</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="l, pages, min..." 
                      value={unit} 
                      onChange={e => setUnit(e.target.value)} 
                    />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setShowAddModal(false)}>
                  {t('cancelBtn')}
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  {t('createBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Модалка логирования Числовой привычки */}
      {activeLogHabit && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="btn-circle" style={{ position: 'absolute', top: '1rem', right: '1rem' }} onClick={() => setActiveLogHabit(null)}>
              <X size={18} />
            </button>
            <h2 style={{ marginBottom: '1rem' }}>{t('logProgress')}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{activeLogHabit.name}</p>
            <form onSubmit={handleNumLogSubmit}>
              <div className="form-group">
                <label className="form-label">{t('enterValue')} ({activeLogHabit.unit})</label>
                <input 
                  type="number" 
                  step="any"
                  className="form-input" 
                  value={numValue} 
                  onChange={e => setNumValue(e.target.value)} 
                  autoFocus
                  required 
                />
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                {[
                  activeLogHabit.target * 0.25,
                  activeLogHabit.target * 0.5,
                  activeLogHabit.target * 0.75,
                  activeLogHabit.target
                ].map((quickVal, i) => {
                  const rounded = parseFloat(quickVal.toFixed(2));
                  return (
                    <button 
                      key={i} 
                      type="button" 
                      className="btn btn-secondary" 
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                      onClick={() => setNumValue(rounded.toString())}
                    >
                      {rounded} {activeLogHabit.unit}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  style={{ flex: 1, justifyContent: 'center' }} 
                  onClick={() => {
                    toggleHabitLog(activeLogHabit.id, todayStr, undefined, true);
                    setActiveLogHabit(null);
                  }}
                >
                  {t('skipDay')}
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  {t('saveBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
