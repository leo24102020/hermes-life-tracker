import { getLocalDateString, type Habit, type Task, type Chore } from '../context/AppContext';

interface AIResult {
  message: string;
  actionPerformed: boolean;
}

export const parseAICommand = (
  text: string,
  state: { habits: Habit[]; tasks: Task[]; chores: Chore[] },
  actions: {
    addHabit: (h: any) => void;
    deleteHabit: (id: string) => void;
    toggleHabitLog: (id: string, date: string, val?: number) => void;
    addTask: (t: any) => void;
    deleteTask: (id: string) => void;
    toggleTaskCompleted: (id: string) => void;
    addChore: (c: any) => void;
    deleteChore: (id: string) => void;
    completeChore: (id: string, date: string) => void;
  },
  lang: 'ru' | 'en'
): AIResult => {
  const clean = text.toLowerCase().trim();
  const todayStr = getLocalDateString();
  const isEn = lang === 'en';

  // ==========================================
  // 1. КОМАНДЫ ДОБАВЛЕНИЯ / ADD COMMANDS
  // ==========================================
  if (
    clean.includes('добав') || clean.includes('создай') || clean.includes('новый') || clean.includes('новая') || clean.includes('новое') ||
    clean.includes('add ') || clean.includes('create ') || clean.includes('new ')
  ) {
    
    // А. Привычка / Habit
    if (clean.includes('привыч') || clean.includes('habit')) {
      // Очищаем триггеры
      let name = text.replace(/(добавь|добавить|создай|создать|новый|новая|новое|привычку|привычка|add|create|new|habit)/ig, '').trim();
      
      // Парсим категорию / Category
      let category = isEn ? 'Health' : 'Здоровье';
      if (clean.includes('ум') || clean.includes('обучен') || clean.includes('mind') || clean.includes('learn')) {
        category = isEn ? 'Mind' : 'Ум';
      } else if (clean.includes('тел') || clean.includes('спорт') || clean.includes('body') || clean.includes('sport')) {
        category = isEn ? 'Body' : 'Тело';
      } else if (clean.includes('быт') || clean.includes('дом') || clean.includes('chore') || clean.includes('house')) {
        category = isEn ? 'Chores' : 'Быт';
      } else if (clean.includes('прод') || clean.includes('работ') || clean.includes('prod') || clean.includes('work')) {
        category = isEn ? 'Productivity' : 'Продуктивность';
      }
      
      // Чистим упоминания категорий из названия
      name = name.replace(/(в категории|категория|категории|in category|category|ум|обучение|тело|спорт|быт|продуктивность|health|mind|body|chores|productivity)/ig, '').trim();
      
      // Парсим цель / Target
      let type: 'yesno' | 'number' = 'yesno';
      let target = 1;
      let unit = '';
      
      const targetMatch = name.match(/(цель|целью|target|goal)\s*(\d+(\.\d+)?)\s*([a-zA-Zа-яА-Я]+)?/i);
      if (targetMatch) {
        type = 'number';
        target = parseFloat(targetMatch[2]) || 1;
        unit = targetMatch[4] || '';
        name = name.replace(targetMatch[0], '').trim();
      }

      name = name.replace(/(по имени|с названием|названием|под названием|named|called)/ig, '').trim();
      name = name.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();

      if (name.length > 1) {
        name = name.charAt(0).toUpperCase() + name.slice(1);
        actions.addHabit({ name, category, type, target, unit });
        
        return {
          message: isEn 
            ? `✨ Created new habit **"${name}"** (Category: ${category}${type === 'number' ? `, Target: ${target} ${unit}` : ''}). Good luck!`
            : `✨ Создана новая привычка **«${name}»** (Категория: ${category}${type === 'number' ? `, Цель: ${target} ${unit}` : ''}). Удачи в ее освоении!`,
          actionPerformed: true
        };
      }
    }

    // Б. Обязанность / Chore
    if (
      clean.includes('обязаннос') || clean.includes('бытов') || clean.includes('дело по дому') || clean.includes('кажды') ||
      clean.includes('chore') || clean.includes('duty') || clean.includes('every')
    ) {
      let name = text.replace(/(добавь|добавить|создай|создать|обязанность|обязанности|бытовое дело|дело по дому|add|create|chore|duty)/ig, '').trim();
      
      let intervalDays = 3;
      const intervalMatch = clean.match(/(каждые|каждый|каждую|every)\s*(\d+)?\s*(день|дня|дней|недел|месяц|day|days|week|month)/i);
      
      if (intervalMatch) {
        const numStr = intervalMatch[2];
        const period = intervalMatch[3];
        let num = numStr ? parseInt(numStr) : 1;
        
        if (period.includes('недел') || period.includes('week')) num *= 7;
        if (period.includes('месяц') || period.includes('month')) num *= 30;
        
        intervalDays = num;
        name = name.replace(new RegExp(intervalMatch[0], 'i'), '').trim();
      }

      name = name.replace(/(по имени|с названием|названием|под названием|named|called)/ig, '').trim();
      name = name.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();

      if (name.length > 1) {
        name = name.charAt(0).toUpperCase() + name.slice(1);
        actions.addChore({ name, intervalDays });
        return {
          message: isEn
            ? `🧹 Added new chore: **"${name}"** recurring every **${intervalDays} days**. Keep it clean!`
            : `🧹 Добавлена новая обязанность: **«${name}»** с интервалом повторения каждые **${intervalDays} дн.** Держи дом в чистоте!`,
          actionPerformed: true
        };
      }
    }

    // В. Задача / Task
    let title = text.replace(/(добавь|добавить|создай|создать|задачу|задача|дело|дела|add|create|task|todo)/ig, '').trim();
    
    // Парсим время / Time Slot
    let timeSlot = '';
    const timeMatch = clean.match(/(на|в|at)?\s*(\d{2}[:.]\d{2})/i);
    if (timeMatch) {
      timeSlot = timeMatch[2].replace('.', ':');
      title = title.replace(timeMatch[0], '').trim();
    }

    // Парсим приоритет / Priority
    let priority: 'high' | 'medium' | 'low' = 'medium';
    if (clean.includes('важн') || clean.includes('срочн') || clean.includes('высоки') || clean.includes('high') || clean.includes('urgent')) {
      priority = 'high';
    } else if (clean.includes('неважн') || clean.includes('низки') || clean.includes('low') || clean.includes('minor')) {
      priority = 'low';
    }

    title = title.replace(/(приоритет|важно|срочно|неважно|высокий|низкий|priority|high|medium|low)/ig, '').trim();
    title = title.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();

    if (title.length > 1) {
      title = title.charAt(0).toUpperCase() + title.slice(1);
      actions.addTask({
        title,
        priority,
        dueDate: todayStr,
        timeSlot: timeSlot || undefined
      });
      return {
        message: isEn
          ? `📋 Added task: **"${title}"** for today${timeSlot ? `, at: ${timeSlot}` : ''} (Priority: ${priority}).`
          : `📋 Добавил дело: **«${title}»** на сегодня${timeSlot ? `, время: ${timeSlot}` : ''} (Приоритет: ${priority === 'high' ? 'Высокий' : priority === 'medium' ? 'Средний' : 'Низкий'}).`,
        actionPerformed: true
      };
    }
  }

  // ==========================================
  // 2. ВЫПОЛНЕНИЕ / COMPLETE COMMANDS
  // ==========================================
  if (
    clean.includes('отмет') || clean.includes('сдела') || clean.includes('выполн') || clean.includes('готов') || 
    clean.includes('попил') || clean.includes('помыл') || clean.includes('оплат') || clean.includes('закры') ||
    clean.includes('done') || clean.includes('check') || clean.includes('log ') || clean.includes('complete') || 
    clean.includes('washed') || clean.includes('watered') || clean.includes('paid') || clean.includes('finish')
  ) {
    const targetName = clean.replace(/(отметь|отметить|сделал|сделано|выполнил|выполнено|готово|помыл|помыла|попил|попила|оплатил|оплатила|закрыл|закрыла|done|check|log|complete|washed|watered|paid|finished)/ig, '').trim();

    // Ищем в обязанностях (chores)
    const matchingChore = state.chores.find(c => 
      c.name.toLowerCase().includes(targetName) || 
      (targetName.length > 2 && c.name.toLowerCase().includes(targetName.slice(0, -1)))
    );

    if (matchingChore) {
      actions.completeChore(matchingChore.id, todayStr);
      return {
        message: isEn
          ? `✅ Great job! Chore **"${matchingChore.name}"** is marked completed. Schedule updated.`
          : `✅ Отличная работа! Бытовое дело **«${matchingChore.name}»** отмечено как выполненное. Срок обновлен.`,
        actionPerformed: true
      };
    }

    // Ищем в привычках (habits)
    const matchingHabit = state.habits.find(h => 
      !h.archived && 
      (h.name.toLowerCase().includes(targetName) || 
      (targetName.length > 2 && h.name.toLowerCase().includes(targetName.slice(0, -1))))
    );

    if (matchingHabit) {
      if (matchingHabit.type === 'yesno') {
        actions.toggleHabitLog(matchingHabit.id, todayStr);
        return {
          message: isEn
            ? `🔥 Habit **"${matchingHabit.name}"** is logged for today! Streak is alive.`
            : `🔥 Привычка **«${matchingHabit.name}»** успешно отмечена за сегодня! Серия продолжается.`,
          actionPerformed: true
        };
      } else {
        actions.toggleHabitLog(matchingHabit.id, todayStr, matchingHabit.target);
        return {
          message: isEn
            ? `🔥 Habit **"${matchingHabit.name}"** logged at 100% (${matchingHabit.target} ${matchingHabit.unit}). Rock on!`
            : `🔥 Привычка **«${matchingHabit.name}»** отмечена как выполненная на 100% (${matchingHabit.target} ${matchingHabit.unit}). Красава!`,
          actionPerformed: true
        };
      }
    }

    // Ищем в задачах (tasks)
    const matchingTask = state.tasks.find(t => 
      !t.completed && 
      (t.title.toLowerCase().includes(targetName) || 
      (targetName.length > 2 && t.title.toLowerCase().includes(targetName.slice(0, -1))))
    );

    if (matchingTask) {
      actions.toggleTaskCompleted(matchingTask.id);
      return {
        message: isEn
          ? `🎯 Task **"${matchingTask.title}"** is completed! Checked off from your list.`
          : `🎯 Задача **«${matchingTask.title}»** отмечена как выполненная! Минус одно дело из списка.`,
        actionPerformed: true
      };
    }
  }

  // ==========================================
  // 3. УДАЛЕНИЕ / DELETE COMMANDS
  // ==========================================
  if (
    clean.includes('удал') || clean.includes('сотр') || clean.includes('убер') ||
    clean.includes('delete') || clean.includes('remove') || clean.includes('erase')
  ) {
    const targetName = clean.replace(/(удали|удалить|сотри|стереть|убери|убрать|delete|remove|erase)/ig, '').trim();

    const matchingHabit = state.habits.find(h => h.name.toLowerCase().includes(targetName));
    if (matchingHabit) {
      actions.deleteHabit(matchingHabit.id);
      return {
        message: isEn
          ? `🗑️ Habit **"${matchingHabit.name}"** has been deleted.`
          : `🗑️ Привычка **«${matchingHabit.name}»** успешно удалена из вашей базы данных.`,
        actionPerformed: true
      };
    }

    const matchingTask = state.tasks.find(t => t.title.toLowerCase().includes(targetName));
    if (matchingTask) {
      actions.deleteTask(matchingTask.id);
      return {
        message: isEn
          ? `🗑️ Task **"${matchingTask.title}"** has been deleted.`
          : `🗑️ Дело **«${matchingTask.title}»** успешно удалено из списка задач.`,
        actionPerformed: true
      };
    }

    const matchingChore = state.chores.find(c => c.name.toLowerCase().includes(targetName));
    if (matchingChore) {
      actions.deleteChore(matchingChore.id);
      return {
        message: isEn
          ? `🗑️ Chore **"${matchingChore.name}"** has been deleted. One less worry!`
          : `🗑️ Обязанность **«${matchingChore.name}»** была удалена. Больше никаких забот!`,
        actionPerformed: true
      };
    }
  }

  // ==========================================
  // 4. НЕИЗВЕСТНЫЙ ВВОД / HELP RESPONSE
  // ==========================================
  if (isEn) {
    return {
      message: `🤖 Hello! I am your Hermes AI assistant. I can manage your habits, chores, and daily tasks.

**Commands you can write:**
* 📝 *"Add task Write code at 14:00 high"*
* ⚡ *"Add habit Workout category Body"*
* 🧹 *"Add chore Wash dishes every 1 day"*
* 🎯 *"Workout completed"* or *"Dishes washed"* (logs completion)
* 🗑️ *"Delete task Write code"*

What can I do for you today?`,
      actionPerformed: false
    };
  }

  return {
    message: `🤖 Привет, Леонид! Я твой ИИ-ассистент в Hermes Life Tracker. Я могу управлять твоими делами, привычками и уборкой.

**Примеры команд, которые я понимаю:**
* 📝 *«Добавь дело Написать код на 14:00 важно»*
* ⚡ *«Добавь привычку Зарядка в категории Тело»*
* 🧹 *«Добавь обязанность Помыть посуду каждые 1 день»*
* 🎯 *«Сделал зарядку»* или *«Посуда помыта»* (отметит выполнение)
* 🗑️ *«Удали задачу Написать код»*

Чем я могу помочь тебе прямо сейчас?`,
    actionPerformed: false
  };
};
