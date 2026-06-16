import React, { useState } from 'react';
import { useApp, type Chore, getLocalDateString } from '../context/AppContext';
import { Plus, Trash2, CheckCircle2, Clock, Sparkles, AlertTriangle } from 'lucide-react';

export const ChoresTab: React.FC = () => {
  const { chores, addChore, deleteChore, completeChore, t, lang } = useApp();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [intervalDays, setIntervalDays] = useState(3);

  const todayStr = getLocalDateString();

  // Расчет статуса обязанности
  const getChoreStatus = (chore: Chore) => {
    const today = new Date(todayStr);
    
    const baseDateStr = chore.lastCompleted || chore.createdAt;
    const baseDate = new Date(baseDateStr);
    
    const diffTime = today.getTime() - baseDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    const daysLeft = chore.lastCompleted ? (chore.intervalDays - diffDays) : 0;
    
    let status: 'ok' | 'warning' | 'overdue' = 'ok';
    let statusText = '';
    
    if (daysLeft < 0) {
      status = 'overdue';
      statusText = `${t('overdueBy')} ${Math.abs(daysLeft)} ${lang === 'en' ? 'd.' : 'дн.'}`;
    } else if (daysLeft <= 1) {
      status = 'warning';
      statusText = daysLeft === 0 ? t('dueToday') : t('dueTomorrow');
    } else {
      status = 'ok';
      statusText = `${t('dueIn')} ${daysLeft} ${lang === 'en' ? 'd.' : 'дн.'}`;
    }
    
    return { status, statusText, daysLeft, diffDays };
  };

  const handleAddChoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addChore({
      name,
      intervalDays: Math.max(1, intervalDays)
    });

    setName('');
    setIntervalDays(3);
    setShowAddModal(false);
  };

  const sortedChores = [...chores].sort((a, b) => {
    const statA = getChoreStatus(a);
    const statB = getChoreStatus(b);
    
    const weight = { overdue: 3, warning: 2, ok: 1 };
    
    if (weight[statA.status] !== weight[statB.status]) {
      return weight[statB.status] - weight[statA.status];
    }
    
    return statA.daysLeft - statB.daysLeft;
  });

  return (
    <div>
      <div className="tab-header">
        <div>
          <h1>{t('choresTitle')}</h1>
          <p className="subtitle">{t('choresSub')}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={18} />
          <span>{t('newChore')}</span>
        </button>
      </div>

      {chores.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', opacity: 0.6 }}>
          <Sparkles size={48} style={{ marginBottom: '1rem', color: 'var(--color-chore)' }} />
          <p>{t('noChores')}</p>
        </div>
      ) : (
        <div className="cards-grid">
          {sortedChores.map(chore => {
            const { status, statusText, diffDays } = getChoreStatus(chore);
            const isCompletedToday = chore.lastCompleted === todayStr;

            return (
              <div 
                key={chore.id} 
                className={`glass-card card-chore chore-${status}`}
              >
                <div className="chore-card">
                  <div>
                    <div className={`chore-status-indicator status-${status}`}>
                      {status === 'overdue' && <AlertTriangle size={14} />}
                      <span>{statusText}</span>
                    </div>

                    <h3 style={{ marginBottom: '0.75rem' }}>{chore.name}</h3>

                    <div className="chore-meta">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} />
                        <span>{t('repeatEvery')} {chore.intervalDays} {lang === 'en' ? 'days' : 'дн.'}</span>
                      </div>
                      
                      <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>
                        {t('lastCompleted')}: {chore.lastCompleted ? (
                          chore.lastCompleted === todayStr 
                            ? (lang === 'en' ? 'Today' : 'Сегодня') 
                            : diffDays === 1 
                              ? (lang === 'en' ? 'Yesterday' : 'Вчера') 
                              : `${diffDays} ${lang === 'en' ? 'days ago' : 'дн. назад'} (${chore.lastCompleted})`
                        ) : t('neverCompleted')}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                    <button 
                      className="btn" 
                      style={{ 
                        flex: 1, 
                        justifyContent: 'center',
                        background: isCompletedToday ? 'var(--border-color)' : 'var(--color-task-bg)',
                        color: isCompletedToday ? 'var(--text-secondary)' : 'var(--color-task)',
                        border: '1px solid var(--glass-border)'
                      }}
                      onClick={() => completeChore(chore.id, todayStr)}
                    >
                      <CheckCircle2 size={16} />
                      <span>{isCompletedToday ? t('completedTodayBtn') : t('markCompletedBtn')}</span>
                    </button>
                    
                    <button 
                      className="btn-circle" 
                      style={{ color: 'var(--color-overdue)', background: 'var(--color-overdue-bg)' }}
                      onClick={() => { if (confirm(t('deleteChoreConfirm'))) deleteChore(chore.id); }}
                      title={t('deleteBtn')}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Модалка добавления Обязанности */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="btn-circle" style={{ position: 'absolute', top: '1rem', right: '1rem' }} onClick={() => setShowAddModal(false)}>
              <Trash2 size={18} />
            </button>
            <h2 style={{ marginBottom: '1.5rem' }}>{t('newChore')}</h2>
            
            <form onSubmit={handleAddChoreSubmit}>
              <div className="form-group">
                <label className="form-label">{t('choreName')}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder={lang === 'en' ? 'e.g. Wash dishes, Pay bills...' : 'Например: Помыть посуду, оплатить ЖКХ...'} 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  required 
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('repeatInterval')}</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={intervalDays} 
                  onChange={e => setIntervalDays(parseInt(e.target.value) || 1)} 
                  min="1" 
                  required
                />
              </div>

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
    </div>
  );
};
