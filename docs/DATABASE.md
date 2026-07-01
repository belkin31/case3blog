# Структура базы данных

## ER-диаграмма

```mermaid
erDiagram
    USER ||--o{ POST : authors
    USER ||--o{ COMMENT : writes
    USER ||--o{ SUBSCRIPTION : subscribes
    USER ||--o{ SUBSCRIPTION : has_subscribers
    USER ||--o{ ACCESS_REQUEST : requests
    POST ||--o{ COMMENT : has
    POST ||--o{ ACCESS_REQUEST : receives
    POST }o--o{ TAG : tagged_with

    USER {
        int id PK
        string username
        string email
        string password
        text bio
    }

    POST {
        int id PK
        string title
        string slug
        richtext content
        text excerpt
        enum visibility
        datetime publishedAt
        int author_id FK
    }

    TAG {
        int id PK
        string name
        string slug
    }

    COMMENT {
        int id PK
        text content
        int author_id FK
        int post_id FK
    }

    SUBSCRIPTION {
        int id PK
        int subscriber_id FK
        int subscribed_to_id FK
    }

    ACCESS_REQUEST {
        int id PK
        enum status
        text message
        int user_id FK
        int post_id FK
    }
```

## Таблицы

### up_users (User)

Расширенная модель пользователя Strapi.

| Поле | Тип | Описание |
|------|-----|----------|
| id | integer | PK |
| username | string | Уникальное имя |
| email | string | Email |
| password | string | Хэш пароля |
| bio | text | Описание профиля |

### posts (Post)

| Поле | Тип | Описание |
|------|-----|----------|
| id | integer | PK |
| title | string | Заголовок |
| slug | string | URL-slug |
| content | richtext | Текст публикации |
| excerpt | text | Краткое описание |
| visibility | enum | `public` \| `request_only` |
| publishedAt | datetime | Дата публикации |
| author_id | FK → up_users | Автор |

### tags (Tag)

| Поле | Тип | Описание |
|------|-----|----------|
| id | integer | PK |
| name | string | Название (уникальное) |
| slug | string | Slug для URL |

### posts_tags_links

Связующая таблица many-to-many между постами и тегами.

### comments (Comment)

| Поле | Тип | Описание |
|------|-----|----------|
| id | integer | PK |
| content | text | Текст комментария |
| author_id | FK → up_users | Автор |
| post_id | FK → posts | Публикация |

### subscriptions (Subscription)

| Поле | Тип | Описание |
|------|-----|----------|
| id | integer | PK |
| subscriber_id | FK → up_users | Кто подписался |
| subscribed_to_id | FK → up_users | На кого подписались |

Уникальность пары `(subscriber_id, subscribed_to_id)` обеспечивается логикой API.

### access_requests (AccessRequest)

| Поле | Тип | Описание |
|------|-----|----------|
| id | integer | PK |
| status | enum | `pending` \| `approved` \| `rejected` |
| message | text | Сообщение при запросе |
| user_id | FK → up_users | Запрашивающий |
| post_id | FK → posts | Публикация |

## Индексы и связи

- `Post.author` → many-to-one → `User`
- `Post.tags` → many-to-many → `Tag`
- `Comment.post` → many-to-one → `Post`
- `Subscription` — две связи many-to-one к `User`
- `AccessRequest` — связи к `User` и `Post`

## Хранение

В Docker используется **SQLite** (`/app/.tmp/data.db`) с volume `strapi_data` для персистентности.
