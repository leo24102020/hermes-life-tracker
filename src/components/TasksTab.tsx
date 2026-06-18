import React, { useState } from 'react';
import { useApp, getLocalDateString } from '../context/AppContext';
import { Plus, Trash2, Clock, Check } from 'lucide-react';

export const TasksTab: React.FC = () => {
  const { tasks, addTask, deleteTask, toggleTaskCompleted, t, lang } = useApp();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [dueDate, setDueDate] = useState(getLocalDateString());
  const [timeSlot, setTimeSlot] = useState('');

  const defaultTimeSlots = [
    '07:30', '07:45', '08:00', '08:20', '09:00', '10:00', '11:00', '12:00', '13:00', '13:30', 
    '13:45', '14:00', '15:00', '15:15', '15:30', '16:00', '16:10', '16:30', '17:00', '18:00', 
    '19:00', '19:30', '20:00', '20:30', '21:00', '21:20', '21:30', '22:00', '22:30', '23:00'
  ];

  const [selectedDate, setSelectedDate] = useState(getLocalDateString());

  const tasksForSelectedDate = tasks.filter(t => t.dueDate === selectedDate);
  
  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addTask({
      title,
      priority,
      dueDate,
      timeSlot: timeSlot || undefined
    });

    setTitle('');
    setPriority('medium');
    setTimeSlot('');
    setShowAddModal(false);
  };

  const handleSlotClick = (slot: string) => {
    setTimeSlot(slot);
    setDueDate(selectedDate);
    setShowAddModal(true);
  };

  const sortedTasks = [...tasksForSelectedDate].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    return priorityWeight[b.priority] - priorityWeight[a.priority];
  });

  return (
    <div>
      <div className="tab-header">
        <div>
          <h1>{t('tasksTitle')}</h1>
          <p className="subtitle">{t('tasksSub')}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <input 
            type="date" 
            className="form-input" 
            style={{ width: 'auto', padding: '0.6rem 0.8rem' }}
            value={selectedDate} 
            onChange={e => setSelectedDate(e.target.value)} 
          />
          <button className="btn btn-primary" onClick={() => { setTimeSlot(''); setShowAddModal(true); }}>
            <Plus size={18} />
            <span>{t('newTask')}</span>
          </button>
        </div>
      </div>

      <div className="tasks-layout">
        {/* Список дел */}
        <div>
          <div className="glass-card" style={{ padding: '1.5rem', height: '100%' }}>
            <h2>
              {t('todoListFor')}{' '}
              {selectedDate === getLocalDateString() 
                ? t('today') 
                : selectedDate}
            </h2>
            
            {sortedTasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', opacity: 0.6 }}>
                <Check size={40} style={{ marginBottom: '1rem', color: 'var(--color-task)' }} />
                <p>{t('noTasks')}</p>
              </div>
            ) : (
              <div className="task-list">
                {sortedTasks.map(task => (
                  <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                    <div className="task-left">
                      <button 
                        className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                        onClick={() => toggleTaskCompleted(task.id)}
                      >
                        <Check size={14} strokeWidth={3} />
                      </button>
                      <div>
                        <span className="task-title">{task.title}</span>
                        {task.timeSlot && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            <Clock size={12} />
                            <span>{task.timeSlot}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span className={`task-badge ${task.priority}`}>
                        {task.priority === 'high' 
                          ? t('importanceHigh') 
                          : task.priority === 'medium' 
                            ? t('importanceMed') 
                            : t('importanceLow')}
                      </span>
                      <button 
                        style={{ color: 'var(--text-muted)', cursor: 'pointer' }}
                        onClick={() => { if(confirm(t('deleteTaskConfirm'))) deleteTask(task.id); }}
                        className="btn-circle"
                        title={t('deleteBtn')}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Hourly Planner */}
        <div>
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h2>{t('dailySchedule')}</h2>
            <p className="subtitle" style={{ fontSize: '0.8rem', marginBottom: '1.25rem' }}>{t('clickToInsert')}</p>
            
            <div className="schedule-container">
              {defaultTimeSlots.map(slot => {
                const taskInSlot = tasksForSelectedDate.find(t => t.timeSlot === slot);
                
                return (
                  <div 
                    key={slot} 
                    className={`schedule-slot ${taskInSlot ? 'filled' : ''}`}
                    onClick={() => !taskInSlot && handleSlotClick(slot)}
                    style={{ cursor: taskInSlot ? 'default' : 'pointer' }}
                  >
                    <div className="schedule-time">{slot}</div>
                    {taskInSlot ? (
                      <div className="schedule-event" style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, justifyContent: 'space-between' }}>
                        <span style={{ textDecoration: taskInSlot.completed ? 'line-through' : 'none', color: taskInSlot.completed ? 'var(--text-secondary)' : 'inherit' }}>
                          {taskInSlot.title}
                        </span>
                        <button 
                          className="btn-circle" 
                          style={{ width: '24px', height: '24px', background: 'none' }}
                          onClick={(e) => { e.stopPropagation(); toggleTaskCompleted(taskInSlot.id); }}
                        >
                          <Check size={12} style={{ color: taskInSlot.completed ? 'var(--color-task)' : 'var(--text-muted)' }} />
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>{t('addTimeSlot')}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Модалка добавления Дела */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="btn-circle" style={{ position: 'absolute', top: '1rem', right: '1rem' }} onClick={() => setShowAddModal(false)}>
              <Trash2 size={18} />
            </button>
            <h2 style={{ marginBottom: '1.5rem' }}>{t('newTask')}</h2>
            
            <form onSubmit={handleAddTaskSubmit}>
              <div className="form-group">
                <label className="form-label">{t('taskDesc')}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder={lang === 'en' ? 'e.g. Wash dishes, pay internet...' : 'Например: Помыть посуду, оплатить интернет...'} 
                  value={title} 
                  onChange={e => setTitle(e.target.value)} 
                  required 
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('priority')}</label>
                <select 
                  className="form-select" 
                  value={priority} 
                  onChange={e => setPriority(e.target.value as any)}
                >
                  <option value="high">{t('highPrio')}</option>
                  <option value="medium">{t('medPrio')}</option>
                  <option value="low">{t('lowPrio')}</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">{t('dueDate')}</label>
                  <input 
                    type="date" 
                    className="form-input" 
                    value={dueDate} 
                    onChange={e => setDueDate(e.target.value)} 
                    required 
                  />
                </div>
                
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">{t('timeSlot')}</label>
                  <select 
                    className="form-select" 
                    value={timeSlot} 
                    onChange={e => setTimeSlot(e.target.value)}
                  >
                    <option value="">{t('noTimeSlot')}</option>
                    {defaultTimeSlots.map(slot => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setShowAddModal(false)}>
                  {t('cancelBtn')}
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  {t('addBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
