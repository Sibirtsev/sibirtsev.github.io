# sibirtsev.com — Тихий журнал

Hugo-сайт с собственной темой Quiet Journal. Русская и английская версии, Markdown, статический поиск. Сторонних npm-зависимостей нет.

## Первый запуск

Нужен Node.js (рекомендуется 26 LTS, версия записана в `.node-version`).

```sh
npm run setup
npm run dev
```

Открыть **http://localhost:1313/**. Сервер показывает черновики и обновляет страницы после сохранения. Остановка — Ctrl+C. На Windows, если PowerShell блокирует `npm.ps1`, используйте `npm.cmd` вместо `npm`.

`setup` скачивает закреплённый Hugo из официального GitHub release, проверяет SHA-256 и кладёт его в `.tools/` внутри проекта. Системный Hugo не меняется. На Linux/macOS для распаковки нужен стандартный `tar`. `npm install` не требуется.

## Команды автора

Заменяйте `my-story` своим коротким названием латиницей через дефис: оно станет частью URL. Язык по умолчанию — `ru`; для английского добавьте `en` последним аргументом.

| Команда | Что создаёт |
| --- | --- |
| `npm run post -- my-post` | Статья |
| `npm run essay -- my-story` | Эссе |
| `npm run book -- book-title` | Книжная рецензия с полями книги |
| `npm run movie -- movie-title` | Обзор фильма |
| `npm run note -- short-thought` | Заметка |
| `npm run tutorial -- how-to` | Техническая статья |
| `npm run recipe -- my-dish` | Рецепт |
| `npm run project -- my-project` | Проект портфолио |
| `npm run essay -- my-story en` | Эссе на английском |
| `npm run help` | Подсказка по командам |

Материалы появляются в `content/ru/posts/` или `content/en/posts/`, проекты — в `portfolio/` соответствующего языка. Команда печатает путь созданного файла. Существующий файл не перезаписывается.

## Фотографии и другие медиа

При создании материала автоматически появляются две пустые папки, без заглушек:

```text
npm run essay -- my-story
content/ru/posts/my-story.md
static/images/posts/my-story/
static/media/posts/my-story/
```

Положите фотографию `photo.jpg` в `static/images/posts/my-story/` и вставьте в текст:

```markdown
![Описание фотографии](/images/posts/my-story/photo.jpg)
```

Для английского материала (`npm run essay -- my-story en`) папки находятся в `static/en/images/posts/my-story/` и `static/en/media/posts/my-story/`. Вставка: `![Photo description](/en/images/posts/my-story/photo.jpg)`. Для проектов вместо `posts` используется `portfolio`. Команда печатает готовый пример пути.

В `media` можно положить PDF, аудио и другие файлы. Ссылка: `[Скачать PDF](/media/posts/my-story/document.pdf)`. Для обложки статьи добавьте в front matter `image: "/images/posts/my-story/photo.jpg"` и `image_alt: "Описание фотографии"`; для книги такой же путь можно указать в `book.cover`.

Пути в Markdown начинаются с `/`, без `static`. Предпочтительны короткие имена файлов латиницей через дефис. Папки можно удалить, если медиа не нужны; Git не сохраняет пустые папки. Для существующих статей папки с такой же структурой можно создать вручную. Файлы публикуются как есть: перед добавлением уменьшите слишком большие фотографии. Всё в `static` доступно публично, даже если статья пока черновик.

## От черновика к публикации

1. Выполните, например, `npm run essay -- my-story`.
2. Откройте `content/ru/posts/my-story.md`: заполните `title`, `description` и текст после второго `---`.
3. Посмотрите результат через `npm run dev`. Поля `categories`, `tags`, `toc`, `featured` необязательны.
4. Когда материал готов, замените `draft: true` на `draft: false`. Для немедленной публикации дата должна быть текущей или прошедшей.
5. Выполните `npm run check` и `npm run build`. В `public/` будет production-версия без черновиков.
6. Закоммитьте изменения и отправьте их в GitHub. PR проверяется без публикации; push/merge в `main` запускает публикацию GitHub Pages.

Имя файла определяет URL: после публикации не переименовывайте его без `aliases` со старым адресом. Локальная сборка ничего в интернете не публикует. Все ранее существовавшие посты пока остаются черновиками.

## Настройки

- `config.toml`: название, описание, языки, меню, аналитика, социальные ссылки.
- **`params.youtube`**: единственное место для ссылки канала; используется в меню, подвале и главной. Текущий адрес оставлен для вашей замены.
- `.hugo-version`: закреплённая версия Hugo **0.173.0** для локальной работы и CI. После изменения выполните `npm run setup`.
- `.node-version`: версия Node для CI и менеджеров версий.
- `themes/quiet-journal/assets/quiet/journal.css`: палитра и шрифты.
- [Документация темы](themes/quiet-journal/README.md): поля книги, проекта, видео и устройство шаблонов.

SiberianCoder, submodule и Tailwind удалены. Рекурсивное клонирование, `SUBMODULE_TOKEN`, PostCSS и генерация `hugo_stats.json` больше не нужны. Секрет `SUBMODULE_TOKEN` можно удалить в GitHub Settings, если его не используют другие процессы.

## Проверки и deployment

```sh
npm test
npm run check
npm run build
python tests/quiet_journal.py public
```

`npm test` проверяет защиту команды создания от неверных путей и перезаписи файлов. `check` собирает сайт с черновиками и считает предупреждения Hugo ошибками. Python-проверка (Python 3, без зависимостей) проверяет основные страницы, JSON-LD, поисковые URL, RSS и sitemap. Для неё на Linux используйте `python3`, если команды `python` нет.

`.github/workflows/hugo.yaml` выполняет эти проверки на PR и перед публикацией. Используются checkout 7.0.1, setup-node 7.2.0, actions-hugo 3.3.0, configure-pages 6.0.0, upload-pages-artifact 5.0.1, deploy-pages 5.0.1. Версии проверены через официальный GitHub API 22 декабря 2026 года. Разрешения публикации выдаются только deploy job; отдельный токен не требуется. В Settings → Pages источником должен оставаться GitHub Actions.

Локально проверены установка Hugo 0.173.0, создание материалов, сборки и тесты. Сам workflow на GitHub и production-deploy из этой сессии не запускались. Баннер cookie сохраняет прежнее поведение: он не управляет загрузкой GA. Поиск загружает весь индекс текущего языка; внешние сайты и полный аудит WCAG не проверялись.
