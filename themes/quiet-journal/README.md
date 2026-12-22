# Quiet Journal

Единственная тема сайта. Hugo 0.173.0; HTML, CSS и vanilla JavaScript, без npm-зависимостей. Команды установки, создания и публикации описаны в [корневом README](../../README.md).

## Шаблоны и оформление

- `layouts/_default/baseof.html`: каркас страницы.
- `layouts/_default/single.html`: статьи, эссе, обзоры, заметки и проекты; старые `type: posts` и `type: pages` также поддерживаются.
- `layouts/_default/list.html`: архивы, категории и теги с пагинацией.
- `layouts/index.html`: главная с последними записями, выбранным материалом и проектами.
- `layouts/index.json`: поисковый индекс текущего языка, без черновиков в production.
- `layouts/partials/`: шапка, подвал, превью, метаданные, книга, проект, видео, SEO и пагинация.
- `assets/quiet/journal.css`: цветовые токены, адаптивность и типографика.
- `assets/quiet/journal.js`: поиск, три режима темы и видео по нажатию.

Используются системные Georgia/Times New Roman, system-ui/Segoe UI и Consolas, поддерживающие кириллицу и латиницу. Внешних запросов за шрифтами нет. Светлая, тёмная и системная темы используют CSS custom properties; выбор сохраняется в localStorage и применяется до загрузки CSS.

## Поля публикации

Команды `npm run essay -- slug` и другие создают готовый front matter и оставляют материал черновиком:

```yaml
---
title: "Название"
date: 2026-12-22T12:00:00+01:00
draft: true
type: essay
description: "Краткое описание"
subtitle: "Необязательный подзаголовок"
categories: []
tags: []
toc: true
featured: false
image: ""
image_alt: ""
youtube: ""
---
```

Поддерживаются `article`, `essay`, `book-review`, `movie-review`, `note`, `tutorial`, `recipe`, `project`. `featured: true` выделяет одну запись на главной, `toc: true` включает оглавление. Изображения и специальные блоки отображаются при наличии данных.

Книжная рецензия (`npm run book -- slug`) дополнительно содержит:

```yaml
book:
  title: "Название книги"
  author: "Автор"
  original_title: ""
  year: ""
  cover: ""
  genre: ""
  read_date: ""
  video: "" # URL видеообзора
```

Все поля необязательны, рейтинг не требуется. Структура текста свободная.

Проект (`npm run project -- slug`):

```yaml
technologies: []
links:
  website: ""
  repository: ""
```

Поддерживается и прежнее поле `links.github`. Существующие проекты и Markdown не требуют миграции.

## Видео, изображения и ссылки

Иконки сайта находятся в `static/`: SVG/ICO/PNG favicon, Apple Touch и Android/maskable в `icons/`. Подключение — в `layouts/partials/head.html`, список Android-иконок и цвета — в `static/site.webmanifest`. Комплект взят из `sibirtsev-quiet-journal-icons.zip`; прежние корневые адреса Android-иконок также сохранены.

Ссылка канала задаётся только в `params.youtube` файла `config.toml`; социальные ссылки — `params.social`, дополнительные проекты — `params.links`.

Для видео статьи используйте `youtube: "_ep30h69eL0"` (11-символьный ID) либо shortcode `{{< youtube _ep30h69eL0 >}}`. Плеер youtube-nocookie создаётся после нажатия; до этого сторонние ресурсы видео не загружаются. Без JS остаётся ссылка на YouTube.

Сохранены shortcodes `quote`, `marginnote`, `codeblock`, `image-gallery`. Галерея создаёт уменьшенные WebP из `assets/` и открывает оригинал обычной ссылкой. Markdown-изображения загружаются лениво; размеры берутся из локальных assets/static. Внешние изображения не скачиваются сборкой.

## SEO и ограничения

Сохранены canonical, description, robots/noindex, Open Graph, Twitter, hreflang, RSS, sitemap, favicon и ID Google Analytics. JSON-LD использует Person, WebSite и BlogPosting для постов. Баннер cookie сохраняет прежнее поведение и не управляет загрузкой GA.

Поиск загружает весь индекс языка по первому запросу. Без JavaScript остаются архив и пагинация. Комментарии и backend не добавлены. На разных ОС системные шрифты могут выглядеть иначе.
