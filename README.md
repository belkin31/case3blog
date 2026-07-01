# Блог — Vue + Strapi

Полнофункциональное веб-приложение «Блог» с backend на **Strapi** и frontend на **Vue 3**. Проект упакован в **два Docker-контейнера**.

## Возможности

- Регистрация и авторизация пользователей
- Создание, редактирование и удаление публикаций
- Подписка на авторов и лента по подпискам
- Публичные публикации и посты «только по запросу»
- Теги и фильтрация публикаций по тегам
- Комментирование публикаций
- Управление запросами на доступ к закрытым материалам

## Быстрый старт (Docker)

```bash
docker compose up --build
```

После запуска:

| Сервис | URL |
|--------|-----|
| Frontend (Vue) | http://localhost:8081 |
| Strapi API | http://localhost:1337/api |
| Strapi Admin | http://localhost:1337/admin |

При первом запуске откройте **Strapi Admin** и создайте учётную запись администратора.

## Локальная разработка без Docker

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run develop
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173 (прокси `/api` → Strapi)

## Структура проекта

```
case3/
├── backend/          # Strapi 4 API
├── frontend/         # Vue 3 + Vite SPA
├── docs/             # Архитектура, БД, анализ
├── docker-compose.yml
└── README.md
```

## Архитектура

```mermaid
flowchart LR
    User[Пользователь] --> Nginx[Nginx :8081]
    Nginx -->|/api/*| Strapi[Strapi :1337]
    Nginx -->|/*| Vue[Vue SPA]
    Strapi --> DB[(SQLite)]
```

- **frontend** — Vue 3 SPA, собирается Vite, отдаётся через Nginx
- **backend** — Strapi REST API, JWT-аутентификация
- Nginx проксирует `/api` на контейнер `backend`

Подробнее: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Модель данных

Основные сущности: `User`, `Post`, `Tag`, `Comment`, `Subscription`, `AccessRequest`.

Диаграмма и описание полей: [docs/DATABASE.md](docs/DATABASE.md)

## API (основные эндпоинты)

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/api/auth/local/register` | Регистрация |
| POST | `/api/auth/local` | Вход |
| GET | `/api/posts/public` | Публичные посты |
| GET | `/api/posts/feed` | Лента подписок |
| GET | `/api/posts/my` | Мои посты |
| POST | `/api/subscriptions/toggle/:userId` | Подписка |
| POST | `/api/access-requests/request` | Запрос доступа |
| GET | `/api/tags/:slug/posts` | Посты по тегу |

## Переменные окружения

См. `backend/.env.example` и `docker-compose.yml`. Для production замените секреты (`APP_KEYS`, `JWT_SECRET` и др.).

## Анализ выполненной работы

### 1. Соответствие техническому заданию

Реализовано веб-приложение «Блог» на стеке **JavaScript + Strapi + Vue 3**. Покрыты все обязательные функции:

- регистрация и авторизация (JWT, users-permissions);
- CRUD публикаций с привязкой к автору;
- подписки на пользователей и лента по подпискам;
- публичные и закрытые публикации (`visibility: public | request_only`);
- запросы на доступ, одобрение/отклонение автором;
- теги, фильтрация публикаций по тегам;
- комментирование с проверкой прав доступа к посту.

Проект упакован в **два Docker-контейнера** (Strapi + Vue/Nginx), опубликован в репозитории [belkin31/case3_blog](https://github.com/belkin31/case3_blog).

### 2. Архитектура и разделение ответственности

| Слой | Технология | Ответственность |
|------|------------|-----------------|
| Frontend | Vue 3, Vite, Pinia, Vue Router, Axios | UI, маршрутизация, хранение JWT |
| Backend | Strapi 4.25 | REST API, бизнес-логика, права |
| Proxy | Nginx (в контейнере frontend) | Статика + проксирование `/api` |
| БД | SQLite (volume Docker) | Персистентность данных |

### 3. Модель данных и связи

Спроектировано 6 основных сущностей: **User**, **Post**, **Tag**, **Comment**, **Subscription**, **AccessRequest**.

- User → Post (one-to-many, автор)
- Post ↔ Tag (many-to-many)
- User → Subscription → User (подписка на автора)
- AccessRequest связывает User и Post (`pending | approved | rejected`)

### 4. Модель доступа к контенту

1. **Публичные посты** — видны всем на странице «Публичные», полный текст без авторизации.
2. **По запросу** — в списках видны заголовок, автор, теги; текст скрыт (`restricted: true`).
3. **После одобрения** — полный доступ; проверка через `userHasPostAccess()`.

### 5. Контейнеризация и инфраструктура

- `blog-strapi` — multi-stage build, Node 20 Alpine, SQLite в volume
- `blog-frontend` — сборка Vite + Nginx Alpine
- Bootstrap в `backend/src/index.js` создаёт permissions при старте

### 6. Frontend: UX и навигация

11 экранов: главная, вход/регистрация, публичные посты, лента, мои посты, создание/редактирование, детали поста, теги, запросы на доступ. JWT в `localStorage`, защита маршрутов через `router.beforeEach`.

### 7. Документация и воспроизводимость

README, [ARCHITECTURE.md](docs/ARCHITECTURE.md), [DATABASE.md](docs/DATABASE.md), [ANALYSIS.md](docs/ANALYSIS.md). Запуск: `docker compose up --build`.

### 8. Качество реализации backend

- `feed`, `publicPosts`, `myPosts` — специализированные выборки
- `toggle` подписок, `requestAccess`, `approve`/`reject` — бизнес-операции
- автогенерация `slug` с транслитерацией кириллицы
- создание через `entityService` для корректной записи связей (author)

### 9. Ограничения и технический долг

- SQLite не для production с высокой нагрузкой
- нет e2e/API-тестов
- закрытые посты не на странице «Публичные» (только лента подписок и теги)
- после одобрения доступа — ручное обновление страницы
- секреты в `docker-compose.yml` — только для dev/demo

## Ошибки в ходе разработки и способы устранения

| # | Ошибка | Причина | Устранение |
|---|--------|---------|------------|
| 1 | Docker `no space left on device` | Переполнен диск | `docker system prune -a --volumes`, перезапуск Docker |
| 2 | `Invalid package.json` в контейнере | Повреждённый образ | `docker compose build --no-cache backend` |
| 3 | Bootstrap `Update requires data` | Неверный `updateMany` | Поштучный `findMany` + `update` |
| 4 | API 403 Forbidden | Нет permissions для content-types | `ensurePermissions()` в `src/index.js` |
| 5 | Порт 8080 занят | Конфликт с локальным Node | Frontend на порту **8081** |
| 6 | `slug must be defined` | Нет автогенерации uid из API | `utils/slug.js` + controller/lifecycle |
| 7 | `slug must match` для кириллицы | uid только латиница | Транслитерация (`moya-publikatsiya`) |
| 8 | `author: null`, пустые «Мои публикации» | `super.create()` отбрасывает связи | `entityService.create()` с `author: user.id` |
| 9 | 403 при открытии публичного поста | Неверный формат в `findOne` | `entityService.findOne` + плоский ответ |
| 10 | Нет формы запроса доступа | `findOne` → 403 вместо частичных данных | `sanitizePostForUser()` без полного текста |
| 11 | `git push` Permission denied | SSH-ключи не в agent | `ssh-add ~/.ssh/id_ed25519` |

### Рекомендации по предотвращению ошибок

1. **Relations в Strapi** — для `author`, `post` использовать `entityService`, не `super.create()`.
2. **uid/slug** — генерировать на backend; для кириллицы — транслитерация.
3. **Permissions** — проверять роли после добавления content-types.
4. **Docker** — держать 10–15 ГБ свободного места; при I/O-ошибках — `build --no-cache`.
5. **Порты** — проверять `lsof -i :PORT` перед запуском.
6. **Закрытые посты** — `findOne` не должен отдавать 403, если нужна форма запроса доступа.

## Рекомендации по дальнейшему развитию

1. **PostgreSQL** вместо SQLite для production
2. **CI/CD** (GitHub Actions): lint, build Docker, smoke-тесты API
3. **Автотесты**: Playwright (UI), Supertest (API)
4. **Уведомления** при одобрении/отклонении запроса доступа
5. **Страница «Все публикации»** — включая закрытые с пометкой «По запросу»
6. **Автообновление** страницы поста после одобрения (polling / WebSocket)
7. **WYSIWYG-редактор** (TipTap, CKEditor)
8. **Миграция постов** без автора — скрипт для `posts_author_links`
9. **Secrets management** — `.env` / Docker secrets
10. **Healthcheck** в docker-compose для обоих сервисов

Подробная версия анализа: [docs/ANALYSIS.md](docs/ANALYSIS.md)

## Стек

- **Backend:** Strapi 4.25, SQLite, users-permissions
- **Frontend:** Vue 3, Vite, Vue Router, Pinia, Axios
- **Infra:** Docker, Docker Compose, Nginx

## Лицензия

MIT
