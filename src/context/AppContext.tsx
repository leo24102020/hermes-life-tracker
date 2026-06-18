import React, { createContext, useContext, useState, useEffect } from 'react';
import { parseAICommand } from '../utils/aiParser';
import { supabase } from '../utils/supabaseClient';
import type { User } from '@supabase/supabase-js';

// Интерфейсы данных
export interface AIMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: string;
}

export const translations: Record<'ru' | 'en', Record<string, string>> = {
  ru: {
    appName: "Hermes Life",
    habits: "Привычки",
    tasks: "Дела и Расписание",
    chores: "Обязанности",
    analytics: "Аналитика",
    lightTheme: "Светлая тема",
    darkTheme: "Темная тема",
    exportData: "Экспорт бэкапа",
    importData: "Импорт бэкапа",
    
    // Habits Tab
    habitsTitle: "Твои Привычки",
    habitsSub: "Мелкие шаги ведут к большим изменениям",
    newHabit: "Новая Привычка",
    noHabits: "Привычек пока нет. Добавь первую, чтобы начать путь!",
    habitName: "Название привычки",
    habitCategory: "Категория",
    habitType: "Тип привычки",
    yesNoType: "Да / Нет (чекбокс)",
    numericType: "Числовая (цель)",
    targetNum: "Цель (число)",
    unitLabel: "Ед. измерения",
    progressToday: "Прогресс сегодня",
    history28: "История (28 дней)",
    currentStreak: "Текущая серия",
    recordStreak: "Рекорд",
    archiveBtn: "Архив",
    deleteBtn: "Удалить",
    cancelBtn: "Отмена",
    createBtn: "Создать",
    saveBtn: "Сохранить",
    enterValue: "Введите значение",
    skipDay: "Пропустить день",
    logProgress: "Отметить прогресс",
    deleteHabitConfirm: "Удалить эту привычку навсегда?",

    // Tasks Tab
    tasksTitle: "Дела и Расписание",
    tasksSub: "Планируй свой день по часам и держи фокус",
    newTask: "Новое Дело",
    todoListFor: "Список дел на",
    today: "сегодня",
    dueDate: "Дата",
    noTasks: "Все дела сделаны! Или еще ничего не добавлено.",
    timeSlot: "Слот времени",
    priority: "Приоритет",
    highPrio: "Высокий (Важно)",
    medPrio: "Средний",
    lowPrio: "Низкий (Второстепенно)",
    importanceHigh: "важно",
    importanceMed: "средне",
    importanceLow: "неважно",
    dailySchedule: "Расписание дня",
    clickToInsert: "Кликни на слот, чтобы вставить задачу",
    addTimeSlot: "+ Добавить дело",
    noTimeSlot: "Без времени",
    taskDesc: "Описание задачи",
    addBtn: "Добавить",
    deleteTaskConfirm: "Удалить эту задачу?",

    // Chores Tab
    choresTitle: "Бытовые дела и Обязанности",
    choresSub: "Следи за порядком и оплатой счетов без напоминаний",
    newChore: "Новая Обязанность",
    noChores: "Обязанностей пока нет. Заведи дела вроде 'Помыть посуду' или 'Оплатить коммуналку'.",
    repeatEvery: "Повторять каждые",
    daysUnit: "дн.",
    lastCompleted: "Последнее выполнение",
    neverCompleted: "Ни разу",
    completedTodayBtn: "Выполнено сегодня",
    markCompletedBtn: "Отметить выполнение",
    deleteChoreConfirm: "Удалить эту обязанность?",
    choreName: "Название обязанности",
    repeatInterval: "Интервал повторения (дней)",
    overdueBy: "Просрочено на",
    dueToday: "Срок сегодня!",
    dueTomorrow: "Срок завтра",
    dueIn: "Пора делать через",
    yesterday: "Вчера",
    daysAgo: "дн. назад",

    // Stats Tab
    statsTitle: "Аналитика",
    statsSub: "Твои успехи и продуктивность в цифрах",
    totalStreakWidget: "Суммарная серия привычек",
    todayTasksWidget: "Прогресс задач на сегодня",
    choresHealthWidget: "Здоровье бытовых обязанностей",
    loggedToday: "Выполнено сегодня",
    completionRate: "Успеваемость",
    statusLegend: "Норма / Скоро срок / Просрочено",
    weeklyActivity: "Активность за неделю",
    weeklyActivitySub: "Суммарно выполненные привычки, задачи и обязанности",
    legendHabits: "Привычки",
    legendTasks: "Дела",
    legendChores: "Быт",

    // AI Panel
    aiAssistant: "Hermes AI",
    clearChat: "Очистить чат",
    aiGreeting: "🤖 Привет, Леонид! Я твой ИИ-ассистент в Hermes Life Tracker. Я могу быстро добавлять дела, привычки и обязанности. Просто напиши мне фразу вроде «Добавь дело Написать код на 14:00 важно» или «Оплатил коммуналку» и я сделаю это за тебя!",
    aiInputPlaceholder: "Напиши команду...",
    aiImportSuccess: "Данные успешно импортированы!",
    aiImportError: "Ошибка при импорте. Проверьте формат файла.",
    aiClearSuccess: "🤖 Привет! История очищена. Чем я могу помочь тебе с привычками и расписанием?",

    // Auth & Sync
    authTitleSignIn: "Вход в аккаунт",
    authTitleSignUp: "Регистрация в Hermes Life",
    emailLabel: "Электронная почта (Email)",
    passwordLabel: "Пароль",
    nameLabel: "Твое имя",
    signInBtn: "Войти",
    signUpBtn: "Зарегистрироваться",
    switchToSignUp: "Создать аккаунт",
    switchToSignIn: "Войти",
    noAccount: "Еще нет аккаунта?",
    haveAccount: "Уже есть аккаунт?",
    authError: "Ошибка авторизации: ",
    authSuccess: "Вы успешно вошли!",
    authLoading: "Загрузка...",
    signOutBtn: "Выйти из аккаунта",
    syncStatusSynced: "Синхронизировано с облаком",
    syncStatusSyncing: "Синхронизация...",
    syncStatusError: "Ошибка синхронизации",
    syncStatusOffline: "Оффлайн (нет сети)",
    syncNowBtn: "Синхронизировать сейчас",
    connectedToCloud: "Облако активно",

    // PWA Install
    installAppBtn: "Установить приложение",
    installTitle: "Установка Hermes Life",
    installDesc: "Установите Hermes Life на телефон или компьютер для быстрого запуска, работы во весь экран и оффлайн-доступа.",
    installIOSGuide: "📱 Нажмите кнопку «Поделиться» 📤 внизу экрана в Safari, затем прокрутите меню и выберите «На экран Домой» ➕.",
    installAndroidGuide: "🤖 Нажмите кнопку «Установить» ниже или выберите «Добавить на главный экран» в меню настроек Chrome.",
    installPCGuide: "💻 Нажмите кнопку «Установить» ниже или воспользуйтесь иконкой компьютера в правой части адресной строки браузера.",
    closeBtn: "Закрыть",

    // Landing Page
    landingTitle: "Твой личный жизненный CRM-трекер",
    landingSub: "Управляйте привычками, расписанием и бытом с помощью встроенного ИИ Google Gemini. Полная оффлайн-автономия и безопасность ваших данных.",
    openTrackerBtn: "Запустить трекер",
    shareLinkBtn: "Поделиться с друзьями",
    shareLinkSuccess: "Ссылка и крутое описание скопированы! Отправь её Денису или другим друзьям в Telegram/WhatsApp 🚀",
    featureAiTitle: "🤖 Умный ИИ-Ассистент",
    featureAiDesc: "Добавляйте и отмечайте дела, привычки и обязанности простыми фразами. Нейросеть Gemini сама всё распознает и распланирует.",
    featureHabitsTitle: "📅 Серии Привычек",
    featureHabitsDesc: "28-дневная интерактивная сетка активности с автоматическим подсчетом рекордов выполнения и графиком серий.",
    featureChoresTitle: "🧹 Бытовой CRM",
    featureChoresDesc: "Светофорная индикация домашних обязанностей (мытье посуды, оплата счетов) напомнит о сроках выполнения.",
    featureOfflineTitle: "🔒 Защита и Offline-First",
    featureOfflineDesc: "Все данные хранятся локально на вашем устройстве. Облачная синхронизация работает по вашему желанию через Supabase.",
    welcomeBack: "Добро пожаловать в Hermes Life!"
  },
  en: {
    appName: "Hermes Life",
    habits: "Habits",
    tasks: "Tasks & Schedule",
    chores: "Chores",
    analytics: "Analytics",
    lightTheme: "Light Theme",
    darkTheme: "Dark Theme",
    exportData: "Export Backup",
    importData: "Import Backup",
    
    // Habits Tab
    habitsTitle: "Your Habits",
    habitsSub: "Small steps lead to big achievements",
    newHabit: "New Habit",
    noHabits: "No habits yet. Add your first habit to get started!",
    habitName: "Habit name",
    habitCategory: "Category",
    habitType: "Habit Type",
    yesNoType: "Yes / No (checkbox)",
    numericType: "Numeric (target)",
    targetNum: "Target (number)",
    unitLabel: "Unit",
    progressToday: "Progress today",
    history28: "History (28 days)",
    currentStreak: "Current streak",
    recordStreak: "Record",
    archiveBtn: "Archive",
    deleteBtn: "Delete",
    cancelBtn: "Cancel",
    createBtn: "Create",
    saveBtn: "Save",
    enterValue: "Enter value",
    skipDay: "Skip Day",
    logProgress: "Log Progress",
    deleteHabitConfirm: "Delete this habit permanently?",

    // Tasks Tab
    tasksTitle: "Tasks & Schedule",
    tasksSub: "Plan your day hourly and stay focused",
    newTask: "New Task",
    todoListFor: "To-Do List for",
    today: "today",
    dueDate: "Date",
    noTasks: "All done! Or nothing added yet.",
    timeSlot: "Time Slot",
    priority: "Priority",
    highPrio: "High (Important)",
    medPrio: "Medium",
    lowPrio: "Low (Minor)",
    importanceHigh: "high",
    importanceMed: "medium",
    importanceLow: "minor",
    dailySchedule: "Daily Schedule",
    clickToInsert: "Click on slot to insert task",
    addTimeSlot: "+ Add task",
    noTimeSlot: "No time",
    taskDesc: "Task description",
    addBtn: "Add",
    deleteTaskConfirm: "Delete this task?",

    // Chores Tab
    choresTitle: "Household Chores & Duties",
    choresSub: "Keep your environment clean and bills paid on time",
    newChore: "New Chore",
    noChores: "No chores yet. Add tasks like 'Wash dishes' or 'Pay utility bills'.",
    repeatEvery: "Repeat every",
    daysUnit: "d.",
    lastCompleted: "Last completed",
    neverCompleted: "Never",
    completedTodayBtn: "Completed today",
    markCompletedBtn: "Mark completed",
    deleteChoreConfirm: "Delete this chore?",
    choreName: "Chore name",
    repeatInterval: "Repeat interval (days)",
    overdueBy: "Overdue by",
    dueToday: "Due today!",
    dueTomorrow: "Due tomorrow",
    dueIn: "Due in",
    yesterday: "Yesterday",
    daysAgo: "days ago",

    // Stats Tab
    statsTitle: "Analytics",
    statsSub: "Your achievements and productivity in stats",
    totalStreakWidget: "Total Habits Streak",
    todayTasksWidget: "Today's Tasks Progress",
    choresHealthWidget: "Chores Status Health",
    loggedToday: "Logged today",
    completionRate: "Completion rate",
    statusLegend: "OK / Due / Overdue",
    weeklyActivity: "Weekly Activity",
    weeklyActivitySub: "Total habits, tasks and chores completed",
    legendHabits: "Habits",
    legendTasks: "Tasks",
    legendChores: "Chores",

    // AI Panel
    aiAssistant: "Hermes AI",
    clearChat: "Clear chat",
    aiGreeting: "🤖 Hello, Leonid! I am your AI assistant in Hermes Life Tracker. I can quickly add tasks, habits, and chores. Just type something like 'Add task Work out at 18:00' or 'Dishes washed' and I'll do it for you!",
    aiInputPlaceholder: "Type a command...",
    aiImportSuccess: "Backup data successfully imported!",
    aiImportError: "Failed to import. Please check file format.",
    aiClearSuccess: "🤖 Hello! Chat history cleared. How can I help you with your habits and schedule?",

    // Auth & Sync
    authTitleSignIn: "Sign In",
    authTitleSignUp: "Sign Up to Hermes Life",
    emailLabel: "Email Address",
    passwordLabel: "Password",
    nameLabel: "Your Name",
    signInBtn: "Sign In",
    signUpBtn: "Sign Up",
    switchToSignUp: "Create account",
    switchToSignIn: "Sign In",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    authError: "Auth Error: ",
    authSuccess: "Successfully signed in!",
    authLoading: "Loading...",
    signOutBtn: "Sign Out",
    syncStatusSynced: "Synced with Cloud",
    syncStatusSyncing: "Syncing...",
    syncStatusError: "Sync Error",
    syncStatusOffline: "Offline (no network)",
    syncNowBtn: "Sync Now",
    connectedToCloud: "Cloud connected",

    // PWA Install
    installAppBtn: "Install App",
    installTitle: "Install Hermes Life",
    installDesc: "Install Hermes Life on your mobile device or computer for instant launch, full screen display and offline access.",
    installIOSGuide: "📱 Tap «Share» 📤 button in Safari, scroll and choose «Add to Home Screen» ➕.",
    installAndroidGuide: "🤖 Click the «Install» button below or select «Add to Home screen» in Chrome menu settings.",
    installPCGuide: "💻 Click the «Install» button below or use the computer icon in the browser address bar.",
    closeBtn: "Close",

    // Landing Page
    landingTitle: "Your Personal Life CRM Tracker",
    landingSub: "Manage habits, schedule and chores with integrated Google Gemini AI. Complete offline autonomy and data security.",
    openTrackerBtn: "Launch Tracker",
    shareLinkBtn: "Invite Friends",
    shareLinkSuccess: "Link and promo description copied to clipboard! Send it to Denis or other friends on Telegram/WhatsApp 🚀",
    featureAiTitle: "🤖 Smart AI Assistant",
    featureAiDesc: "Add and log habits, tasks and chores using simple language. Gemini AI parses and schedules everything automatically.",
    featureHabitsTitle: "📅 Habits Streaks",
    featureHabitsDesc: "28-day interactive activity grid with streak records and custom metrics.",
    featureChoresTitle: "🧹 Household CRM",
    featureChoresDesc: "Color-coded urgency alerts for repeating duties (dishes, watering plants, utility bills) keep you on schedule.",
    featureOfflineTitle: "🔒 Secure & Offline-First",
    featureOfflineDesc: "All data is saved locally on your device. Cloud sync via Supabase works solely at your preference.",
    welcomeBack: "Welcome back to Hermes Life!"
  }
};

export interface Habit {
  id: string;
  name: string;
  category: string;
  type: 'yesno' | 'number';
  target: number;
  unit: string;
  createdAt: string;
  logs: Record<string, { completed: boolean; value?: number; skipped?: boolean }>;
  archived: boolean;
  reminderTime?: string;
  updatedAt?: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  dueDate: string; // YYYY-MM-DD
  timeSlot?: string;
  updatedAt?: string;
}

export interface Chore {
  id: string;
  name: string;
  intervalDays: number;
  lastCompleted?: string;
  createdAt: string;
  updatedAt?: string;
}

interface AppContextType {
  habits: Habit[];
  tasks: Task[];
  chores: Chore[];
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  
  // Операции с привычками
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'logs' | 'archived' | 'updatedAt'>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitLog: (id: string, date: string, value?: number, skipped?: boolean) => void;
  archiveHabit: (id: string) => void;
  
  // Операции с задачами
  addTask: (task: Omit<Task, 'id' | 'completed' | 'updatedAt'>) => void;
  deleteTask: (id: string) => void;
  toggleTaskCompleted: (id: string) => void;
  
  // Операции с обязанностями (делами по дому)
  addChore: (chore: Omit<Chore, 'id' | 'createdAt' | 'updatedAt'>) => void;
  deleteChore: (id: string) => void;
  completeChore: (id: string, date: string) => void;
  
  // Бэкап
  exportData: () => void;
  importData: (jsonData: string) => boolean;
  
  // ИИ Чат
  aiMessages: AIMessage[];
  sendAIMessage: (text: string) => void;
  clearAIChat: () => void;

  // Локализация
  lang: 'ru' | 'en';
  setLang: (lang: 'ru' | 'en') => void;
  t: (key: string) => string;

  // Авторизация и Синхронизация
  user: User | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error' | 'offline';
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, name: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  triggerSync: () => Promise<void>;

  // PWA Установка
  deferredPrompt: any;
  isInstallModalOpen: boolean;
  setIsInstallModalOpen: (open: boolean) => void;
  isStandalone: boolean;
  installPWA: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const getLocalDateString = (dateObj: Date = new Date()) => {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const mergeData = <T extends { id: string; updatedAt?: string }>(localArr: T[], serverArr: T[]): T[] => {
  const mergedMap = new Map<string, T>();
  localArr.forEach(item => mergedMap.set(item.id, item));
  serverArr.forEach(serverItem => {
    const localItem = mergedMap.get(serverItem.id);
    if (!localItem) {
      mergedMap.set(serverItem.id, serverItem);
    } else {
      const localTime = localItem.updatedAt ? new Date(localItem.updatedAt).getTime() : 0;
      const serverTime = serverItem.updatedAt ? new Date(serverItem.updatedAt).getTime() : 0;
      if (serverTime > localTime) {
        mergedMap.set(serverItem.id, serverItem);
      }
    }
  });
  return Array.from(mergedMap.values());
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [habits, setHabits] = useState<Habit[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [chores, setChores] = useState<Chore[]>([]);
  const [aiMessages, setAiMessages] = useState<AIMessage[]>([]);
  const [lang, setLangState] = useState<'ru' | 'en'>('ru');

  // Переменные состояния для авторизации и синхронизации
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error' | 'offline'>(
    navigator.onLine ? 'idle' : 'offline'
  );

  // Переменные состояния PWA установки
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  // Хелпер для переводов
  const t = (key: string): string => {
    return translations[lang][key] || translations['ru'][key] || key;
  };

  const setLang = (newLang: 'ru' | 'en') => {
    setLangState(newLang);
    localStorage.setItem('habitus_lang', newLang);
  };

  // Эффект для PWA инсталляции
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Проверяем standalone режим
    const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || 
                             (navigator as any).standalone;
    setIsStandalone(!!isStandaloneMode);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const installPWA = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the PWA install prompt');
          setDeferredPrompt(null);
        }
      });
    } else {
      setIsInstallModalOpen(true);
    }
  };

  // Эффект для отслеживания сети
  useEffect(() => {
    const handleOnline = () => {
      setSyncStatus(prev => prev === 'offline' ? 'idle' : prev);
      if (user) triggerSync();
    };
    const handleOffline = () => setSyncStatus('offline');

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [user]);

  // Эффект для инициализации Supabase сессии
  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      const activeUser = session?.user ?? null;
      setUser(activeUser);
      if (activeUser) {
        triggerSync(activeUser);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const activeUser = session?.user ?? null;
      setUser(activeUser);
      if (activeUser) {
        triggerSync(activeUser);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Первоначальная загрузка локальных данных
  useEffect(() => {
    const savedLang = localStorage.getItem('habitus_lang') as 'ru' | 'en';
    if (savedLang) {
      setLangState(savedLang);
    }

    const savedChat = sessionStorage.getItem('habitus_ai_chat');
    if (savedChat) {
      setAiMessages(JSON.parse(savedChat));
    } else {
      const initialMessage: AIMessage = {
        id: 'ai_init',
        text: savedLang === 'en' ? translations.en.aiGreeting : translations.ru.aiGreeting,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      };
      setAiMessages([initialMessage]);
      sessionStorage.setItem('habitus_ai_chat', JSON.stringify([initialMessage]));
    }

    const savedTheme = localStorage.getItem('habitus_theme') as 'dark' | 'light';
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.className = savedTheme === 'light' ? 'light-theme' : '';
    }

    const savedHabits = localStorage.getItem('habitus_habits');
    const savedTasks = localStorage.getItem('habitus_tasks');
    const savedChores = localStorage.getItem('habitus_chores');

    const todayStr = getLocalDateString();
    const yesterdayStr = getLocalDateString(new Date(Date.now() - 86400000));
    const twoDaysAgoStr = getLocalDateString(new Date(Date.now() - 172800000));

    if (savedHabits) {
      setHabits(JSON.parse(savedHabits));
    } else {
      const demoHabits: Habit[] = [
        {
          id: 'h1',
          name: 'Пить 2 литра воды',
          category: 'Здоровье',
          type: 'number',
          target: 2,
          unit: 'л',
          createdAt: twoDaysAgoStr,
          archived: false,
          logs: {
            [twoDaysAgoStr]: { completed: true, value: 2 },
            [yesterdayStr]: { completed: true, value: 2.2 },
          },
          updatedAt: new Date().toISOString()
        },
        {
          id: 'h2',
          name: 'Чтение книги',
          category: 'Ум',
          type: 'number',
          target: 20,
          unit: 'стр',
          createdAt: twoDaysAgoStr,
          archived: false,
          logs: {
            [twoDaysAgoStr]: { completed: true, value: 20 },
            [yesterdayStr]: { completed: false, value: 5 },
          },
          updatedAt: new Date().toISOString()
        },
        {
          id: 'h3',
          name: 'Медитация и растяжка',
          category: 'Тело',
          type: 'yesno',
          target: 1,
          unit: '',
          createdAt: twoDaysAgoStr,
          archived: false,
          logs: {
            [twoDaysAgoStr]: { completed: true },
            [yesterdayStr]: { completed: false, skipped: true },
          },
          updatedAt: new Date().toISOString()
        }
      ];
      setHabits(demoHabits);
      localStorage.setItem('habitus_habits', JSON.stringify(demoHabits));
    }

    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    } else {
      const demoTasks: Task[] = [
        {
          id: 't1',
          title: 'Подготовить макет для нового проекта',
          completed: false,
          priority: 'high',
          dueDate: todayStr,
          timeSlot: '10:00',
          updatedAt: new Date().toISOString()
        },
        {
          id: 't2',
          title: 'Силовая тренировка в зале',
          completed: false,
          priority: 'medium',
          dueDate: todayStr,
          timeSlot: '17:30',
          updatedAt: new Date().toISOString()
        },
        {
          id: 't3',
          title: 'Разобрать почту и ответить клиентам',
          completed: true,
          priority: 'low',
          dueDate: todayStr,
          timeSlot: '09:00',
          updatedAt: new Date().toISOString()
        }
      ];
      setTasks(demoTasks);
      localStorage.setItem('habitus_tasks', JSON.stringify(demoTasks));
    }

    if (savedChores) {
      setChores(JSON.parse(savedChores));
    } else {
      const demoChores: Chore[] = [
        {
          id: 'c1',
          name: 'Помыть посуду и убрать кухню',
          intervalDays: 1,
          lastCompleted: yesterdayStr,
          createdAt: twoDaysAgoStr,
          updatedAt: new Date().toISOString()
        },
        {
          id: 'c2',
          name: 'Полить домашние цветы',
          intervalDays: 3,
          lastCompleted: twoDaysAgoStr,
          createdAt: twoDaysAgoStr,
          updatedAt: new Date().toISOString()
        },
        {
          id: 'c3',
          name: 'Оплатить счета за коммуналку',
          intervalDays: 30,
          lastCompleted: getLocalDateString(new Date(Date.now() - 25 * 86400000)),
          createdAt: twoDaysAgoStr,
          updatedAt: new Date().toISOString()
        }
      ];
      setChores(demoChores);
      localStorage.setItem('habitus_chores', JSON.stringify(demoChores));
    }

    // --- Leonid's Tracker Custom Logic ---

    // 1. Setup Leonid's specific Habits
    if (!localStorage.getItem('habitus_leonid_habits_v1')) {
      const currentHabits = savedHabits ? JSON.parse(savedHabits) : JSON.parse(localStorage.getItem('habitus_habits') || '[]');
      const newHabits = [
        { name: 'Витамин D3+K2 + Комплекс B', category: 'Здоровье', type: 'yesno', target: 1, unit: '' },
        { name: 'Креатин', category: 'Здоровье', type: 'number', target: 5, unit: 'г' },
        { name: 'Л-теанин (утро)', category: 'Здоровье', type: 'number', target: 200, unit: 'мг' },
        { name: 'Магний бисглицинат', category: 'Здоровье', type: 'number', target: 400, unit: 'мг' },
        { name: 'Глицин (ночь)', category: 'Здоровье', type: 'number', target: 10, unit: 'г' },
        { name: 'Л-теанин (ночь)', category: 'Здоровье', type: 'number', target: 200, unit: 'мг' },
        { name: 'Зарядка/мобилити', category: 'Тело', type: 'yesno', target: 1, unit: '' },
      ];
      const toAdd = newHabits.map(h => ({
        id: `lh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...h,
        type: h.type as 'yesno' | 'number',
        createdAt: getLocalDateString(),
        archived: false,
        logs: {},
        updatedAt: new Date().toISOString()
      }));
      const updatedHabits = [...currentHabits, ...toAdd];
      setHabits(updatedHabits);
      localStorage.setItem('habitus_habits', JSON.stringify(updatedHabits));
      localStorage.setItem('habitus_leonid_habits_v1', 'true');
    }

    // 2. Generate daily routine as Tasks
    const todayStrRoutine = getLocalDateString();
    if (!localStorage.getItem(`habitus_routine_${todayStrRoutine}`)) {
      const currentTasks = savedTasks ? JSON.parse(savedTasks) : JSON.parse(localStorage.getItem('habitus_tasks') || '[]');
      const today = new Date();
      const day = today.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
      const newTasks: Task[] = [];

      const addT = (title: string, timeSlot: string, priority: 'high' | 'medium' | 'low' = 'medium') => {
        newTasks.push({
          id: `rt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          title, completed: false, priority, dueDate: todayStrRoutine, timeSlot, updatedAt: new Date().toISOString()
        });
      };

      if (day !== 0) {
        addT('Подъём, вода, заправить кровать', '07:30', 'high');
        addT('Зарядка/мобилити', '07:45', 'medium');
        addT('Завтрак + D3+K2, B, Креатин, Теанин', '08:00', 'high');
        addT('Сборы, дорога', '08:20', 'low');
      } else {
        addT('Спокойное утро, вода, зарядка, завтрак', '08:00', 'high');
      }

      if (day >= 1 && day <= 5) {
        addT('Приёмная комиссия (фокус)', '10:00', 'high');
        addT('Обед', '13:00', 'medium');
        addT('Прогулка/свет', '13:30', 'low');
      }

      if (day === 1 || day === 3 || day === 5) {
        addT('Блок учёбы 1', '13:45', 'high');
        addT('Работа/оргдела', '15:15', 'medium');
        addT('Блок учёбы 2', '16:00', 'high');
        addT('Догрузка по комиссии', '17:00', 'low');
        addT('Дорога домой, ужин', '18:00', 'medium');
        addT('Бытовой блок: кухня, мусор', '19:00', 'medium');
        addT('Блок учёбы 3 (повтор/статья)', '19:30', 'high');
        addT('Онлайн (YouTube/Insta)', '20:30', 'low');
        addT('Оффлайн: книга, дневник, план', '21:00', 'high');
        addT('Душ, подготовка одежды', '21:30', 'medium');
        addT('Растяжка/расслабление', '22:00', 'medium');
        addT('Добавки: Магний, Глицин, Теанин', '22:30', 'high');
        addT('Сон (без телефона)', '23:00', 'high');
      } else if (day === 2 || day === 4) {
        addT('Работа по комиссии', '13:45', 'medium');
        addT('Блок учёбы (40 мин)', '15:30', 'high');
        addT('Сборы, перекус', '16:10', 'low');
        addT('Тренировка с детьми', '18:00', 'high');
        addT('Дорога домой + ужин', '20:00', 'medium');
        addT('Кухня, быстрый порядок', '21:00', 'low');
        addT('Оффлайн-личное время', '21:20', 'high');
        addT('Душ, добавки, сон', '22:00', 'high');
      } else if (day === 6) {
        addT('Приёмная комиссия', '10:00', 'high');
        addT('Обед + свет/прогулка', '14:00', 'medium');
        addT('Зал (для себя)', '15:00', 'high');
        addT('Душ, восстановление', '16:30', 'low');
        addT('Мощный блок учёбы (2x45 мин)', '17:00', 'high');
        addT('Быт, личное время', '19:00', 'medium');
        addT('Добавки, выключение, сон', '22:30', 'high');
      } else if (day === 0) {
        addT('Зал или активная прогулка', '10:00', 'high');
        addT('Обед', '12:00', 'medium');
        addT('Учебный блок (англ+философия)', '13:00', 'high');
        addT('Статья (структура/правки)', '15:00', 'high');
        addT('Свободное время', '17:00', 'low');
        addT('Бытовые дела (уборка)', '19:00', 'medium');
        addT('Оффлайн, душ, добавки, сон', '20:00', 'high');
      }

      if (newTasks.length > 0) {
        const updatedTasks = [...currentTasks, ...newTasks];
        setTasks(updatedTasks);
        localStorage.setItem('habitus_tasks', JSON.stringify(updatedTasks));
      }
      localStorage.setItem(`habitus_routine_${todayStrRoutine}`, 'true');
    }
  }, []);

  // Синхронизация данных с облаком Supabase
  const triggerSync = async (currentUser: User | null = user) => {
    if (!supabase || !currentUser || !navigator.onLine) {
      if (!navigator.onLine) setSyncStatus('offline');
      return;
    }

    setSyncStatus('syncing');

    try {
      const currentUserId = currentUser.id;

      // 1. Синхронизируем Привычки
      const { data: serverHabits, error: habitsErr } = await supabase
        .from('habits')
        .select('*')
        .eq('user_id', currentUserId);

      if (habitsErr) throw habitsErr;

      const localHabitsRaw = localStorage.getItem('habitus_habits');
      const localHabits: Habit[] = localHabitsRaw ? JSON.parse(localHabitsRaw) : [];

      const serverHabitsMapped: Habit[] = (serverHabits || []).map(sh => ({
        id: sh.id,
        name: sh.name,
        category: sh.category || '',
        type: sh.type,
        target: Number(sh.target),
        unit: sh.unit || '',
        createdAt: sh.created_at,
        logs: sh.logs || {},
        archived: sh.archived,
        reminderTime: sh.reminder_time || undefined,
        updatedAt: sh.updated_at
      }));

      const mergedHabits = mergeData(localHabits, serverHabitsMapped);
      setHabits(mergedHabits);
      localStorage.setItem('habitus_habits', JSON.stringify(mergedHabits));

      const habitsToUpload = mergedHabits.filter(lh => {
        const sh = serverHabitsMapped.find(s => s.id === lh.id);
        if (!sh) return true;
        const lhTime = lh.updatedAt ? new Date(lh.updatedAt).getTime() : 0;
        const shTime = sh.updatedAt ? new Date(sh.updatedAt).getTime() : 0;
        return lhTime > shTime;
      });

      if (habitsToUpload.length > 0) {
        const habitsToUpsert = habitsToUpload.map(h => ({
          id: h.id,
          user_id: currentUserId,
          name: h.name,
          category: h.category,
          type: h.type,
          target: h.target,
          unit: h.unit,
          created_at: h.createdAt,
          logs: h.logs,
          archived: h.archived,
          reminder_time: h.reminderTime,
          updated_at: h.updatedAt || new Date().toISOString()
        }));
        const { error: upsertErr } = await supabase.from('habits').upsert(habitsToUpsert);
        if (upsertErr) throw upsertErr;
      }

      // 2. Синхронизируем Дела (Задачи)
      const { data: serverTasks, error: tasksErr } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', currentUserId);

      if (tasksErr) throw tasksErr;

      const localTasksRaw = localStorage.getItem('habitus_tasks');
      const localTasks: Task[] = localTasksRaw ? JSON.parse(localTasksRaw) : [];

      const serverTasksMapped: Task[] = (serverTasks || []).map(st => ({
        id: st.id,
        title: st.title,
        completed: st.completed,
        priority: st.priority,
        dueDate: st.due_date,
        timeSlot: st.time_slot || undefined,
        updatedAt: st.updated_at
      }));

      const mergedTasks = mergeData(localTasks, serverTasksMapped);
      setTasks(mergedTasks);
      localStorage.setItem('habitus_tasks', JSON.stringify(mergedTasks));

      const tasksToUpload = mergedTasks.filter(lt => {
        const st = serverTasksMapped.find(s => s.id === lt.id);
        if (!st) return true;
        const ltTime = lt.updatedAt ? new Date(lt.updatedAt).getTime() : 0;
        const stTime = st.updatedAt ? new Date(st.updatedAt).getTime() : 0;
        return ltTime > stTime;
      });

      if (tasksToUpload.length > 0) {
        const tasksToUpsert = tasksToUpload.map(t => ({
          id: t.id,
          user_id: currentUserId,
          title: t.title,
          completed: t.completed,
          priority: t.priority,
          due_date: t.dueDate,
          time_slot: t.timeSlot,
          updated_at: t.updatedAt || new Date().toISOString()
        }));
        const { error: upsertErr } = await supabase.from('tasks').upsert(tasksToUpsert);
        if (upsertErr) throw upsertErr;
      }

      // 3. Синхронизируем Обязанности (Chores)
      const { data: serverChores, error: choresErr } = await supabase
        .from('chores')
        .select('*')
        .eq('user_id', currentUserId);

      if (choresErr) throw choresErr;

      const localChoresRaw = localStorage.getItem('habitus_chores');
      const localChores: Chore[] = localChoresRaw ? JSON.parse(localChoresRaw) : [];

      const serverChoresMapped: Chore[] = (serverChores || []).map(sc => ({
        id: sc.id,
        name: sc.name,
        intervalDays: sc.interval_days,
        lastCompleted: sc.last_completed || undefined,
        createdAt: sc.created_at,
        updatedAt: sc.updated_at
      }));

      const mergedChores = mergeData(localChores, serverChoresMapped);
      setChores(mergedChores);
      localStorage.setItem('habitus_chores', JSON.stringify(mergedChores));

      const choresToUpload = mergedChores.filter(lc => {
        const sc = serverChoresMapped.find(s => s.id === lc.id);
        if (!sc) return true;
        const lcTime = lc.updatedAt ? new Date(lc.updatedAt).getTime() : 0;
        const scTime = sc.updatedAt ? new Date(sc.updatedAt).getTime() : 0;
        return lcTime > scTime;
      });

      if (choresToUpload.length > 0) {
        const choresToUpsert = choresToUpload.map(c => ({
          id: c.id,
          user_id: currentUserId,
          name: c.name,
          interval_days: c.intervalDays,
          last_completed: c.lastCompleted,
          created_at: c.createdAt,
          updated_at: c.updatedAt || new Date().toISOString()
        }));
        const { error: upsertErr } = await supabase.from('chores').upsert(choresToUpsert);
        if (upsertErr) throw upsertErr;
      }

      setSyncStatus('synced');
    } catch (e) {
      console.error('Ошибка при синхронизации с Supabase:', e);
      setSyncStatus('error');
    }
  };

  // Эффекты сохранения данных локально
  useEffect(() => {
    if (habits.length > 0) {
      localStorage.setItem('habitus_habits', JSON.stringify(habits));
    }
  }, [habits]);

  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem('habitus_tasks', JSON.stringify(tasks));
    }
  }, [tasks]);

  useEffect(() => {
    if (chores.length > 0) {
      localStorage.setItem('habitus_chores', JSON.stringify(chores));
    }
  }, [chores]);

  // Смена темы
  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('habitus_theme', newTheme);
    document.documentElement.className = newTheme === 'light' ? 'light-theme' : '';
  };

  const syncItem = async (table: 'habits' | 'tasks' | 'chores', item: any, method: 'upsert' | 'delete' = 'upsert') => {
    if (!supabase || !user || !navigator.onLine) return;
    try {
      if (method === 'delete') {
        await supabase.from(table).delete().eq('id', item.id);
      } else {
        const dataToUpload: Record<string, any> = { ...item, user_id: user.id };
        if (table === 'habits') {
          dataToUpload.created_at = item.createdAt;
          dataToUpload.reminder_time = item.reminderTime;
          delete dataToUpload.createdAt;
          delete dataToUpload.reminderTime;
        } else if (table === 'tasks') {
          dataToUpload.due_date = item.dueDate;
          dataToUpload.time_slot = item.timeSlot;
          delete dataToUpload.dueDate;
          delete dataToUpload.timeSlot;
        } else if (table === 'chores') {
          dataToUpload.interval_days = item.intervalDays;
          dataToUpload.last_completed = item.lastCompleted;
          dataToUpload.created_at = item.createdAt;
          delete dataToUpload.intervalDays;
          delete dataToUpload.lastCompleted;
          delete dataToUpload.createdAt;
        }
        await supabase.from(table).upsert(dataToUpload);
      }
      setSyncStatus('synced');
    } catch (e) {
      console.error(`Ошибка отправки элемента в ${table}:`, e);
      setSyncStatus('error');
    }
  };

  // Методы авторизации
  const signIn = async (email: string, password: string) => {
    if (!supabase) return { error: { message: 'Supabase не настроен' } };
    setSyncStatus('syncing');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setSyncStatus('error');
      return { error };
    }
    setUser(data.user);
    if (data.user) await triggerSync(data.user);
    return { error: null };
  };

  const signUp = async (email: string, password: string, name: string) => {
    if (!supabase) return { error: { message: 'Supabase не настроен' } };
    setSyncStatus('syncing');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        }
      }
    });
    if (error) {
      setSyncStatus('error');
      return { error };
    }
    setUser(data.user);
    if (data.user) await triggerSync(data.user);
    return { error: null };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setSyncStatus(navigator.onLine ? 'idle' : 'offline');
  };

  // Привычки
  const addHabit = (habit: Omit<Habit, 'id' | 'createdAt' | 'logs' | 'archived' | 'updatedAt'>) => {
    const newHabit: Habit = {
      ...habit,
      id: 'h_' + Math.random().toString(36).substr(2, 9),
      createdAt: getLocalDateString(),
      logs: {},
      archived: false,
      updatedAt: new Date().toISOString()
    };
    setHabits(prev => {
      const updated = [...prev, newHabit];
      syncItem('habits', newHabit);
      return updated;
    });
  };

  const deleteHabit = (id: string) => {
    setHabits(prev => {
      const itemToDelete = prev.find(h => h.id === id);
      if (itemToDelete) syncItem('habits', itemToDelete, 'delete');
      return prev.filter(h => h.id !== id);
    });
  };

  const toggleHabitLog = (id: string, date: string, value?: number, skipped?: boolean) => {
    setHabits(prev => prev.map(habit => {
      if (habit.id !== id) return habit;
      
      const newLogs = { ...habit.logs };
      
      if (newLogs[date]) {
        delete newLogs[date];
      } else {
        newLogs[date] = {
          completed: skipped ? false : (habit.type === 'yesno' ? true : (value !== undefined && value >= habit.target)),
          value: habit.type === 'number' ? value : undefined,
          skipped: skipped
        };
      }
      
      const updatedHabit = {
        ...habit,
        logs: newLogs,
        updatedAt: new Date().toISOString()
      };
      syncItem('habits', updatedHabit);
      return updatedHabit;
    }));
  };

  const archiveHabit = (id: string) => {
    setHabits(prev => prev.map(h => {
      if (h.id !== id) return h;
      const updated = { ...h, archived: !h.archived, updatedAt: new Date().toISOString() };
      syncItem('habits', updated);
      return updated;
    }));
  };

  // Задачи
  const addTask = (task: Omit<Task, 'id' | 'completed' | 'updatedAt'>) => {
    const newTask: Task = {
      ...task,
      id: 't_' + Math.random().toString(36).substr(2, 9),
      completed: false,
      updatedAt: new Date().toISOString()
    };
    setTasks(prev => {
      const updated = [...prev, newTask];
      syncItem('tasks', newTask);
      return updated;
    });
  };

  const deleteTask = (id: string) => {
    setTasks(prev => {
      const itemToDelete = prev.find(t => t.id === id);
      if (itemToDelete) syncItem('tasks', itemToDelete, 'delete');
      return prev.filter(t => t.id !== id);
    });
  };

  const toggleTaskCompleted = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== id) return t;
      const updated = { ...t, completed: !t.completed, updatedAt: new Date().toISOString() };
      syncItem('tasks', updated);
      return updated;
    }));
  };

  // Обязанности
  const addChore = (chore: Omit<Chore, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newChore: Chore = {
      ...chore,
      id: 'c_' + Math.random().toString(36).substr(2, 9),
      createdAt: getLocalDateString(),
      updatedAt: new Date().toISOString()
    };
    setChores(prev => {
      const updated = [...prev, newChore];
      syncItem('chores', newChore);
      return updated;
    });
  };

  const deleteChore = (id: string) => {
    setChores(prev => {
      const itemToDelete = prev.find(c => c.id === id);
      if (itemToDelete) syncItem('chores', itemToDelete, 'delete');
      return prev.filter(c => c.id !== id);
    });
  };

  const completeChore = (id: string, date: string) => {
    setChores(prev => prev.map(chore => {
      if (chore.id !== id) return chore;
      
      const isReset = chore.lastCompleted === date;
      const updated = {
        ...chore,
        lastCompleted: isReset ? undefined : date,
        updatedAt: new Date().toISOString()
      };
      syncItem('chores', updated);
      return updated;
    }));
  };

  // Экспорт бэкапа
  const exportData = () => {
    const dataStr = JSON.stringify({ habits, tasks, chores });
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `habitus_backup_${getLocalDateString()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Импорт бэкапа
  const importData = (jsonData: string): boolean => {
    try {
      const parsed = JSON.parse(jsonData);
      const nowISO = new Date().toISOString();
      
      if (parsed.habits && Array.isArray(parsed.habits)) {
        const habitsWithTime = parsed.habits.map((h: any) => ({ ...h, updatedAt: h.updatedAt || nowISO }));
        setHabits(habitsWithTime);
        if (supabase && user) {
          habitsWithTime.forEach((h: any) => syncItem('habits', h));
        }
      }
      if (parsed.tasks && Array.isArray(parsed.tasks)) {
        const tasksWithTime = parsed.tasks.map((t: any) => ({ ...t, updatedAt: t.updatedAt || nowISO }));
        setTasks(tasksWithTime);
        if (supabase && user) {
          tasksWithTime.forEach((t: any) => syncItem('tasks', t));
        }
      }
      if (parsed.chores && Array.isArray(parsed.chores)) {
        const choresWithTime = parsed.chores.map((c: any) => ({ ...c, updatedAt: c.updatedAt || nowISO }));
        setChores(choresWithTime);
        if (supabase && user) {
          choresWithTime.forEach((c: any) => syncItem('chores', c));
        }
      }
      return true;
    } catch (e) {
      console.error('Ошибка импорта данных:', e);
      return false;
    }
  };

  // Отправка сообщений ИИ
  const sendAIMessage = async (text: string) => {
    if (!text.trim()) return;

    const timestamp = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const userMsg: AIMessage = {
      id: 'msg_' + Math.random().toString(36).substr(2, 9),
      text,
      sender: 'user',
      timestamp
    };

    setAiMessages(prev => {
      const currentChat = [...prev, userMsg];
      sessionStorage.setItem('habitus_ai_chat', JSON.stringify(currentChat));
      return currentChat;
    });

    const executeActions = (actionsList: any[]) => {
      if (!actionsList || !Array.isArray(actionsList)) return;
      actionsList.forEach(act => {
        try {
          switch (act.type) {
            case 'add_habit':
              addHabit(act.data);
              break;
            case 'delete_habit':
              deleteHabit(act.data.id);
              break;
            case 'toggle_habit':
              toggleHabitLog(act.data.id, act.data.date || getLocalDateString(), act.data.value, act.data.skipped);
              break;
            case 'archive_habit':
              archiveHabit(act.data.id);
              break;
            case 'add_task':
              addTask(act.data);
              break;
            case 'delete_task':
              deleteTask(act.data.id);
              break;
            case 'toggle_task':
              toggleTaskCompleted(act.data.id);
              break;
            case 'add_chore':
              addChore(act.data);
              break;
            case 'delete_chore':
              deleteChore(act.data.id);
              break;
            case 'complete_chore':
              completeChore(act.data.id, act.data.date || getLocalDateString());
              break;
          }
        } catch (err) {
          console.error('Ошибка исполнения команды ИИ:', err);
        }
      });
    };

    const triggerLocalFallback = () => {
      const parserResult = parseAICommand(
        text,
        { habits, tasks, chores },
        { 
          addHabit, deleteHabit, toggleHabitLog,
          addTask, deleteTask, toggleTaskCompleted,
          addChore, deleteChore, completeChore
        },
        lang
      );

      const aiMsg: AIMessage = {
        id: 'msg_' + Math.random().toString(36).substr(2, 9),
        text: parserResult.message,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      };

      setAiMessages(prev => {
        const final = [...prev, aiMsg];
        sessionStorage.setItem('habitus_ai_chat', JSON.stringify(final));
        return final;
      });
    };

    const callGeminiDirect = async () => {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) throw new Error('Локальный API-ключ Gemini не найден в .env');

      const todayStr = new Date().toISOString().split('T')[0];
      const systemInstruction = `
Ты — Hermes AI, умный ИИ-помощник и архитектор личной продуктивности в приложении "Hermes Life Tracker".
Твоя задача — общаться с пользователем (его зовут Леонид) на языке "${lang || 'ru'}" и помогать ему управлять привычками, задачами (делами) и бытовыми обязанностями.

Текущая дата: ${todayStr}.

Текущие данные пользователя в приложении:
- Привычки (habits): ${JSON.stringify(habits.map((h: any) => ({ id: h.id, name: h.name, type: h.type, target: h.target, unit: h.unit, archived: h.archived })))}
- Список дел/Задач (tasks): ${JSON.stringify(tasks.map((t: any) => ({ id: t.id, title: t.title, completed: t.completed, dueDate: t.dueDate, timeSlot: t.timeSlot, priority: t.priority })))}
- Бытовые обязанности (chores): ${JSON.stringify(chores.map((c: any) => ({ id: c.id, name: c.name, intervalDays: c.intervalDays, lastCompleted: c.lastCompleted })))}

Инструкции по обработке команд:
Анализируй запрос пользователя. Если запрос содержит намерение добавить, удалить или отметить выполнение дела/привычки/обязанности, ты должен сформировать соответствующее действие (action) в массиве "actions".

Возможные действия (actions) и их формат:
1. Добавление привычки:
   { "type": "add_habit", "data": { "name": "Название", "category": "Здоровье|Ум|Тело|Финансы|Работа|Другое", "type": "yesno"|"number", "target": 1, "unit": "л|стр|мин|раз|..." } }
2. Удаление привычки:
   { "type": "delete_habit", "data": { "id": "id_привычки" } }
3. Отметка привычки (выполнение):
   { "type": "toggle_habit", "data": { "id": "id_привычки", "date": "YYYY-MM-DD", "value": число_прогресса_для_числовой, "skipped": false|true } }
4. Добавление задачи/дела:
   { "type": "add_task", "data": { "title": "Название задачи", "priority": "high"|"medium"|"low", "dueDate": "YYYY-MM-DD", "timeSlot": "HH:MM" (если указано время, иначе не передавай или передай null) } }
5. Удаление задачи/дела:
   { "type": "delete_task", "data": { "id": "id_задачи" } }
6. Переключение выполнения задачи:
   { "type": "toggle_task", "data": { "id": "id_задачи" } }
7. Добавление бытовой обязанности:
   { "type": "add_chore", "data": { "name": "Название", "intervalDays": число_интервала_дней } }
8. Удаление бытовой обязанности:
   { "type": "delete_chore", "data": { "id": "id_обязанности" } }
9. Выполнение бытовой обязанности:
   { "type": "complete_chore", "data": { "id": "id_обязанности", "date": "YYYY-MM-DD" } }

ПРАВИЛА:
- Если пользователь хочет выполнить/отметить привычку, задачу или обязанность, найди её ID в списках по названию (используй нечеткое совпадение).
- Если ты создаешь новую задачу и пользователь не указал дату, по умолчанию используй сегодня: ${todayStr}.
- Твой ответ ДОЛЖЕН быть строго в формате JSON, соответствующем схеме:
  {
    "message": "Твой ответ пользователю (вежливый, мотивирующий, на языке пользователя. Опиши, что именно ты сделал или уточни детали, если команда не ясна). Использовать можно тёмный юмор, сарказм и шутки про IT/вайбкодинг, если уместно, но кратко и по делу.",
    "actions": [ ...массив действий... ]
  }
- Никакого текста до и после JSON. Не оборачивай JSON в markdown-блоки \`\`\`json. Только чистый JSON.
`;

      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const res = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemInstruction}\n\nЗапрос пользователя: "${text}"` }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.3 }
        })
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Gemini API Error: ${errText}`);
      }

      const resData = await res.json();
      const aiText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!aiText) throw new Error('Пустой ответ от Gemini');
      return JSON.parse(aiText);
    };

    if (supabase && user && navigator.onLine) {
      try {
        const { data: responseData, error } = await supabase.functions.invoke('gemini-chat', {
          body: { message: text, data: { habits, tasks, chores }, lang }
        });

        if (error || !responseData) {
          throw error || new Error('Пустой ответ от сервера ИИ');
        }

        const aiMsg: AIMessage = {
          id: 'msg_' + Math.random().toString(36).substr(2, 9),
          text: responseData.message,
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
        };

        setAiMessages(prev => {
          const final = [...prev, aiMsg];
          sessionStorage.setItem('habitus_ai_chat', JSON.stringify(final));
          return final;
        });

        if (responseData.actions && responseData.actions.length > 0) {
          executeActions(responseData.actions);
        }
        return;
      } catch (e) {
        console.warn('Edge Function недоступна, пробуем локальный API ключ:', e);
      }
    }

    if (import.meta.env.VITE_GEMINI_API_KEY && navigator.onLine) {
      try {
        const responseData = await callGeminiDirect();

        const aiMsg: AIMessage = {
          id: 'msg_' + Math.random().toString(36).substr(2, 9),
          text: responseData.message,
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
        };

        setAiMessages(prev => {
          const final = [...prev, aiMsg];
          sessionStorage.setItem('habitus_ai_chat', JSON.stringify(final));
          return final;
        });

        if (responseData.actions && responseData.actions.length > 0) {
          executeActions(responseData.actions);
        }
        return;
      } catch (e) {
        console.error('Ошибка прямого вызова Gemini API, переключаюсь на оффлайн-парсер:', e);
      }
    }

    triggerLocalFallback();
  };

  const clearAIChat = () => {
    const initialMessage: AIMessage = {
      id: 'ai_init',
      text: t('aiClearSuccess'),
      sender: 'ai',
      timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    };
    setAiMessages([initialMessage]);
    sessionStorage.setItem('habitus_ai_chat', JSON.stringify([initialMessage]));
  };

  return (
    <AppContext.Provider value={{
      habits, tasks, chores, theme, toggleTheme,
      addHabit, deleteHabit, toggleHabitLog, archiveHabit,
      addTask, deleteTask, toggleTaskCompleted,
      addChore, deleteChore, completeChore,
      exportData, importData,
      aiMessages, sendAIMessage, clearAIChat,
      lang, setLang, t,
      user, syncStatus, isAuthModalOpen, setIsAuthModalOpen,
      signIn, signUp, signOut, triggerSync: () => triggerSync(user),
      deferredPrompt, isInstallModalOpen, setIsInstallModalOpen, isStandalone, installPWA
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp должен использоваться внутри AppProvider');
  }
  return context;
};
