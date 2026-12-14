# LinguaWeb Website

**Live:** https://chel38.github.io/linguaweb-site/

Статический сайт приложения LinguaWeb. Отдельная папка, без сборщика и зависимостей.

## Локальный запуск

```bash
python -m http.server 8080 --directory Website
```

Откройте http://localhost:8080.

## Структура

- `index.html` — лендинг;
- `styles.css` — дизайн-система и адаптив;
- `script.js` — тема, мобильное меню, анимации, демонстрация DOM;
- `legal/` — сгенерированные страницы документов;
- `assets/` — иконка, favicon и OG-изображение;
- `scripts/build-legal.mjs` — генерация HTML из канонических документов приложения;
- `scripts/generate_assets.py` — генерация иконок и OG.

## Обновление документов

```bash
node Website/scripts/build-legal.mjs
```

Тексты берутся из `LinguaWeb/Resources/Legal/*.txt`, поэтому сайт и приложение показывают одну версию документов.

## Деплой

Сайт можно разместить на GitHub Pages, Cloudflare Pages, Vercel или любом статическом хостинге. Все ссылки относительные. Для GitHub Pages опубликуйте содержимое папки `Website` как корень сайта.

Перед публикацией заполните реквизиты владельца и контактный email в юридических текстах.

## Обновление ассетов

```bash
python Website/scripts/generate_assets.py
```
