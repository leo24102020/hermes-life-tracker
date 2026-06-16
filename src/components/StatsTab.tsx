import React from 'react';
import { useApp, getLocalDateString } from '../context/AppContext';
import { Flame, CheckSquare, Wrench } from 'lucide-react';

export const StatsTab: React.FC = () => {
  const { habits, tasks, chores, t, lang } = useApp();
  const todayStr = getLocalDateString();

  // 1. Статистика привычек
  const activeHabits = habits.filter(h => !h.archived);
  const habitsLoggedToday = activeHabits.filter(h => h.logs[todayStr]?.completed).length;
  const habitCompletionRate = activeHabits.length > 0 
    ? Math.round((habitsLoggedToday / activeHabits.length) * 100) 
    : 0;

  const totalStreaks = activeHabits.reduce((acc, h) => {
    const logs = h.logs;
    const createdAt = h.createdAt;
    let currentStreak = 0;
    
    const today = getLocalDateString();
    const yesterday = getLocalDateString(new Date(Date.now() - 86400000));
    
    if (logs[today]?.completed || logs[today]?.skipped || logs[yesterday]?.completed || logs[yesterday]?.skipped) {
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
    return acc + currentStreak;
  }, 0);

  // 2. Статистика задач на сегодня
  const tasksToday = tasks.filter(t => t.dueDate === todayStr);
  const tasksCompletedToday = tasksToday.filter(t => t.completed).length;
  const tasksCompletionRate = tasksToday.length > 0 
    ? Math.round((tasksCompletedToday / tasksToday.length) * 100) 
    : 0;

  // 3. Статистика бытовых обязанностей
  const choresStatusCount = chores.reduce((acc, chore) => {
    const today = new Date(todayStr);
    const baseDateStr = chore.lastCompleted || chore.createdAt;
    const baseDate = new Date(baseDateStr);
    const diffTime = today.getTime() - baseDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const daysLeft = chore.lastCompleted ? (chore.intervalDays - diffDays) : 0;

    if (daysLeft < 0) {
      acc.overdue++;
    } else if (daysLeft <= 1) {
      acc.warning++;
    } else {
      acc.ok++;
    }
    return acc;
  }, { ok: 0, warning: 0, overdue: 0 });

  // Генерация данных за последние 7 дней для графиков
  const getLast7DaysData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = getLocalDateString(d);
      
      const habitsDone = habits.filter(h => h.logs[dateStr]?.completed).length;
      const tasksDone = tasks.filter(t => t.dueDate === dateStr && t.completed).length;
      const choresDone = chores.filter(c => c.lastCompleted === dateStr).length;
      
      const dayLabel = d.toLocaleDateString(lang === 'en' ? 'en-US' : 'ru-RU', { weekday: 'short' });
      
      data.push({
        dayLabel,
        habitsDone,
        tasksDone,
        choresDone,
        total: habitsDone + tasksDone + choresDone
      });
    }
    return data;
  };

  const chartData = getLast7DaysData();
  const maxVal = Math.max(...chartData.map(d => d.total), 1);

  return (
    <div>
      <div className="tab-header">
        <div>
          <h1>{t('statsTitle')}</h1>
          <p className="subtitle">{t('statsSub')}</p>
        </div>
      </div>

      <div className="stats-summary">
        <div className="stat-widget">
          <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--color-habit)', marginBottom: '0.5rem' }}>
            <Flame size={24} fill="var(--color-habit)" />
          </div>
          <p className="subtitle" style={{ fontSize: '0.85rem' }}>{t('totalStreakWidget')}</p>
          <div className="stat-widget-num habit">{totalStreaks}🔥</div>
          <p style={{ fontSize: '0.75rem', opacity: 0.7 }}>{t('loggedToday')}: {habitCompletionRate}%</p>
        </div>

        <div className="stat-widget">
          <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--color-task)', marginBottom: '0.5rem' }}>
            <CheckSquare size={24} />
          </div>
          <p className="subtitle" style={{ fontSize: '0.85rem' }}>{t('todayTasksWidget')}</p>
          <div className="stat-widget-num task">{tasksCompletedToday}/{tasksToday.length}</div>
          <p style={{ fontSize: '0.75rem', opacity: 0.7 }}>{t('completionRate')}: {tasksCompletionRate}%</p>
        </div>

        <div className="stat-widget">
          <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--color-chore)', marginBottom: '0.5rem' }}>
            <Wrench size={24} />
          </div>
          <p className="subtitle" style={{ fontSize: '0.85rem' }}>{t('choresHealthWidget')}</p>
          <div className="stat-widget-num chore" style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
            <span style={{ color: 'var(--color-ok)' }}>{choresStatusCount.ok}</span>
            <span style={{ color: 'var(--color-warning)' }}>{choresStatusCount.warning}</span>
            <span style={{ color: 'var(--color-overdue)' }}>{choresStatusCount.overdue}</span>
          </div>
          <p style={{ fontSize: '0.75rem', opacity: 0.7 }}>{t('statusLegend')}</p>
        </div>
      </div>

      {/* SVG График активности */}
      <div className="glass-card" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h2>{t('weeklyActivity')}</h2>
            <p className="subtitle" style={{ fontSize: '0.8rem' }}>{t('weeklyActivitySub')}</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div style={{ width: '10px', height: '10px', background: 'var(--color-habit)', borderRadius: '2px' }} />
              <span>{t('legendHabits')}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div style={{ width: '10px', height: '10px', background: 'var(--color-task)', borderRadius: '2px' }} />
              <span>{t('legendTasks')}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div style={{ width: '10px', height: '10px', background: 'var(--color-chore)', borderRadius: '2px' }} />
              <span>{t('legendChores')}</span>
            </div>
          </div>
        </div>

        <div className="chart-container">
          <div className="bar-chart">
            {chartData.map((d, index) => {
              const habitHeight = (d.habitsDone / maxVal) * 100;
              const taskHeight = (d.tasksDone / maxVal) * 100;
              const choreHeight = (d.choresDone / maxVal) * 100;

              return (
                <div key={index} className="bar-col">
                  <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{d.total}</span>
                  
                  <div style={{ 
                    width: '32px', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    justifyContent: 'flex-end', 
                    height: '100%',
                    background: 'rgba(255, 255, 255, 0.02)',
                    borderRadius: '6px',
                    overflow: 'hidden'
                  }}>
                    {d.choresDone > 0 && <div className="bar-fill chore" style={{ height: `${choreHeight}%` }} title={`${t('legendChores')}: ${d.choresDone}`} />}
                    {d.tasksDone > 0 && <div className="bar-fill task" style={{ height: `${taskHeight}%` }} title={`${t('legendTasks')}: ${d.tasksDone}`} />}
                    {d.habitsDone > 0 && <div className="bar-fill habit" style={{ height: `${habitHeight}%` }} title={`${t('legendHabits')}: ${d.habitsDone}`} />}
                  </div>
                  
                  <span className="bar-label">{d.dayLabel}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
