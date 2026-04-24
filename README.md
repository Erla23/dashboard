# ◈ DataGrid Dashboard

Интерактивный dashboard с таблицей данных — тестовое задание React.

![DataGrid Dashboard](https://via.placeholder.com/1200x600/1a1917/60a5fa?text=DataGrid+Dashboard)

## Стек

- **React 18** + **TypeScript**
- **Vite** — сборщик
- **CSS Modules** — стилизация
- **Vitest** + **Testing Library** — тесты

## Функциональность

### Обязательные требования ✅

| Требование | Реализация |
|---|---|
| Таблица с пагинацией | `Pagination` компонент, 10/20/50 строк на странице |
| Сортировка по колонкам | Клик по заголовку → asc → desc → сброс |
| Поиск/фильтрация | Поиск по имени, email, отделу, стране; фильтры по статусу и роли |
| Responsive design | Mobile-first: таблица → карточки на < 768px |
| Семантическая верстка + accessibility | `<table>`, `aria-sort`, `aria-label`, `aria-live`, keyboard navigation |
| Загрузка и ошибки | Skeleton loader, error state с retry, `aria-busy` |

### Бонусы ✅

- **Оптимизация рендеринга** — `memo` на всех компонентах, `useMemo` для вычислений, `useCallback` для хэндлеров
- **Тесты** — 12 unit-тестов (useDebounce, generateUsers, fetchUsers)
- **Тёмная тема** — переключатель, сохранение в localStorage, `prefers-color-scheme`

## Установка и запуск

```bash
# Клонировать репозиторий
git clone https://github.com/your-username/react-dashboard.git
cd react-dashboard

# Установить зависимости
npm install

# Запустить в dev режиме
npm run dev
# → http://localhost:5173

# Запустить тесты
npm test

# Сборка
npm run build
```

## Структура проекта

```
src/
├── components/
│   ├── Table/          # DataTable — основная таблица
│   ├── SearchBar/      # Поиск + фильтры
│   ├── Pagination/     # Пагинация
│   ├── StatusBadge/    # Бейдж статуса
│   ├── Skeleton/       # Skeleton loader
│   └── ThemeToggle/    # Переключатель темы
├── hooks/
│   ├── useTableData.ts # Главный хук: данные, фильтры, сортировка
│   ├── useDebounce.ts  # Debounce для поискового запроса
│   └── useTheme.ts     # Управление темой
├── utils/
│   └── api.ts          # Mock API с задержкой и поддержкой AbortController
├── data/
│   └── users.ts        # Генератор 200 mock-пользователей
├── types/
│   └── index.ts        # TypeScript типы
└── styles/
    └── globals.css     # CSS переменные + глобальные стили
```

## Как обеспечена корректная работа при быстрой смене фильтров

Задача: при быстрой смене фильтров нужно избежать состояния гонки (race condition) и лишних запросов.

### 1. Debounce (350ms)

Поисковый запрос дебаунсируется в хуке `useDebounce` перед передачей в API:

```ts
// hooks/useDebounce.ts
export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // очищаем при каждом изменении
  }, [value, delay]);
  return debounced;
}
```

Пока пользователь печатает — запрос не отправляется. Запрос уходит только через 350ms после последнего нажатия клавиши.

### 2. AbortController — отмена предыдущих запросов

Каждый новый запрос отменяет предыдущий незавершённый:

```ts
// hooks/useTableData.ts
const abortRef = useRef<AbortController | null>(null);

useEffect(() => {
  abortRef.current?.abort();             // отменяем предыдущий
  const controller = new AbortController();
  abortRef.current = controller;

  fetchUsers({ ...params, signal: controller.signal })
    .then(...)
    .catch((err) => {
      if (err instanceof DOMException && err.name === 'AbortError') return; // игнорируем отменённые
      setError(err.message);
    });

  return () => controller.abort();        // cleanup при размонтировании
}, [filters, sort, pagination]);
```

Mock API тоже поддерживает `signal`:

```ts
// utils/api.ts
await new Promise<void>((resolve, reject) => {
  const timeout = setTimeout(resolve, delay);
  signal?.addEventListener('abort', () => {
    clearTimeout(timeout);
    reject(new DOMException('Aborted', 'AbortError'));
  });
});
```

### Итог: схема работы

```
Пользователь печатает "Jo"
  → rawSearch = "Jo"
  → debounce timer = 350ms...

Пользователь печатает "Joh" (через 100ms)
  → таймер сбрасывается
  → debounce timer = 350ms...

Через 350ms тишины:
  → debouncedSearch = "Joh"
  → предыдущий fetch отменяется (abort)
  → новый fetch запускается с signal
  → данные приходят → UI обновляется
```

Таким образом исключены:
- Лишние запросы во время набора текста
- Race condition (старый запрос не перезапишет новый результат)
- Утечки памяти при быстром размонтировании компонента

## Mock данные

200 пользователей генерируются детерминированно при старте в `src/data/users.ts`. Каждый имеет: имя, email, роль (admin/editor/moderator/viewer), статус (active/inactive/pending/blocked), отдел, страну, количество сессий, дату регистрации.

## Accessibility

- Вся навигация по таблице доступна с клавиатуры (Tab, Enter, Space)
- `aria-sort` на заголовках колонок
- `aria-live="polite"` на счётчике результатов и пагинации
- `aria-busy` на таблице во время загрузки
- `role="search"` на блоке фильтров
- `aria-label` на всех интерактивных элементах
- Semantic HTML: `<header>`, `<main>`, `<nav>`, `<table>`, `<th scope>`
