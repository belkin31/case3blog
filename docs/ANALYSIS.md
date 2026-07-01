# Анализ выполненной работы

## 1. Реализация функциональных требований

Все заявленные функции реализованы:

| Требование | Реализация |
|------------|------------|
| Регистрация | `POST /api/auth/local/register` + `RegisterView.vue` |
| Авторизация | JWT через users-permissions + `LoginView.vue` |
| CRUD публикаций | `post` API + `PostFormView`, `MyPostsView` |
| Подписки | `subscription` API + кнопка в `PostDetailView` |
| Лента | `GET /api/posts/feed` + `FeedView.vue` |
| Публичные посты | `GET /api/posts/public` + `PublicPostsView.vue` |
| Ограниченный доступ | `visibility: request_only` + `AccessRequest` |
| Теги | `tag` API + `TagsView`, фильтр на публичной странице |
| Комментарии | `comment` API + блок в `PostDetailView` |

## 2. Архитектурные решения

Выбрана схема **headless CMS + SPA**: Strapi отвечает за данные и права, Vue — за UX. Это упрощает развитие API (мобильные клиенты, интеграции) и позволяет независимо деплоить frontend/backend.

## 3. Контейнеризация

Два контейнера:

- `blog-strapi` — Node.js, Strapi production build
- `blog-frontend` — Nginx + статика Vue

Nginx проксирует API, что устраняет CORS-проблемы в production и даёт единую точку входа на порту 8080.

## 4. Модель доступа к контенту

Для закрытых публикаций реализована трёхуровневая модель:

1. **public** — контент виден всем
2. **request_only** — метаданные видны, контент скрыт
3. **approved request** — полный доступ после одобрения автором

Логика централизована в `userHasPostAccess()` контроллера постов.

## 5. Качество кода

- Разделение на API-модули Strapi по доменам
- Pinia store для auth
- Единый Axios-клиент с interceptor для JWT
- Кастомные маршруты вынесены в `custom-*.js`

## 6. Документация

Подготовлены README, описание архитектуры, схема БД с ER-диаграммой (Mermaid), данный анализ.

## 7. Ограничения текущей версии

- SQLite — не для высоких нагрузок
- Нет пагинации на frontend (заложена в API)
- Rich text без WYSIWYG-редактора
- Нет уведомлений о новых запросах/комментариях
- Секреты в docker-compose — только для dev

---

## Возможные ошибки при разработке и способы устранения

| Ошибка | Причина | Решение |
|--------|---------|---------|
| 403 Forbidden на API | Не включены permissions | Перезапустить Strapi (bootstrap в `index.js`) или настроить в Admin → Roles |
| CORS error | Frontend обращается напрямую к :1337 | Использовать proxy Nginx `/api` или добавить origin в `middlewares.js` |
| Пустая лента | Нет подписок | Подписаться на автора через страницу поста |
| Контент поста не виден | `request_only` без одобрения | Отправить запрос, автор одобряет в «Запросы» |
| Strapi не стартует в Docker | Нет native deps для better-sqlite3 | Dockerfile уже включает `build-base`, `python3` |
| Admin не создаётся | Первый запуск | Открыть `/admin` и зарегистрировать админа |
| JWT истёк | Срок 7 дней | Перелогиниться |
| Дубли тегов | Повторное создание | API возвращает ошибку unique constraint |

---

## Рекомендации по дальнейшему развитию

1. **PostgreSQL** — заменить SQLite для production
2. **Email-уведомления** — о запросах доступа, новых комментариях
3. **Поиск** — полнотекстовый по заголовку и содержимому (Meilisearch / Elasticsearch)
4. **Медиа** — загрузка обложек к постам через Strapi Media Library
5. **WebSocket** — real-time комментарии и уведомления
6. **CI/CD** — GitHub Actions: lint, build, push images
7. **Тесты** — e2e (Playwright), API-тесты (Supertest)
8. **Rate limiting** — защита auth-эндпоинтов
9. **Роли** — модератор, редактор
10. **i18n** — мультиязычный интерфейс
