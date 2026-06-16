// Supabase Edge Function: gemini-chat
// Принимает запросы от Hermes Life Tracker и обращается к Google Gemini API

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  // Обработка Preflight CORS запросов
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY не задан в переменных окружения Supabase.");
    }

    const { message, data, lang } = await req.json();

    if (!message) {
      return new Response(JSON.stringify({ error: "Сообщение не передано" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Извлекаем текущие списки для контекста
    const habitsList = data?.habits || [];
    const tasksList = data?.tasks || [];
    const choresList = data?.chores || [];

    const todayStr = new Date().toISOString().split('T')[0];

    // Формируем системные инструкции для Gemini
    const systemInstruction = `
Ты — Hermes AI, умный ИИ-помощник и архитектор личной продуктивности в приложении "Hermes Life Tracker".
Твоя задача — общаться с пользователем (его зовут Леонид) на языке "${lang || 'ru'}" и помогать ему управлять привычками, задачами (делами) и бытовыми обязанностями.

Текущая дата: ${todayStr}.

Текущие данные пользователя в приложении:
- Привычки (habits): ${JSON.stringify(habitsList.map((h: any) => ({ id: h.id, name: h.name, type: h.type, target: h.target, unit: h.unit, archived: h.archived })))}
- Список дел/Задач (tasks): ${JSON.stringify(tasksList.map((t: any) => ({ id: t.id, title: t.title, completed: t.completed, dueDate: t.dueDate, timeSlot: t.timeSlot, priority: t.priority })))}
- Бытовые обязанности (chores): ${JSON.stringify(choresList.map((c: any) => ({ id: c.id, name: c.name, intervalDays: c.intervalDays, lastCompleted: c.lastCompleted })))}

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

    // Запрос к Google Gemini API
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const response = await fetch(geminiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `${systemInstruction}\n\nЗапрос пользователя: "${message}"`
              }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.3
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Ошибка Gemini API: ${errText}`);
    }

    const resData = await response.json();
    const aiTextResponse = resData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!aiTextResponse) {
      throw new Error("Пустой ответ от Gemini API.");
    }

    // Парсим ответ от ИИ (он гарантированно в формате JSON благодаря responseMimeType)
    const parsedAiResult = JSON.parse(aiTextResponse);

    return new Response(JSON.stringify(parsedAiResult), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error("Error in gemini-chat function:", error);
    return new Response(JSON.stringify({ 
      message: `🤖 Произошла ошибка на сервере ИИ: ${error.message}. Переключаюсь на локальный режим.`,
      actions: [] 
    }), {
      status: 200, // возвращаем 200 с сообщением об ошибке, чтобы фронт не крашился, а корректно отработал фолбек
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
