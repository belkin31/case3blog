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
    User[Пользователь] --> Nginx[Nginx :8080]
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

## Анализ и рекомендации

- [docs/ANALYSIS.md](docs/ANALYSIS.md) — анализ работы, ошибки, развитие проекта

## Стек

- **Backend:** Strapi 4.25, SQLite, users-permissions
- **Frontend:** Vue 3, Vite, Vue Router, Pinia, Axios
- **Infra:** Docker, Docker Compose, Nginx

## Лицензия

MIT
