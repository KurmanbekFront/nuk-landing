# NUK landing — статус проекта

Обновлено: 1 января 2027. Для продолжения работы в новой сессии прочитайте этот файл и `README.md`.

## Что сделано
- Сайт-визитка NUK: одностраничный двуязычный (RU/EN) лендинг на чистых HTML/CSS/JS, без сборки, зависимостей и бэкенда.
- Секции: шапка (меню, переключатель языка), Hero, Услуги (6 карточек), Кейсы (4 карточки), Процесс (5 этапов), FAQ (6 вопросов), Контакты + форма, подвал.
- Локализация: `js/i18n.js` (`ru` и `en`, по 130 ключей, паритет проверен), переключение на лету через `data-i18n*`-атрибуты, выбор в `localStorage['nuk-lang']`, автоопределение по языку браузера.
- Форма без сервера: валидация полей, отправка в Telegram (копирует текст и открывает чат), WhatsApp (`wa.me?text=`), Email (`mailto:`), кнопка копирования.
- Стили: корпоративная синяя палитра, дизайн-токены в `:root`, адаптив (мобильное меню ≤ 960px), reveal-анимации (`IntersectionObserver`, отключаются при `prefers-reduced-motion`), доступность (skip-link, aria-атрибуты, видимый фокус).
- Шрифты Inter и Manrope лежат локально в `assets/fonts/*.woff2` с preload — сайт работает офлайн, без внешних CDN.
- Мета-теги: title, description, theme-color, color-scheme, author, Open Graph (type, site_name, locale, title, description), favicon.
- Замер скорости (локально, headless Chrome, Brotli): ~125 КБ по сети, 9 запросов; FCP/LCP ≈ 0,46 с (десктоп), 0,87 с (моб. 4G), 1,66 с (моб. Fast 3G); CLS = 0. Шрифты — 106 КБ (84% веса страницы).
- Git/GitHub: репозиторий https://github.com/KurmanbekFront/nuk-landing (публичный, ветка `main`), remote `origin` настроен.
- Документация: `README.md` (структура, замена контактов и текстов, деплой), `AGENTS.md` (правило экономии контекста для ИИ-агента).

## Текущее состояние
- Ветка `main`, рабочее дерево чистое, локальная и удалённая ветки синхронизированы.
- Последний коммит: `e633059 Add AGENTS.md with context-saving rules`.
- История коммитов: `0123fe1` Initial commit → `b7ab19f` meta/UI/docs → `a736468` color-scheme → `e633059` AGENTS.md.
- **GitHub Pages не включён**: https://kurmanbekfront.github.io/nuk-landing/ отдаёт 404.
- Контакты, кейсы и цифры — демонстрационные плейсхолдеры.

## Что планируется / следующие шаги
1. **Включить GitHub Pages**: Settings → Pages → Deploy from a branch: `main`, папка `/ (root)`. После деплоя проверить живой URL и прогнать PageSpeed Insights (реальные цифры скорости пока не снимались — сайт не опубликован).
2. **Заменить контакты**: `CONTACTS` в начале `js/main.js` (`telegram.username: 'nuk_ai'`, `email: 'hello@nuk-ai.dev'`, `whatsapp.phone: '79000000000'`, `display: '+7 900 000-00-00'`) и захардкоженные fallback-ссылки в `index.html` (`t.me/nuk_ai`, `hello@nuk-ai.dev`, `wa.me/79000000000`).
3. **Заменить демо-контент на реальный**: кейсы и цифры в `js/i18n.js` (ключи `cases.*`, `hero.stat*`) и русский fallback в `index.html`.
4. (Опционально) Облегчить шрифты: 4 файла `.woff2` ≈ 106 КБ — 84% веса страницы; можно сократить набор начертаний или собрать сабсеты.
5. (Опционально) Добавить `og:image` и `og:url` в `index.html` — сейчас есть только текстовые OG-теги.

## Как запустить и проверить
```bash
python -m http.server 8080     # или: npx serve .
# открыть http://localhost:8080/
```
- Проверять: консоль браузера, оба языка, раскладки ≤ 960px и десктоп, отправку формы. На `file://` копирование в форме уходит в fallback (`execCommand`), на localhost/https работает `navigator.clipboard`.
- Синтаксис и паритет ключей:
```bash
node --check js/i18n.js && node --check js/main.js
node -e "global.window={};require('./js/i18n.js');const {ru,en}=window.I18N;console.log(Object.keys(ru).length,Object.keys(en).length,Object.keys(ru).filter(k=>!(k in en)),Object.keys(en).filter(k=>!(k in ru)))"
```
- Git: `git status`, `git diff`, `git add -A && git commit -m "..."`, `git push`. `gh` не в PATH — на этой машине `C:\Program Files\GitHub CLI\gh.exe`.

## Где что менять (кратко)
- Тексты RU/EN: `js/i18n.js` + русский fallback в `index.html` (правьте синхронно).
- Контакты: `CONTACTS` в `js/main.js` + fallback в `index.html`.
- Цвета, радиусы, тени: `:root` в `css/styles.css`.
- Логика (язык, меню, форма, анимации, скроллспай): `js/main.js`.
