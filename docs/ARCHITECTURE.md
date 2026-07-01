# Архитектура проекта

## Обзор

Приложение построено по классической схеме **SPA + Headless CMS**:

1. **Frontend (Vue 3)** — клиентское приложение в браузере
2. **Backend (Strapi)** — REST API, бизнес-логика, авторизация
3. **База данных (SQLite)** — хранение сущностей

В Docker-режиме frontend и backend изолированы в отдельных контейнерах и связаны через внутреннюю сеть Compose.

## Компоненты

### Frontend (`frontend/`)

| Слой | Назначение |
|------|------------|
| `views/` | Страницы: лента, публикации, формы, теги |
| `components/` | Переиспользуемые UI-компоненты |
| `stores/auth.js` | Состояние аутентификации (Pinia) |
| `api/index.js` | HTTP-клиент Axios, вызовы API |
| `router/` | Маршрутизация, защита приватных страниц |

Сборка: **Vite**. В production статика отдаётся **Nginx**, который также проксирует `/api` на Strapi.

### Backend (`backend/`)

| Модуль | Назначение |
|--------|------------|
| `api/post` | CRUD публикаций, лента, публичные посты |
| `api/tag` | Теги, фильтрация по slug |
| `api/comment` | Комментарии с проверкой доступа |
| `api/subscription` | Подписки на пользователей |
| `api/access-request` | Запросы доступа к закрытым постам |
| `extensions/users-permissions` | Расширение модели User (bio, связи) |

Аутентификация: плагин **users-permissions**, JWT в заголовке `Authorization: Bearer`.

### Bootstrap (`src/index.js`)

При старте Strapi автоматически включает нужные permissions для ролей `public` и `authenticated`.

## Потоки данных

### Регистрация / вход

```
Vue Form → POST /api/auth/local/register|local → Strapi → JWT → localStorage
```

### Создание публикации

```
PostFormView → POST /api/posts → post.create (author = current user)
```

### Лента подписок

```
FeedView → GET /api/posts/feed → subscription lookup → posts by author IDs
```

### Закрытая публикация

```
Post (visibility=request_only) → AccessRequest (pending)
→ Author approves → userHasPostAccess = true → full content
```

## Безопасность

- JWT для авторизованных операций
- Владелец поста — единственный, кто может редактировать/удалять
- Контент закрытых постов скрывается на уровне контроллера
- Комментарии разрешены только при наличии доступа к посту

## Масштабирование

Текущая конфигурация рассчитана на демо/учебный сценарий. Для production рекомендуется:

- PostgreSQL вместо SQLite
- Redis для кэша сессий
- Отдельный CDN для статики
- Secrets через Docker secrets / vault
